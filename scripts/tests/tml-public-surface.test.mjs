import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../../thats-my-lingo/index.html', import.meta.url), 'utf8');
const visible = html
  .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
  .replace(/<!--[\s\S]*?-->/g, ' ')
  .replace(/<[^>]*>/g, ' ')
  .replace(/\s+/g, ' ');

test('That’s My Lingo public demo uses non-cash presentation', () => {
  assert.doesNotMatch(visible, /[$€£]/);
  assert.match(visible, /Demo Coins/i);
  assert.match(visible, /no cash value/i);
  assert.match(visible, /Total Spin Stake/i);
  assert.match(visible, /accounts, purchases, wagering, and cash-out are not active/i);
  assert.match(visible, /cannot be redeemed for money or prizes/i);
  assert.match(visible, /no purchases, deposits, paid unlocks, or prize entries are offered or enabled/i);
  assert.match(visible, /all wallet values are virtual balances with no real-world monetary value, cash-out route/i);
  assert.match(visible, /demo coins for spins only/i);
  assert.match(visible, /prize redemption disabled/i);
  assert.match(visible, /live wagering disabled/i);
});

test('That’s My Lingo public demo contains no founder or checkout CTA copy', () => {
  assert.doesNotMatch(visible, /\bfounder\b/i);
  assert.doesNotMatch(visible, /\bcheckout\b/i);
  assert.doesNotMatch(html, /stripe\.com|checkout\.stripe\.com/i);
});

test('That’s My Lingo has a return path to the flagship and world directory', () => {
  assert.match(html, /href="\/"[^>]*>Legacy Home</);
  assert.match(html, /href="\/worlds\/"[^>]*>Worlds</);
});

test('That’s My Lingo sound toggle follows the shared opt-in preference', () => {
  assert.match(html, /localStorage\.getItem\('lingo-studio-audio'\)==='on'/);
  assert.match(html, /localStorage\.setItem\('lingo-studio-audio',game\.sound\?'on':'off'\)/);
  assert.match(html, /setAttribute\('aria-pressed',String\(game\.sound\)\)/);
});
