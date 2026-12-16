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
[[ -f "$WRANGLER_CONFIG" && -f "$PHASE1_D1_TARGETS_JSON" ]] || fail "Config or targets missing."
jq -e '
 type=="array" and length>0 and
 all(.[]; (.name|type=="string" and length>0) and (.id|type=="string" and length>0)) and
 ([.[].name]|unique|length)==length and ([.[].id]|unique|length)==length
' "$PHASE1_D1_TARGETS_JSON" >/dev/null || fail "Targets must contain unique approved name/id pairs."
grep -F 'lingo-liquidator-runtime-staging' "$WRANGLER_CONFIG" >/dev/null || fail "Expected staging Worker/config identity absent."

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
echo "status=PARTIAL_READ_ONLY_CHECKS_ONLY; no migration, write, rollback or restore executed" | tee -a "$LOG"
echo "log=$LOG"
