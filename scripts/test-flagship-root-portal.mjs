import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const root = process.cwd();
const worker = readFileSync(path.join(root, 'cloudflare/flagship-root/worker.js'), 'utf8');
const match = worker.match(/^const HOME = ("(?:\\.|[^"\\])*");$/m);
assert.ok(match, 'root Worker must expose a JSON-escaped static HOME document');
const html = JSON.parse(match[1]);

test('flagship root uses the approved LINGO Legacy portal identity', () => {
  assert.match(html, /One Legacy\. Many Worlds\./i);
  const retiredHouseName = ['House', 'of', String.fromCharCode(65, 118, 97, 108, 111, 110)].join(' ');
  assert.doesNotMatch(html, new RegExp(retiredHouseName, 'i'));
  assert.doesNotMatch(html, /Stripe|Founder Checkout|checkout-ready|checkout enabled/i);
});

test('flagship root keeps real-value and payment capabilities disabled', () => {
  assert.match(html, /live payments, cash-out, redeemable rewards and real-money gameplay remain disabled/i);
  assert.match(worker, /permissions-policy/);
  assert.ok(worker.includes('payment=()'), 'payment permission must be disabled');
  assert.match(worker, /content-security-policy/);
  assert.match(worker, /x-frame-options/);
});

test('flagship root only serves GET/HEAD at the exact root path', () => {
  assert.ok(worker.includes('url.pathname !== "/"'), 'Worker must not capture non-root paths');
  assert.ok(worker.includes('request.method !== "GET"'), 'Worker must reject non-GET methods except HEAD');
  assert.ok(worker.includes('request.method !== "HEAD"'), 'Worker must explicitly allow HEAD');
});

test('all internal homepage assets and destinations exist in the canonical repository', () => {
  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((item) => item[1]);
  const missing = [];
  for (const ref of refs) {
    if (!ref.startsWith('/') || ref.startsWith('//')) continue;
    const pathname = ref.split(/[?#]/, 1)[0];
    if (pathname === '/') {
      if (!existsSync(path.join(root, 'index.html'))) missing.push(ref);
      continue;
    }
    const candidatePath = path.join(root, pathname.replace(/^\//, ''));
    if (!existsSync(candidatePath) && !existsSync(path.join(candidatePath, 'index.html'))) missing.push(ref);
  }
  assert.deepEqual(missing, [], 'homepage must not point at missing repository paths');
});
