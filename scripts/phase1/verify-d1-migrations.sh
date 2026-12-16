#!/usr/bin/env bash
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
OUT="${PHASE1_EVIDENCE_DIR:-$ROOT/.phase1-evidence}"; mkdir -p "$OUT"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"; LOG="$OUT/d1-$STAMP.log"; : >"$LOG"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
fail(){ echo "BLOCKED: $*" | tee -a "$LOG" >&2; exit 2; }
command -v wrangler >/dev/null || fail "Wrangler CLI missing."
command -v jq >/dev/null || fail "jq missing."
: "${WRANGLER_CONFIG:?Set reviewed non-production Wrangler config}"
: "${PHASE1_D1_TARGETS_JSON:?Set approved D1 target register}"
: "${PHASE1_EXPECTED_MIGRATION_ID:?Set reviewed migration ID}"
: "${PHASE1_MIGRATION_FILE:?Set reviewed migration SQL file}"
: "${PHASE1_EXPECTED_MIGRATION_SHA256:?Set approved migration SHA-256}"
: "${PHASE1_EXPECTED_WORKER_NAME:?Set exact staging Worker name}"
: "${PHASE1_EXPECTED_D1_BINDING:?Set exact D1 binding name}"
: "${PHASE1_EXPECTED_D1_NAME:?Set exact D1 database name}"
: "${PHASE1_EXPECTED_D1_ID:?Set exact D1 database ID}"
[[ -f "$WRANGLER_CONFIG" && -f "$PHASE1_D1_TARGETS_JSON" && -f "$PHASE1_MIGRATION_FILE" ]] || fail "Config, targets, or reviewed migration file missing."
[[ "$PHASE1_EXPECTED_MIGRATION_SHA256" =~ ^[a-f0-9]{64}$ ]] || fail "Expected migration SHA-256 must be lowercase hex."
[[ "$(basename "$PHASE1_MIGRATION_FILE")" == "$PHASE1_EXPECTED_MIGRATION_ID" ]] || fail "Migration file basename must match the expected migration ID."
ACTUAL_MIGRATION_SHA256="$(sha256sum "$PHASE1_MIGRATION_FILE" | awk '{print $1}')"
[[ "$ACTUAL_MIGRATION_SHA256" == "$PHASE1_EXPECTED_MIGRATION_SHA256" ]] || fail "Migration file checksum does not match owner-approved checksum."
jq -e '
 type=="array" and length==1 and
 all(.[]; (.name|type=="string" and length>0) and (.id|type=="string" and length>0) and (.environment=="staging" or .environment=="non-production") and (.name!="lingo-production")) and
 ([.[].name]|unique|length)==length and ([.[].id]|unique|length)==length
' "$PHASE1_D1_TARGETS_JSON" >/dev/null || fail "Targets must contain unique approved name/id pairs."
python3 - "$WRANGLER_CONFIG" "$PHASE1_EXPECTED_WORKER_NAME" "$PHASE1_EXPECTED_D1_BINDING" "$PHASE1_EXPECTED_D1_NAME" "$PHASE1_EXPECTED_D1_ID" <<'PY' || fail "Wrangler config name/D1 binding does not match the exact approved staging target."
import sys, tomllib
path, worker, binding, db_name, db_id = sys.argv[1:]
with open(path, "rb") as f:
    cfg = tomllib.load(f)
assert cfg.get("name") == worker, "Worker name mismatch"
assert worker == "lingo-liquidator-runtime-staging", "Only the approved staging Worker is allowed"
matches = [x for x in cfg.get("d1_databases", []) if x.get("binding") == binding and x.get("database_name") == db_name and x.get("database_id") == db_id]
assert len(matches) == 1, "Exact D1 binding/name/ID pair missing or duplicated"
assert db_name != "lingo-production", "Production database is forbidden"
print(f"worker={worker} d1_binding={binding} database={db_name} id_match=PASS")
PY

# Verify the exact account-visible D1 name-to-ID pairs before querying any target.
wrangler d1 list --json --config "$WRANGLER_CONFIG" >"$TMP/d1-list.json" 2>"$TMP/d1-list.stderr" || {
 cat "$TMP/d1-list.stderr" >>"$LOG"; fail "Remote D1 inventory failed."
}
jq -e 'type=="array"' "$TMP/d1-list.json" >/dev/null || fail "Wrangler D1 inventory did not return a JSON array."
while IFS= read -r t; do
 NAME="$(jq -r '.name' <<<"$t")"; ID="$(jq -r '.id' <<<"$t")"
 jq -e --arg n "$NAME" --arg id "$ID" '
  any(.[]; .name==$n and ((.uuid // .database_id // .id // "")==$id))
 ' "$TMP/d1-list.json" >/dev/null || fail "Approved D1 name/ID pair does not match remote inventory: $NAME."
 [[ "$NAME" == "$PHASE1_EXPECTED_D1_NAME" && "$ID" == "$PHASE1_EXPECTED_D1_ID" ]] || fail "Remote target is not the exact Worker-bound approved D1 database."
 echo "database=$NAME id=$ID inventory_match=PASS" | tee -a "$LOG"

 # Migration evidence is scoped to this target only; never search the cumulative log.
 wrangler d1 migrations list "$NAME" --remote --config "$WRANGLER_CONFIG" >"$TMP/migrations.txt" 2>&1 || {
  cat "$TMP/migrations.txt" >>"$LOG"; fail "Migration inventory failed for $NAME."
 }
 cat "$TMP/migrations.txt" >>"$LOG"
 grep -F -- "$PHASE1_EXPECTED_MIGRATION_ID" "$TMP/migrations.txt" >/dev/null || fail "Expected migration not observed for target $NAME."

 # JSON output is required so the count is parsed, not merely printed.
 wrangler d1 execute "$NAME" --remote --config "$WRANGLER_CONFIG" --json --command "SELECT COUNT(*) AS table_count FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';" >"$TMP/schema.json" 2>"$TMP/schema.stderr" || {
  cat "$TMP/schema.stderr" >>"$LOG"; fail "Read-only schema query failed for $NAME."
 }
 jq -e '
  [.. | objects | .table_count? // empty | numbers] as $counts |
  ($counts|length)>0 and any($counts[]; .>0)
 ' "$TMP/schema.json" >/dev/null || fail "Could not prove a positive non-system table count for $NAME."
 echo "schema_table_count=POSITIVE database=$NAME" | tee -a "$LOG"
done < <(jq -c '.[]' "$PHASE1_D1_TARGETS_JSON")
echo "migration_file_sha256=$ACTUAL_MIGRATION_SHA256" | tee -a "$LOG"
echo "status=PARTIAL_READ_ONLY_CHECKS_ONLY; no migration, write, rollback or restore executed" | tee -a "$LOG"
echo "log=$LOG"
