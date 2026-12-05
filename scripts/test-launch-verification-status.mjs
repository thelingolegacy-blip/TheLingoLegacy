import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const html = readFileSync(path.join(process.cwd(), 'launch-verification/index.html'), 'utf8');

test('launch page never advertises production-ready while release gates are blocked', () => {
  assert.doesNotMatch(html, /Production Ready|Current Cloudflare path is healthy|Latest inspected production deployment is Ready/i);
  assert.match(html, /Release Blocked/);
  assert.match(html, /PROTECTED HOLD remains active/);
  assert.match(html, /G02 is FAIL \/ UNVERIFIED/);\n  assert.match(html, /December 5, 2026/);
});

test('launch page reports actual CI and privileged-access blockers', () => {
  assert.match(html, /startup_failure/);
  assert.match(html, /Ten GitHub Actions workflows/i);\n  assert.match(html, /no runner identity, executed sentinel, logs, or artifacts/i);
  assert.match(html, /MFA requirement/);
  assert.match(html, /has MFA disabled/i);
});

test('launch page distinguishes TLS reachability from production acceptance', () => {
  assert.match(html, /SSL mode is strict/);
  assert.match(html, /do not prove source parity/i);
  assert.match(html, /payments, cash-out, redeemable rewards, and real-money gameplay remain disabled/i);
});

test('launch page records current Worker version drift and provider dependencies', () => {
  assert.match(html, /v137/);\n  assert.match(html, /3f85a05/);\n  assert.match(html, /236\/236 tests/);
  assert.match(html, /v1 remain active/);
  assert.match(html, /casino still CNAMEs to AppDeploy/);
  assert.match(html, /app points to Pages and admin to Firebase Hosting/);
});
