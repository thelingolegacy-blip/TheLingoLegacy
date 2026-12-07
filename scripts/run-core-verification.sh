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

echo "LINGO_EXACT_HEAD_TESTS_AND_FULL_STATIC_SITE_PREVIEW_COMPLETE"
