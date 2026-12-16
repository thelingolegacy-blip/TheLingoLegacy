#!/usr/bin/env bash
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
MANIFEST="${FORGE_MANIFEST:-$ROOT/.forge/manifest.yaml}"
OUT="${PHASE1_EVIDENCE_DIR:-$ROOT/.phase1-evidence}"; mkdir -p "$OUT"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"; LOG="$OUT/admission-$STAMP.log"; : >"$LOG"
fail(){ echo "BLOCKED: $*" | tee -a "$LOG" >&2; exit 2; }
[[ -f "$MANIFEST" ]] || fail "Forge manifest missing."
command -v opa >/dev/null || fail "OPA CLI missing."
command -v jq >/dev/null || fail "jq missing."
command -v sha256sum >/dev/null || fail "sha256sum missing."
: "${LINGOFORGE_WORKER_ID:?Set admitted worker identity}"
: "${LINGOFORGE_COMMIT_SHA:?Set full source SHA}"
: "${LINGOFORGE_ENV:?Set environment}"
: "${FORGE_OPA_POLICY_DIR:?Set reviewed policy directory}"
: "${FORGE_OPA_ALLOW_INPUT:?Set positive fixture}"
: "${FORGE_OPA_DENY_INPUT:?Set negative fixture}"
: "${FORGE_OPA_QUERY:?Set reviewed decision query}"
: "${LINGOFORGE_WORKER_CONFIG:?Set exact non-production Wrangler TOML config}"
: "${LINGOFORGE_EXPECTED_WORKER_NAME:?Set exact deployed Worker script name}"
: "${LINGOFORGE_EXPECTED_D1_BINDING:?Set expected D1 binding name}"
: "${LINGOFORGE_EXPECTED_D1_NAME:?Set expected D1 database name}"
: "${LINGOFORGE_EXPECTED_D1_ID:?Set expected D1 database ID}"
: "${LINGOFORGE_EXPECTED_DO_BINDING:?Set expected LingoBus Durable Object binding}"
: "${LINGOFORGE_EXPECTED_DO_CLASS:?Set expected LingoBus Durable Object class}"
[[ "$LINGOFORGE_ENV" == staging || "$LINGOFORGE_ENV" == non-production ]] || fail "Only non-production allowed."
[[ "$LINGOFORGE_COMMIT_SHA" =~ ^[0-9a-f]{40}$ ]] || fail "Full lowercase SHA required."
[[ -d "$FORGE_OPA_POLICY_DIR" && -f "$FORGE_OPA_ALLOW_INPUT" && -f "$FORGE_OPA_DENY_INPUT" && -f "$LINGOFORGE_WORKER_CONFIG" ]] || fail "Policy/fixtures/Worker config missing."
[[ -z "${HUMAN_AUTHORIZE:-}" ]] || fail "Caller-set HUMAN_AUTHORIZE prohibited."
[[ -z "${PROTECTED_HOLD:-}" ]] || fail "Caller-set PROTECTED_HOLD override prohibited."
grep -Eq 'active_hold:[[:space:]]*G02' "$MANIFEST" || fail "G02 hold not present."
grep -Eq 'production_deployments:[[:space:]]*BLOCKED' "$MANIFEST" || fail "Production block not present."
python3 - "$LINGOFORGE_WORKER_CONFIG" "$LINGOFORGE_EXPECTED_WORKER_NAME" "$LINGOFORGE_EXPECTED_D1_BINDING" "$LINGOFORGE_EXPECTED_D1_NAME" "$LINGOFORGE_EXPECTED_D1_ID" "$LINGOFORGE_EXPECTED_DO_BINDING" "$LINGOFORGE_EXPECTED_DO_CLASS" <<'PY' || fail "Worker config does not prove the exact staging Worker, D1 and LingoBus DO bindings."
import sys, tomllib
path, worker, d1_binding, d1_name, d1_id, do_binding, do_class = sys.argv[1:]
with open(path, "rb") as f:
    cfg = tomllib.load(f)
assert cfg.get("name") == worker, "Worker identity mismatch"
assert worker == "lingo-liquidator-runtime-staging", "Only the approved staging Worker is allowed"
d1 = [x for x in cfg.get("d1_databases", []) if x.get("binding") == d1_binding and x.get("database_name") == d1_name and x.get("database_id") == d1_id]
assert len(d1) == 1 and d1_name != "lingo-production", "D1 binding mismatch or production target"
dos = [x for x in cfg.get("durable_objects", {}).get("bindings", []) if x.get("name") == do_binding and x.get("class_name") == do_class]
assert len(dos) == 1, "LingoBus Durable Object binding/class mismatch"
print(f"worker={worker} d1={d1_binding}:{d1_name} do={do_binding}:{do_class} source_config=PASS")
PY
opa eval --format=json --data "$FORGE_OPA_POLICY_DIR" --input "$FORGE_OPA_ALLOW_INPUT" "$FORGE_OPA_QUERY" >"$OUT/allow-$STAMP.json" 2>>"$LOG" || fail "Positive OPA evaluation failed."
jq -e '.result[0].expressions[0].value==true' "$OUT/allow-$STAMP.json" >/dev/null || fail "Positive fixture not explicitly allowed."
opa eval --format=json --data "$FORGE_OPA_POLICY_DIR" --input "$FORGE_OPA_DENY_INPUT" "$FORGE_OPA_QUERY" >"$OUT/deny-$STAMP.json" 2>>"$LOG" || fail "Negative OPA evaluation failed."
jq -e '.result[0].expressions[0].value==false' "$OUT/deny-$STAMP.json" >/dev/null || fail "Negative fixture not explicitly denied."
echo "worker=$LINGOFORGE_WORKER_ID commit=$LINGOFORGE_COMMIT_SHA env=$LINGOFORGE_ENV" | tee -a "$LOG"
echo "manifest_sha256=$(sha256sum "$MANIFEST"|awk '{print $1}')" | tee -a "$LOG"
echo "policy_tests=PASS; source_binding_checks=PASS; deployed binding parity, worker attestation and host isolation still independently unverified" | tee -a "$LOG"
echo "log=$LOG"
