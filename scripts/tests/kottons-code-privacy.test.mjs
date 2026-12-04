import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const publicPages = [
  '../../kottons-code/index.html',
  '../../kottons-code/book-1/index.html',
  '../../kottons-code/coloring-pages/index.html',
  '../../kottons-code/educators/index.html',
  '../../kottons-code/app-wireframes/index.html',
  '../../kottons-code/episodes/blue-clue-trail/index.html',
  '../../kottons-code/episodes/sunny-key/index.html',
  '../../kottons-code/games/index.html',
];

test('KottonsCode public story copy is fictional-only and contains no real family profiles', () => {
  const html = read('../../kottons-code/index.html');
  assert.match(html, /fictional human characters/i);
  assert.match(html, /No real people or family profiles are included/i);
  assert.doesNotMatch(html, /Human World|real-life moments|human family members/i);
});

test('all child-facing KottonsCode pages avoid personal-data collection and embedded analytics', () => {
  for (const path of publicPages) {
    const html = read(path);
    assert.doesNotMatch(html, /<form\\b|<input\\b|parentEmail|childProfile|birthDate|dateOfBirth|guardianEmail|phoneNumber|homeAddress/i, path);
    assert.doesNotMatch(html, /mailto:|[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}/i, path);
    assert.doesNotMatch(html, /(?:\\+?1[\\s.-]?)?\\(?\\d{3}\\)?[\\s.-]?\\d{3}[\\s.-]?\\d{4}/i, path);
    assert.doesNotMatch(html, /_vercel\\/insights|window\\.va|gtag|google-analytics|segment|mixpanel|amplitude/i, path);
  }
});
