#!/usr/bin/env bash
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
OUT="${PHASE1_EVIDENCE_DIR:-$ROOT/.phase1-evidence}"; mkdir -p "$OUT"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"; LOG="$OUT/r2-$STAMP.log"; : >"$LOG"
fail(){ echo "BLOCKED: $*" | tee -a "$LOG" >&2; exit 2; }
command -v wrangler >/dev/null || fail "Wrangler CLI missing."
command -v jq >/dev/null || fail "jq missing."
: "${CLOUDFLARE_ACCOUNT_ID:?Set approved account ID}"
: "${PHASE1_R2_BUCKET:?Set approved non-production bucket}"
: "${PHASE1_R2_SCOPE_AUDIT_JSON:?Set reviewed scope attestation JSON}"
[[ "${PHASE1_ENV:-}" == staging || "${PHASE1_ENV:-}" == non-production ]] || fail "Only non-production allowed."
[[ -f "$PHASE1_R2_SCOPE_AUDIT_JSON" ]] || fail "Scope attestation missing."
jq -e --arg a "$CLOUDFLARE_ACCOUNT_ID" --arg b "$PHASE1_R2_BUCKET" '.account_id==$a and .bucket==$b and (.environment=="staging" or .environment=="non-production") and .wildcard==false and (.permissions|type=="array" and length>0) and (.reviewed_by|type=="string" and length>0) and (.reviewed_at|type=="string" and length>0)' "$PHASE1_R2_SCOPE_AUDIT_JSON" >/dev/null || fail "Scope attestation invalid or wildcard-enabled."
echo "scope_attestation_sha256=$(sha256sum "$PHASE1_R2_SCOPE_AUDIT_JSON"|awk '{print $1}')" | tee -a "$LOG"
wrangler whoami 2>&1 | tee -a "$LOG" || fail "Cloudflare auth readback failed."
wrangler r2 bucket list 2>&1 | tee -a "$LOG" || fail "R2 inventory failed; activation/permissions blocked."
grep -F -- "$PHASE1_R2_BUCKET" "$LOG" >/dev/null || fail "Approved bucket not visible."
if [[ "${PHASE1_ALLOW_R2_ROUNDTRIP:-NO}" == YES ]]; then
 TMP="$(mktemp -d)"; KEY="phase1-verification/$STAMP/$RANDOM.txt"; printf 'LINGO Phase1 %s\n' "$STAMP" >"$TMP/src"
 EXPECTED="$(sha256sum "$TMP/src"|awk '{print $1}')"
 trap 'wrangler r2 object delete "$PHASE1_R2_BUCKET/$KEY" >/dev/null 2>&1 || true; rm -rf "$TMP"' EXIT
 wrangler r2 object put "$PHASE1_R2_BUCKET/$KEY" --file "$TMP/src" 2>&1 | tee -a "$LOG" || fail "R2 write failed."
 wrangler r2 object get "$PHASE1_R2_BUCKET/$KEY" --file "$TMP/readback" 2>&1 | tee -a "$LOG" || fail "R2 read failed."
 ACTUAL="$(sha256sum "$TMP/readback"|awk '{print $1}')"; [[ "$EXPECTED" == "$ACTUAL" ]] || fail "Checksum mismatch."
 wrangler r2 object delete "$PHASE1_R2_BUCKET/$KEY" 2>&1 | tee -a "$LOG" || fail "R2 delete failed."
 echo "roundtrip=PASS checksum=$ACTUAL" | tee -a "$LOG"
else echo "roundtrip=NOT_RUN; owner approval required" | tee -a "$LOG"; fi
echo "status=OBSERVED_CHECKS_ONLY; lifecycle and independent scope review remain" | tee -a "$LOG"
echo "log=$LOG"
