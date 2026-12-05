import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const read = (relativePath) => fs.readFileSync(fileURLToPath(new URL(relativePath, import.meta.url)), 'utf8');
const dropPages = ['../../drop/index.html', '../../static-site/drop/index.html'];

test('public Drop pages remain browse-only and do not load payment clients', () => {
  for (const path of dropPages) {
    const html = read(path);
    assert.doesNotMatch(html, /stripe-checkout\.js|stripe\.com|checkout\.stripe/i, path);
    assert.doesNotMatch(html, /<form\b|name=["'](?:email|phone|address|payment)["']/i, path);
    assert.match(html, /payments? paused|no orders or payments/i, path);
    assert.match(html, /preview only/i, path);
  }
});

test('any remaining tier controls are disabled and cannot initiate checkout', () => {
  const html = read('../../drop/index.html');
  const tierButtons = [...html.matchAll(/<button\b[^>]*data-stripe-tier[^>]*>/gi)].map((match) => match[0]);
  assert.ok(tierButtons.length >= 1, 'expected preview tier controls to remain visible');
  for (const button of tierButtons) assert.match(button, /\bdisabled\b/i);
  assert.doesNotMatch(html, /fetch\s*\([^)]*(?:checkout|stripe)|window\.location[^;]*(?:checkout|stripe)/i);
});
