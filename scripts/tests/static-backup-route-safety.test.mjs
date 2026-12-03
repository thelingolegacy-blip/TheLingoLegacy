import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');

test('static backup redirects legacy casino and monetization aliases to safe routes', () => {
  const redirects = read('../../static-site/_redirects');
  assert.match(redirects, /^\/legacy-home\/\s+\/\s+301$/m);
  assert.match(redirects, /^\/casino\/\s+\/thats-my-lingo\/\s+301$/m);
  assert.match(redirects, /^\/live-casino-studio\/\s+\/thats-my-lingo\/\s+301$/m);
  assert.match(redirects, /^\/monetization\/\s+\/drop\/\s+301$/m);
});

test('static backup drop route is explicitly non-transactional', () => {
  const drop = read('../../static-site/drop/index.html');
  assert.match(drop, /Payments paused/);
  assert.match(drop, /No orders or payments are accepted/);
  assert.doesNotMatch(drop, /stripe\.com|checkout|payment form|deposit|purchase request/i);
  assert.match(drop, /THE PRESTIGIOUS HOUSE OF D’USSE Badge Set/);
});

test('static backup casino aliases resolve to the Demo Coins-only game', () => {
  const tml = read('../../static-site/thats-my-lingo/index.html');
  const visible = tml.replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ');
  assert.match(visible, /Demo Coins/);
  assert.match(visible, /no cash value/i);
  assert.match(visible, /Prize redemption\s+Disabled/i);
  assert.match(visible, /Live wagering\s+Disabled/i);
  assert.doesNotMatch(visible, /\$\s?\d/);
});

test('static backup Full Entity Simulcast uses the canonical House of D’USSE identity', () => {
  const simulcast = read('../../static-site/full-entity-simulcast/index.html');
  assert.match(simulcast, /THE PRESTIGIOUS HOUSE OF D’USSE/);
  assert.doesNotMatch(simulcast, /THE PRESTIGIOUS HOUSE OF DUSSE/);
});
