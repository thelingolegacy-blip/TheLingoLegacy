#!/usr/bin/env bash
set -Eeuo pipefail
step=initialization
trap 'rc=$?; printf "FAIL [%s] exit=%s\n" "$step" "$rc" >&2; exit "$rc"' ERR
run() { step="$1"; shift; printf '\nRUN %s\n' "$step"; "$@"; printf 'PASS %s\n' "$step"; }
root=$(git rev-parse --show-toplevel)
cd "$root"
run 'Canonical package present' test -f package.json
run 'Node version >=20' node -e 'if (+process.versions.node.split(".")[0]<20) process.exit(1)'
run 'Validator syntax' node --check scripts/validate-lingoforge-ci.mjs
run 'Local regression' npm test
run 'CI manifest validation' npm run validate:lingoforge:ci
run 'Two-Site Lock tests' npm run test:two-site-lock
run 'Forge CLI tests' node --test packages/forge-cli/test/forge.test.mjs
run 'Strict evidence validation' npm run validate:lingoforge:artifacts
run 'G02 local evidence preflight' node packages/forge-cli/bin/forge.mjs verify --gate G02
# Never dispatch a runner, generate substitute evidence, or lift holds.
printf '\nLOCAL CHECKS PASS; G01–G05 policy structure and G02 local evidence preflight passed; signed provenance and independent gate acceptance remain unverified.\n'
printf 'BLOCKED: release qualification incomplete; PROTECTED_HOLD remains.\n' >&2
exit 2
