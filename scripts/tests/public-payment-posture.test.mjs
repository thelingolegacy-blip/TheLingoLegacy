import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const root = process.cwd();
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const providerCopy = /\b(?:Stripe|Square|ACH)\b|data-stripe-|stripe-checkout\.js|Open Stripe Checkout|Founder Checkout/;

test('drop route is browse-only and has no provider script or checkout wiring', () => {
  const html = read('drop/index.html');
  assert.doesNotMatch(html, providerCopy);
  assert.match(html, /No checkout, order handling, payment processing, or personal-data collection is active/i);
  assert.match(html, /Payments paused/i);
  assert.equal(existsSync(path.join(root, 'assets/stripe-checkout.js')), false);
});

test('casino entry route does not advertise checkout or payment integrations', () => {
  const html = read('casino/index.html');
  assert.doesNotMatch(html, providerCopy);
  assert.doesNotMatch(html, /\/drop\/#stripe-checkout|Open Founder Checkout/i);
  assert.match(html, /All checkout and payment functionality remains disabled/i);
  assert.match(html, /no real-money betting, deposits, cash-out, or prize redemption is enabled/i);
});

test('static backup drop and casino routes preserve the same payment boundary', () => {
  const drop = read('static-site/drop/index.html');
  const casino = read('static-site/casino/index.html');
  assert.doesNotMatch(drop, providerCopy);
  assert.doesNotMatch(casino, providerCopy);
  assert.match(drop, /No orders or payments are accepted/i);
  assert.match(casino, /All checkout and payment functionality remains disabled/i);
});

test('live casino studio remains a concept-only, provider-free preview', () => {
  const html = read('live-casino-studio/index.html');
  const backup = read('static-site/live-casino-studio/index.html');
  assert.doesNotMatch(html, providerCopy);
  assert.doesNotMatch(backup, providerCopy);
  assert.match(html, /Payment providers, dual-currency systems, redemption, regulated gaming, and live-dealer functionality are not connected or active/i);
  assert.match(backup, /Payment providers, dual-currency systems, redemption, regulated gaming, and live-dealer functionality are not connected or active/i);
});

test('public commerce and contact copy does not imply active sales or payment collection', () => {
  for (const file of [
    'contact/index.html',
    'static-site/contact/index.html',
    'terms/index.html',
    'static-site/terms/index.html',
    'privacy/index.html',
    'static-site/privacy/index.html',
    'loyalty-lane-apparel/index.html',
    'static-site/loyalty-lane-apparel/index.html',
    'assets/premium-studio-refresh.js',
    'static-site/assets/premium-studio-refresh.js',
  ]) {
    const content = read(file);
    assert.doesNotMatch(content, providerCopy, file + ' must not advertise a payment provider');
  }
  assert.match(read('contact/index.html'), /No orders, checkout, payments, shipping, or receipts are active/i);
  assert.match(read('terms/index.html'), /No purchases, orders, reservations, subscriptions, paid credits, or payments are accepted/i);
  assert.match(read('privacy/index.html'), /Payment-card details are not collected/i);
  assert.match(read('loyalty-lane-apparel/index.html'), /Not for sale/i);
  assert.match(read('static-site/loyalty-lane-apparel/index.html'), /Not for sale/i);
  assert.equal(read('loyalty-lane-apparel/index.html'), read('static-site/loyalty-lane-apparel/index.html'), 'apparel preview and static backup must retain identical sales posture');
});
