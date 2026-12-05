import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../../thats-my-lingo/index.html', import.meta.url), 'utf8');
const runtimeScripts = [
  '../../assets/lingo-os.js',
  '../../assets/studio-grade.js',
  '../../assets/premium-studio-refresh.js',
  '../../studio/runtime/studio-runtime.js',
  '../../studio/runtime/studio-surface.js',
].map(path => readFileSync(new URL(path, import.meta.url), 'utf8'));
const runtimeSource = runtimeScripts.join('\n');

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

test('That’s My Lingo demo economy stays browser-local and non-authoritative', () => {
  assert.ok(html.includes("localStorage.getItem('tml-engine-demo'"));
  assert.ok(html.includes("localStorage.setItem('tml-engine-demo'"));
  assert.ok(html.includes("localStorage.removeItem('tml-engine-demo'"));
  assert.ok(html.includes('game.bank-=game.bet'));
  assert.ok(html.includes('wagerUnits:game.bet'));
  assert.ok(html.includes('Not enough demo coins'));
  assert.ok(html.includes('500 demo coins, 10 tokens, 150 XP'));
  assert.ok(html.includes('Demo Coins, Loyalty Bucks, Lingo Tokens, XP, badges, and rewards have no cash value'));
});

test('That’s My Lingo runtime assets expose no network or payment-processing path', () => {
  assert.ok(!runtimeSource.includes('fetch('));
  assert.ok(!runtimeSource.includes('XMLHttpRequest'));
  assert.ok(!runtimeSource.includes('WebSocket'));
  assert.ok(!runtimeSource.includes('stripe.com'));
  assert.ok(!runtimeSource.includes('checkout.stripe.com'));
  assert.ok(!runtimeSource.includes('createCheckoutSession'));
  assert.ok(!runtimeSource.includes('paymentIntent'));
  assert.ok(!runtimeSource.includes('payment_intents'));
  assert.ok(!runtimeSource.includes('/api/payments'));
  assert.ok(runtimeSource.includes('Square integration preview only. No Square account or payment processing is connected'));
  assert.ok(runtimeSource.includes('Stripe Lane · disabled'));
});

test('That’s My Lingo loads only same-origin local scripts', () => {
  const sources = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map(match => match[1]);
  assert.ok(sources.length > 0);
  assert.ok(sources.every(src => src.startsWith('/')));
  assert.ok(!sources.some(src => /^https?:/i.test(src)));
});
