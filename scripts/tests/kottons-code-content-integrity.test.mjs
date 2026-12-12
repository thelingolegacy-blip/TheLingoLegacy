import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const mirroredPages = [
  'index.html',
  'book-1/index.html',
  'coloring-pages/index.html',
  'educators/index.html',
  'episodes/sunny-key/index.html',
  'episodes/blue-clue-trail/index.html',
  'games/index.html',
];

test('KOTTON\'S CODE static-site mirrors stay byte-identical to canonical pages', () => {
  for (const relativePath of mirroredPages) {
    const canonical = readFileSync(new URL(`../../kottons-code/${relativePath}`, import.meta.url));
    const mirror = readFileSync(new URL(`../../static-site/kottons-code/${relativePath}`, import.meta.url));
    assert.deepEqual(
      mirror,
      canonical,
      `KOTTON'S CODE mirror drift detected for ${relativePath}; update both copies or document the source-of-truth change.`,
    );
  }
});

test('KOTTON\'S CODE public sitemap retains the inventoried learner routes', () => {
  const sitemap = readFileSync(new URL('../../sitemap.xml', import.meta.url), 'utf8');
  const routes = [
    '/kottons-code/',
    '/kottons-code/episodes/sunny-key/',
    '/kottons-code/episodes/blue-clue-trail/',
    '/kottons-code/educators/',
    '/kottons-code/app-wireframes/',
    '/kottons-code/book-1/',
    '/kottons-code/coloring-pages/',
    '/kottons-code/games/',
  ];

  for (const route of routes) {
    assert.ok(
      sitemap.includes(`https://thelingolegacy.com${route}`),
      `KOTTON'S CODE sitemap route is missing: ${route}`,
    );
  }
});
