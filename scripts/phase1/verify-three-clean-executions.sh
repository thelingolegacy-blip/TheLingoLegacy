#!/usr/bin/env bash
set -Eeuo pipefail
OUT="${PHASE1_EVIDENCE_DIR:-.phase1-evidence}"; mkdir -p "$OUT"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"; LOG="$OUT/executions-$STAMP.log"; : >"$LOG"
fail(){ echo "BLOCKED: $*" | tee -a "$LOG" >&2; exit 2; }
command -v jq >/dev/null || fail "jq missing."
command -v sha256sum >/dev/null || fail "sha256sum missing."
: "${LINGOFORGE_EXPECTED_COMMIT:?Set expected full SHA}"
: "${LINGOFORGE_EXECUTION_RECEIPTS:?Set receipts JSON}"
[[ "$LINGOFORGE_EXPECTED_COMMIT" =~ ^[0-9a-f]{40}$ && -f "$LINGOFORGE_EXECUTION_RECEIPTS" ]] || fail "Invalid SHA or missing receipts."
jq -e 'type=="array" and length==3' "$LINGOFORGE_EXECUTION_RECEIPTS" >/dev/null || fail "Exactly three receipts required."
jq -e --arg sha "$LINGOFORGE_EXPECTED_COMMIT" '
 all(.[]; .status=="success" and .commit_sha==$sha and
  (.execution_id|type=="string" and length>0) and (.worker_identity|type=="string" and length>0) and
  (.environment=="staging" or .environment=="non-production") and
  (.artifact_uri|type=="string" and startswith("r2://")) and
  (.artifact_sha256|type=="string" and test("^[a-f0-9]{64}$")) and
  (.d1_transition_id|type=="string" and length>0) and
  .manual_interventions==0 and .skipped_steps==0 and
  (.independent_log_uri|type=="string" and length>0) and
  ((.started_at|fromdateiso8601) < (.completed_at|fromdateiso8601))
 ) and
 ([.[].execution_id]|unique|length==3) and
 ([.[].artifact_uri]|unique|length==3) and
 ([.[].d1_transition_id]|unique|length==3) and
 ([.[].independent_log_uri]|unique|length==3) and
 ([.[].worker_identity]|unique|length==1) and
 ([.[].environment]|unique|length==1) and
 ([.[].commit_sha]|unique|length==1) and
 ([.[].started_at]|unique|length==3)
' "$LINGOFORGE_EXECUTION_RECEIPTS" >/dev/null || fail "Receipts invalid: require three unique executions, artifacts, D1 transitions, logs and start times; one worker identity, one non-production environment, one matching commit; valid positive duration; zero interventions/skips."
jq -r '.[]|[.execution_id,.commit_sha,.worker_identity,.environment,.artifact_uri,.artifact_sha256,.d1_transition_id,.independent_log_uri]|@tsv' "$LINGOFORGE_EXECUTION_RECEIPTS" | tee -a "$LOG"
echo "receipts_sha256=$(sha256sum "$LINGOFORGE_EXECUTION_RECEIPTS"|awk '{print $1}')" | tee -a "$LOG"
echo "receipt_structure=PASS; artifact immutability and independent verification remain required" | tee -a "$LOG"
echo "log=$LOG"
