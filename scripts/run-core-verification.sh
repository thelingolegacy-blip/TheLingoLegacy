#!/usr/bin/env bash
set -euo pipefail

echo "LINGO_EXACT_HEAD_TEST_START"
node --version
npm --version

if npm test > /tmp/lingo-npm-test.log 2>&1; then
  tail -n 100 /tmp/lingo-npm-test.log
  echo "LINGO_NPM_TESTS=PASS"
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
mkdir -p dist/kottons-code dist/dice-shift-hotel dist/assets/logos
cp -R kottons-code/. dist/kottons-code/
cp -R dice-shift-hotel/. dist/dice-shift-hotel/
cp assets/lingo-os.css assets/lingo-os.js assets/studio-grade.css assets/studio-grade.js assets/premium-studio-refresh.css assets/premium-studio-refresh.js assets/thats-my-lingo-mark.svg dist/assets/
cp assets/logos/kottons-code-icon.svg dist/assets/logos/
cp static-site/_headers dist/_headers

cat > dist/index.html <<'HTML'
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="robots" content="noindex,nofollow">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>LINGO Release Candidate Preview</title>
</head>
<body>
  <h1>LINGO CORE TESTS PASSED</h1>
  <p>Isolated preview only. No production route changed.</p>
  <p><a href="/kottons-code/">Open the sanitized KottonsCode preview</a></p>
  <p><a href="/dice-shift-hotel/">Open the Dice Shift Hotel preview</a></p>
</body>
</html>
HTML

echo "LINGO_EXACT_HEAD_TESTS_AND_ASSETS_COMPLETE"
