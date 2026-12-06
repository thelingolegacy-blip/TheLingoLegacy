import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const html = readFileSync(path.join(process.cwd(), 'launch-verification/index.html'), 'utf8');

test('launch page never advertises production-ready while release gates are blocked', () => {
  assert.doesNotMatch(html, /Production Ready|Current Cloudflare path is healthy|Latest inspected production deployment is Ready/i);
  assert.match(html, /Release Blocked/);
  assert.match(html, /PROTECTED HOLD remains active/);
  assert.match(html, /G02 is FAIL \/ UNVERIFIED/);
  assert.match(html, /December 6, 2026/);
});

test('launch page reports actual CI and privileged-access blockers', () => {
  assert.match(html, /startup_failure/);
  assert.match(html, /Recent verified candidate sample: 7, 10, and 11 workflows across three heads/i);
  assert.match(html, /no runner identity, executed sentinel, step logs, or artifacts/i);
  assert.match(html, /SAAAE staging Access application inherits organization-wide independent MFA/i);
  assert.match(html, /Cloudflare account-wide enforce_twofactor is enabled/i);
  assert.match(html, /mfa_required_for_all_apps=true/i);
  assert.match(html, /Policy simulation approves the current operator/i);
});

test('launch page distinguishes TLS reachability from production acceptance', () => {
  assert.match(html, /SSL mode is strict/);
  assert.match(html, /do not prove source parity/i);
  assert.match(html, /payments, cash-out, redeemable rewards, and real-money gameplay remain disabled/i);
});

test('launch page records current Worker version drift and provider dependencies', () => {
  assert.match(html, /version 137/);
  assert.match(html, /exact candidate revision only/i);
  assert.match(html, /exact PR SHA and matching deployment logs/i);
  assert.match(html, /thelingolegacyv-5/);
  assert.match(html, /casino still CNAMEs to AppDeploy/);
  assert.match(html, /app points to Pages and admin to Firebase Hosting/);
});

const staticHtml = readFileSync(path.join(process.cwd(), 'static-site/launch-verification/index.html'), 'utf8');

test('static backup publishes an honest launch-verification route', () => {
  assert.match(staticHtml, /Production/);
  assert.match(staticHtml, /G02 FAIL \/ UNVERIFIED/);
  assert.match(staticHtml, /exact PR SHA matches the preview deployment/i);
  assert.doesNotMatch(staticHtml, /Production Ready|Current Cloudflare path is healthy/i);
});
