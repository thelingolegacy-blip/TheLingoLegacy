import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');

test('KottonsCode public story copy is fictional-only and contains no real family profiles', () => {
  const html = read('../../kottons-code/index.html');
  assert.match(html, /fictional human characters/i);
  assert.match(html, /No real people or family profiles are included/i);
  assert.doesNotMatch(html, /Human World|real-life moments|human family members/i);
  assert.doesNotMatch(html, /<form\\b|<input\\b|parentEmail|childProfile|birthDate|dateOfBirth|phoneNumber/i);
  assert.doesNotMatch(html, /[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}/i);
});

test('KottonsCode book and coloring pages do not embed analytics or direct email links', () => {
  for (const path of ['../../kottons-code/book-1/index.html', '../../kottons-code/coloring-pages/index.html']) {
    const html = read(path);
    assert.doesNotMatch(html, /_vercel\\/insights|window\\.va|gtag|google-analytics|segment|mixpanel|amplitude/i, path);
    assert.doesNotMatch(html, /mailto:|[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}/i, path);
    assert.doesNotMatch(html, /<form\\b|<input\\b/i, path);
    assert.match(html, /href="\\/contact\\/"/i, path);
  }
});
