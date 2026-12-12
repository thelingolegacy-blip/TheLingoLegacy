#!/usr/bin/env bash
set -euo pipefail

ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$ROOT"

CLI="packages/forge-cli/bin/forge.mjs"
REPORT=".forge/artifacts/forge-verification-report.json"

echo "============================================================"
echo " LINGO FORGE — Safe Repository Bootstrap"
echo " Mode: PROTECTED_BUILD_AND_RECOVERY | G02: HOLD"
echo "============================================================"

if [[ ! -f "$CLI" ]]; then
  echo "ERROR: Canonical Forge CLI is missing: $CLI" >&2
  exit 2
fi

if ! command -v node >/dev/null 2>&1; then
  echo "ERROR: Node.js is required to run the Forge CLI." >&2
  exit 2
fi

NODE_MAJOR="$(node -p 'Number(process.versions.node.split(".")[0])')"
if [[ "$NODE_MAJOR" -lt 20 ]]; then
  echo "ERROR: Node.js 20 or newer is required; found $(node --version)." >&2
  exit 2
fi

echo "[1/4] Preparing the non-destructive evidence directory..."
mkdir -p .forge/artifacts

echo "[2/4] Checking the canonical CLI and existing test suite..."
chmod +x "$CLI"
node --check "$CLI"
node --test packages/forge-cli/test/forge.test.mjs

echo "[3/4] Reporting Forge protected-mode status..."
node "$CLI" status

echo "[4/4] Running the fail-closed G02 evidence audit..."
set +e
node "$CLI" verify --gate G02 --artifacts-dir .forge/artifacts
VERIFY_RC=$?
set -e

if [[ ! -s "$REPORT" ]]; then
  echo "ERROR: Forge verification did not produce $REPORT." >&2
  exit 3
fi

node --input-type=module - "$REPORT" "$VERIFY_RC" <<'NODE'
import fs from "node:fs";

const reportPath = process.argv[2];
const verifyExit = Number(process.argv[3]);
const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));

if (report.active_hold !== "G02" || report.production_deployments !== "BLOCKED") {
  console.error("ERROR: The audit report does not preserve the G02/production hold.");
  process.exit(4);
}
if (report.decision !== "BLOCKED") {
  console.error("ERROR: Expected a fail-closed BLOCKED decision; refusing to infer clearance.");
  process.exit(5);
}
if (verifyExit !== 1) {
  console.error(`ERROR: Expected the G02 verifier's blocked exit code 1; received ${verifyExit}.`);
  process.exit(6);
}

console.log(`Baseline audit recorded: ${reportPath}`);
console.log(`G02 remains HOLD; ${report.missing_evidence.length} required evidence item(s) missing.`);
console.log("This local audit is not runner evidence, independent acceptance, authorization, or release clearance.");
NODE

echo "Bootstrap checks completed. G02 remains HOLD; production remains BLOCKED."
