import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const { default: worker } = await import('../../worker.js');
const root = process.cwd();

function assetResponse(url) {
  const pathname = new URL(url).pathname;
  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\//, '');
  const filePath = path.join(root, relative.endsWith('/') ? `${relative}index.html` : relative);
  if (!existsSync(filePath)) return new Response('missing', { status: 404 });
  const body = readFileSync(filePath);
  const type = filePath.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream';
  return new Response(body, { status: 200, headers: { 'content-type': type } });
}

const env = {
  CANONICAL_DOMAIN: 'thelingolegacy.com',
  ASSETS: { fetch: async (request) => assetResponse(typeof request === 'string' ? request : request.url) },
};

test('root route serves the flagship home instead of Studio Hub', async () => {
  const response = await worker.fetch(new Request('https://thelingolegacy.com/'), env);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /One legacy\./);
  assert.match(html, /Many worlds\./);
  assert.match(html, /\/assets\/flagship-home\.css/);
  assert.doesNotMatch(html, /LINGO Studio Hub/);
});

test('duplicate arcade and lane routes redirect to canonical destinations', async () => {
  for (const [from, to] of [
    ['/lingoarcade/', '/studio-sites/lingoarcade/'],
    ['/lane/', '/loyalty-lane-apparel/'],
  ]) {
    const response = await worker.fetch(new Request(`https://thelingolegacy.com${from}`), env);
    assert.equal(response.status, 301);
    assert.equal(new URL(response.headers.get('location')).pathname, to);
  }
});

test('root redirects file no longer sends visitors to Studio Hub', () => {
  const redirects = readFileSync(path.join(root, '_redirects'), 'utf8');
  assert.doesNotMatch(redirects, /\/studio-hub\//);
  assert.match(redirects, /\/lingoarcade\/ \/studio-sites\/lingoarcade\/ 301/);
  assert.match(redirects, /\/lane\/ \/loyalty-lane-apparel\/ 301/);
});
