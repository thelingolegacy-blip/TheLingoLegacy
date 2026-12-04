import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const pages = [
  '../../static-site/full-entity-simulcast/index.html',
  '../../static-site/outer-crown-expansion/index.html',
];

test('static backup broadcast pages do not collect phone numbers or load SMS signup', () => {
  for (const path of pages) {
    const html = fs.readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');
    assert.doesNotMatch(html, /beacon-text-alerts\.js|data-beacon-alert-form|name=["']phone["']/i, path);
    assert.match(html, /preview/i, path);
  }
});

test('static backup broadcast pages do not imply active proximity claims or monetization', () => {
  for (const path of pages) {
    const html = fs.readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');
    assert.doesNotMatch(html, /Fully monetized|Broadcasting simultaneously|Claim-now messaging|HQ Active|HQ Ready|Start beacon text alerts|Start HQ beacon text alerts/i, path);
  }
});
