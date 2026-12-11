#!/usr/bin/env bash
set -uo pipefail
mkdir -p /evidence "${HOME:-/tmp/forge-home}"
STARTED_AT="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
NODE_VERSION="$(node --version)"
NPM_VERSION="$(npm --version)"
TEST_STATUS="FAIL"
FORGE_TEST_STATUS="FAIL"

set +e
npm test > /evidence/repository-tests.log 2>&1
TEST_EXIT=$?
set -e
if [[ "$TEST_EXIT" -eq 0 ]]; then TEST_STATUS="PASS"; fi

set +e
node --check packages/forge-cli/bin/forge.mjs > /evidence/forge-cli-syntax.log 2>&1
SYNTAX_EXIT=$?
node --test packages/forge-cli/test/forge.test.mjs > /evidence/forge-cli-tests.log 2>&1
FORGE_EXIT=$?
set -e
if [[ "$SYNTAX_EXIT" -eq 0 && "$FORGE_EXIT" -eq 0 ]]; then FORGE_TEST_STATUS="PASS"; fi

export STARTED_AT NODE_VERSION NPM_VERSION TEST_STATUS FORGE_TEST_STATUS TEST_EXIT SYNTAX_EXIT FORGE_EXIT
node --input-type=module <<'NODE'
import fs from 'node:fs';
const report = {
  schema_version: "1.0.0",
  classification: "FORGE_SPLIT_GATE_CONTAINER_RUN",
  counts_as_g02_evidence: false,
  repository: process.env.GITHUB_REPOSITORY ?? "thelingolegacy-blip/TheLingoLegacy",
  commit_sha: process.env.SOURCE_COMMIT_SHA ?? null,
  run_id: process.env.FORGE_RUN_ID ?? null,
  base_image: process.env.FORGE_BASE_IMAGE ?? null,
  started_at: process.env.STARTED_AT,
  completed_at: new Date().toISOString(),
  toolchain: { node: process.env.NODE_VERSION, npm: process.env.NPM_VERSION },
  tests: {
    repository: { status: process.env.TEST_STATUS, exit_code: Number(process.env.TEST_EXIT) },
    forge_cli_syntax: { exit_code: Number(process.env.SYNTAX_EXIT) },
    forge_cli: { status: process.env.FORGE_TEST_STATUS, exit_code: Number(process.env.FORGE_EXIT) }
  },
  release_authority: "NONE",
  g02: "HOLD"
};
fs.writeFileSync("/evidence/run-report.json", JSON.stringify(report, null, 2) + "\n");
NODE

(
  cd /evidence
  find . -maxdepth 1 -type f ! -name SHA256SUMS.txt -printf '%f\n' | LC_ALL=C sort | while IFS= read -r file; do sha256sum "$file"; done > SHA256SUMS.txt
  sha256sum -c SHA256SUMS.txt
)
if [[ "$TEST_EXIT" -ne 0 || "$SYNTAX_EXIT" -ne 0 || "$FORGE_EXIT" -ne 0 ]]; then exit 1; fi
exit 0
