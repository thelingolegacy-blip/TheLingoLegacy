#!/usr/bin/env bash
set -euo pipefail

echo "LINGO_EXACT_HEAD_TEST_START"
node --version
npm --version

if npm test > /tmp/lingo-npm-test.log 2>&1; then
  tail -n 100 /tmp/lingo-npm-test.log
  echo "LINGO_NPM_TESTS=PASS"

  echo "LINGO_REGISTRY_VALIDATION_START"
  npm run validate:lingo-registry
  npm run validate:lingo-dispatch
  echo "LINGO_REGISTRY_DISPATCH_VALIDATORS=PASS"

  echo "LINGO_PYTHON_DISPATCH_TESTS_START"
  python3 --version
  python3 -m unittest discover -s ops/dispatch/tests -v
  echo "LINGO_PYTHON_DISPATCH_TESTS=PASS"
else
  test_status=$?
  tail -n 100 /tmp/lingo-npm-test.log
  echo "LINGO_NPM_TESTS=FAIL"
  exit "$test_status"
fi

if npx --yes wrangler@4.102.0 deploy --dry-run --outdir /tmp/lingo-worker-bundle > /tmp/lingo-wrangler-dry-run.log 2>&1; then
  tail -n 60 /tmp/lingo-wrangler-dry-run.log
  echo "LINGO_WRANGLER_DRY_RUN=PASS"
else
  wrangler_status=$?
  tail -n 100 /tmp/lingo-wrangler-dry-run.log
  echo "LINGO_WRANGLER_DRY_RUN=FAIL"
  exit "$wrangler_status"
fi

test -d /tmp/lingo-worker-bundle
test "$(find /tmp/lingo-worker-bundle -type f -size +0c | wc -l)" -gt 0

rm -rf dist
mkdir -p dist
cp -R static-site/. dist/
mkdir -p dist/kottons-code dist/assets/logos
cp -R kottons-code/. dist/kottons-code/
cp assets/lingo-os.css assets/lingo-os.js assets/studio-grade.css assets/studio-grade.js assets/premium-studio-refresh.css assets/premium-studio-refresh.js assets/thats-my-lingo-mark.svg dist/assets/
cp assets/logos/kottons-code-icon.svg dist/assets/logos/
printf '\n/*\n  X-Robots-Tag: noindex, nofollow\n' >> dist/_headers

mkdir -p dist/verification
{
  printf 'source_commit=%s\n' "$(git rev-parse HEAD)"
  printf 'verified_at_utc=%s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
  printf 'node_regression_suite=PASS\n'
  printf 'python_dispatch_contract_suite=PASS\n'
  printf 'registry_validator=PASS\n'
  printf 'dispatch_route_validator=PASS\n'
  printf 'wrangler_dry_run=PASS\n'
  printf 'static_site_preview_package=PASS\n'
  sha256sum \
    config/lingo-ecosystem-registry.v1.json \
    schemas/lingo-ecosystem-registry.schema.json \
    scripts/validate-lingo-registry.mjs \
    scripts/test-validate-lingo-registry.mjs \
    config/lingo-dispatch-routes.v1.json \
    schemas/lingo-dispatch-routes.schema.json \
    scripts/validate-lingo-dispatch.mjs \
    scripts/test-validate-lingo-dispatch.mjs \
    ops/dispatch/contract.py \
    ops/dispatch/job-envelope.schema.json \
    ops/dispatch/roles.json \
    ops/dispatch/tests/test_contract.py \
    ops/dispatch/tests/test_examples.py \
    docs/operations/MASTER-DISPATCH-AND-RECOVERY-PLAYBOOK.md \
    .github/workflows/lingo-registry-dispatch-contract.yml \
    package.json \
    scripts/run-core-verification.sh
} > dist/verification/registry-dispatch.sha256

echo "LINGO_EVIDENCE_MANIFEST=dist/verification/registry-dispatch.sha256"
echo "LINGO_EXACT_HEAD_TESTS_AND_FULL_STATIC_SITE_PREVIEW_COMPLETE"
