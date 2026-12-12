#!/usr/bin/env bash
set -Eeuo pipefail

if [[ "${1:-}" != "--skip-g02" || "$#" -ne 1 ]]; then
  echo "Usage: bash scripts/verify-wave1-ci.sh --skip-g02" >&2
  exit 2
fi
if [[ "${GATE_G02_HOLD:-}" != "true" ]]; then
  echo "Refusing Wave 1 verification unless GATE_G02_HOLD=true." >&2
  exit 3
fi

echo "WAVE1_CI_START sha=${GITHUB_SHA:-local} repository=${GITHUB_REPOSITORY:-local}"
grep -Eq 'active_hold:[[:space:]]*G02' .forge/manifest.yaml
grep -Eq 'production_deployments:[[:space:]]*BLOCKED' .forge/manifest.yaml
echo "G02_HOLD_ASSERTION=PASS"
echo "PRODUCTION_HOLD_ASSERTION=PASS"

node --version
npm --version

echo "RUN_ROOT_NODE_TEST_SUITE"
npm test

echo "RUN_FORGE_CLI_TESTS"
node --test packages/forge-cli/test/forge.test.mjs

echo "RUN_FORGE_STATUS_READ_ONLY"
node packages/forge-cli/bin/forge.mjs status

node --version
npm --version
echo "RUN_ROOT_NODE_TEST_SUITE"
npm test
echo "RUN_FORGE_CLI_TESTS"
node --test packages/forge-cli/test/forge.test.mjs
echo "RUN_FORGE_STATUS_READ_ONLY"
node packages/forge-cli/bin/forge.mjs status
echo "WAVE1_CI=PASS"
echo "G02=HOLD (not executed, admitted, or accepted)"
echo "PRODUCTION=BLOCKED"
