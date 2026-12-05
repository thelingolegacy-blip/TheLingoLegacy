import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const read = (relativePath) => fs.readFileSync(fileURLToPath(new URL(relativePath, import.meta.url)), 'utf8');

const previewPages = [
  '../../full-entity-simulcast/index.html',
  '../../static-site/full-entity-simulcast/index.html',
  '../../outer-crown-expansion/index.html',
  '../../static-site/outer-crown-expansion/index.html',
];

test('public broadcast previews do not collect phone numbers or load the SMS signup client', () => {
  for (const path of previewPages) {
    const html = read(path);
    assert.doesNotMatch(html, /beacon-text-alerts\.js/i, path);
    assert.doesNotMatch(html, /data-beacon-alert-form/i, path);
    assert.doesNotMatch(html, /name=["']phone["']/i, path);
    assert.match(html, /preview/i, path);
  }
});

test('full-entity pages do not claim active broadcast or monetization', () => {
  for (const path of previewPages.slice(0, 2)) {
    const html = read(path);
    assert.doesNotMatch(html, /Fully monetized|Broadcasting simultaneously|Claim-now messaging|Start beacon text alerts/i, path);
    assert.match(html, /No broadcast, location tracking, SMS, payments, or external posting is active/i, path);
  }
});

test('outer-crown pages do not claim active zones or proximity-triggered claims', () => {
  for (const path of previewPages.slice(2)) {
    const html = read(path);
    assert.doesNotMatch(html, /HQ Active|HQ Ready|Claim-now messaging|Start HQ beacon text alerts/i, path);
    assert.match(html, /planning preview|Concept preview/i, path);
  }
});

test('beacon API is hard-disabled before request-body parsing or provider access', () => {
  const worker = read('../../worker.js');
  const start = worker.indexOf('async function beaconAlerts(');
  const end = worker.indexOf('\n}', start);
  assert.ok(start >= 0, 'beacon handler must exist');
  assert.ok(end > start, 'beacon handler must have a closing boundary');
  const handler = worker.slice(start, end + 2);
  assert.match(handler, /ALERTS_DISABLED/);
  assert.match(handler, /return json/);
  assert.doesNotMatch(handler, /parseJson|normalizePhone|sendBeacon/);
  assert.match(worker, /beacon_webhook: false/);
  assert.match(worker, /twilio: false/);
  assert.doesNotMatch(worker, /\\b(?:PHONE_RE|BEACON_ZONES|parseJson|normalizePhone|normalizeSource|clientKey|isRateLimited|alertMessage|beaconProviderConfigured|sendBeacon)\\b/);
});

test('outer-crown SEO metadata clearly identifies the static preview boundary', () => {
  for (const path of previewPages.slice(2)) {
    const html = read(path);
    const description = html.match(/<meta name="description" content="([^"]*)"/i)?.[1] || '';
    const socialDescription = html.match(/<meta property="og:description" content="([^"]*)"/i)?.[1] || '';
    for (const value of [description, socialDescription]) {
      assert.match(value, /static planning preview/i, path);
      assert.match(value, /No live broadcast/i, path);
      assert.doesNotMatch(value, /studio-ready|broadcast grid|beacon behavior|launch controls/i, path);
    }
  }
});
