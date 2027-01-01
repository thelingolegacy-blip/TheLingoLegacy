import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const html = readFileSync(new URL('../../lingotalent/index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../lingotalent/app.css', import.meta.url), 'utf8');
const js = readFileSync(new URL('../../lingotalent/app.js', import.meta.url), 'utf8');
const worlds = readFileSync(new URL('../../worlds/index.html', import.meta.url), 'utf8');
const docs = readFileSync(new URL('../../docs/LINGOTALENT.md', import.meta.url), 'utf8');

test('LINGOtalent landing is present, branded, and free of star glyphs', () => {
  assert.match(html, /LINGOtalent/);
  assert.match(html, /Enter LINGOtalent/);
  assert.match(html, /\/lingo-id\//);
  assert.doesNotMatch(html + css + js, /[⭐★✦✩✪✫✬✭✮✯✰]/);
  assert.equal(existsSync(new URL('../../lingotalent/backgrounds/crimson-veil.svg', import.meta.url)), true);
});

test('mobile navigation can reach discover and portfolios', () => {
  assert.match(html, /data-view="discover"/);
  assert.match(html, /data-bottom[\s\S]*data-view="discover"/);
});

test('profile sound is opt-in and never autoplays', () => {
  assert.match(js, /sound_opt_in/);
  assert.match(js, /Play profile sound/);
  assert.doesNotMatch(html, /autoplay/i);
  assert.doesNotMatch(js, /\.autoplay\s*=\s*true/);
});

test('visual identity includes icons, motion pause, and opt-in UI sound', () => {
  assert.equal(existsSync(new URL('../../lingotalent/icons.svg', import.meta.url)), true);
  assert.match(html, /data-sound-toggle/);
  assert.match(html, /data-motion-toggle/);
  assert.match(html, /icons\.svg#lt-feed/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /motion-paused/);
  assert.match(js, /uiSound/);
  assert.match(js, /if \(!state\.uiSound\) return/);
  assert.match(html, /alt="LINGOtalent"/);
  assert.match(js, /alt="\$\{escapeHtml\(mediaLabel\)\}"/);
  assert.match(css, /icon-btn span \{ display: inline; \}/);
});

test('worlds directory lists LINGOtalent under Community', () => {
  assert.match(worlds, /data-category="Community"[^>]*data-search="[^"]*lingotalent/);
  assert.match(worlds, /<h3>LINGOtalent<\/h3>/);
  assert.match(worlds, /href="\/lingotalent\/"/);
});

test('docs cover architecture, moderation, age rules, and later phases', () => {
  assert.match(docs, /\/lingotalent\//);
  assert.match(docs, /16\+/);
  assert.match(docs, /no sexual content|Sexual content is forbidden/i);
  assert.match(docs, /under 18/i);
  assert.match(docs, /Anonymous venting/);
  assert.match(docs, /Stripe Connect/);
  assert.match(docs, /SAMPLE/);
});
