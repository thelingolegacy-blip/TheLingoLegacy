import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const sitemap = readFileSync(new URL('../sitemap.xml', import.meta.url), 'utf8');
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const restrictedExactPaths = [
  '/integration-configurations',
  '/integration-ids-register',
  '/integration-links-register',
  '/dashboard-integration-links',
  '/exact-dashboard-links',
  '/auth0-details',
  '/auth0-implementation',
  '/admin-command-center',
  '/economy-command-center',
];
const restrictedPrefixes = ['/ops', '/config/ops', '/docs/ops', '/docs/superpowers'];

test('public sitemap contains only canonical-host URLs without duplicate paths', () => {
  assert.ok(locations.length > 0, 'sitemap must contain public URLs');
  const paths = locations.map((entry) => {
    assert.ok(entry.startsWith('https://thelingolegacy.com/'), `non-canonical sitemap URL: ${entry}`);
    return entry.slice('https://thelingolegacy.com'.length).toLowerCase();
  });
  assert.equal(new Set(paths).size, paths.length, 'sitemap must not contain duplicate paths');
});

test('sitemap has one well-formed URL-set root', () => {
  assert.equal(sitemap.split('<urlset').length - 1, 1, 'sitemap must have exactly one urlset root');
  assert.ok(sitemap.trimEnd().endsWith('</urlset>'), 'sitemap must close its urlset root');
});
test('public sitemap excludes every route denied by the Worker public-path guard', () => {
  const paths = locations.map((entry) => entry.slice('https://thelingolegacy.com'.length).toLowerCase().replace(/\/$/, '') || '/');
  for (const restricted of restrictedExactPaths) {
    const exact = restricted.toLowerCase().replace(/\/$/, '');
    assert.ok(!paths.some((path) => path === exact || path.startsWith(`${exact}/`)), `restricted route must not be indexed: ${restricted}`);
  }
  for (const prefix of restrictedPrefixes) {
    const normalized = prefix.toLowerCase().replace(/\/$/, '');
    assert.ok(!paths.some((path) => path === normalized || path.startsWith(`${normalized}/`)), `restricted prefix must not be indexed: ${prefix}`);
  }
});
