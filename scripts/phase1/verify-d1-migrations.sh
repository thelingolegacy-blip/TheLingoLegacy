#!/usr/bin/env bash
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
OUT="${PHASE1_EVIDENCE_DIR:-$ROOT/.phase1-evidence}"; mkdir -p "$OUT"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"; LOG="$OUT/d1-$STAMP.log"; : >"$LOG"
fail(){ echo "BLOCKED: $*" | tee -a "$LOG" >&2; exit 2; }
command -v wrangler >/dev/null || fail "Wrangler CLI missing."
command -v jq >/dev/null || fail "jq missing."
: "${WRANGLER_CONFIG:?Set reviewed non-production Wrangler config}"
: "${PHASE1_D1_TARGETS_JSON:?Set approved D1 target register}"
: "${PHASE1_EXPECTED_MIGRATION_ID:?Set reviewed migration ID}"
[[ -f "$WRANGLER_CONFIG" && -f "$PHASE1_D1_TARGETS_JSON" ]] || fail "Config or targets missing."
jq -e 'type=="array" and length>0 and all(.[]; (.name|type=="string" and length>0) and (.id|type=="string" and length>0))' "$PHASE1_D1_TARGETS_JSON" >/dev/null || fail "Targets must contain approved name/id pairs."
grep -F 'lingo-liquidator-runtime-staging' "$WRANGLER_CONFIG" >/dev/null || fail "Expected staging binding absent."
while IFS= read -r t; do
 NAME="$(jq -r '.name' <<<"$t")"; ID="$(jq -r '.id' <<<"$t")"; echo "database=$NAME id=$ID" | tee -a "$LOG"
 wrangler d1 migrations list "$NAME" --remote --config "$WRANGLER_CONFIG" 2>&1 | tee -a "$LOG" || fail "Migration inventory failed."
 grep -F -- "$PHASE1_EXPECTED_MIGRATION_ID" "$LOG" >/dev/null || fail "Expected migration not observed."
 wrangler d1 execute "$NAME" --remote --config "$WRANGLER_CONFIG" --command "SELECT COUNT(*) AS table_count FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';" 2>&1 | tee -a "$LOG" || fail "Schema read failed."
done < <(jq -c '.[]' "$PHASE1_D1_TARGETS_JSON")
echo "status=PARTIAL_READ_ONLY_CHECKS_ONLY; no migration, write, rollback or restore executed" | tee -a "$LOG"
echo "log=$LOG"
