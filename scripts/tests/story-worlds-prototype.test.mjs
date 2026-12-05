import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const kotton = await readFile(resolve(root, 'kottons-code/index.html'), 'utf8');
const hotel = await readFile(resolve(root, 'dice-shift-hotel/index.html'), 'utf8');

test('KottonsCode exposes the cinematic refresh and playable trail', () => {
  assert.match(kotton, /id="kc-cinematic-refresh"/);
  assert.match(kotton, /id="kc-cinematic-playable"/);
  assert.match(kotton, /id="kc-trail-game"/);
  assert.match(kotton, /Season One: the first three clues/);
  assert.match(kotton, /Episode 03/);
  assert.match(kotton, /The Memory Garden Gate/);
  assert.match(kotton, /Play the Code Collar Trail/);
  assert.match(kotton, /data-symbol="paw"/);
  assert.match(kotton, /data-symbol="heart"/);
  assert.match(kotton, /data-symbol="key"/);
  assert.match(kotton, /id="kc-trail-reset"/);
  assert.match(kotton, /id="kc-trail-sound"/);
  assert.match(kotton, /id="kc-trail-motion"/);
  assert.match(kotton, /aria-live="polite"/);
  assert.match(kotton, /kc-reduced-motion-control/);
  assert.match(kotton, /prefers-reduced-motion: reduce/);
  assert.match(kotton, /document\.documentElement\.classList\.toggle\('kc-reduced-motion'/);
  assert.match(kotton, /id="kc-auto-pause"/);
  assert.match(kotton, /Resume story rotation/);
  assert.match(kotton, /Nothing is published to YouTube or TikTok/);
  assert.doesNotMatch(kotton, /YouTube series ready|TikTok shorts ready/);
});

test('Dice Shift Hotel exposes the complete deterministic chapter loop', () => {
  assert.match(hotel, /id="hotel-game"/);
  assert.match(hotel, /id="hotel-corridor"/);
  assert.match(hotel, /data-die="key"/);
  assert.match(hotel, /data-die="moon"/);
  assert.match(hotel, /data-die="bell"/);
  assert.match(hotel, /data-die="clock"/);
  assert.match(hotel, /solution:\['key','moon','bell'\]/);
  assert.match(hotel, /id="hotel-reset"/);
  assert.match(hotel, /id="hotel-next"/);
  assert.match(hotel, /aria-controls="hotel-game"/);
  assert.match(hotel, /aria-label="Unlock the next hotel chapter"/);
  assert.match(hotel, /Chapter 02 of 03 · Floor 05/);
  assert.match(hotel, /Chapter 03 of 03 · The ballroom/);
  assert.match(hotel, /solution:\['clock','key','moon'\]/);
  assert.match(hotel, /solution:\['bell','clock','key'\]/);
  assert.match(hotel, /All three chapters complete/);
  assert.match(hotel, /id="hotel-sound"/);
  assert.match(hotel, /id="hotel-motion"/);
  assert.match(hotel, /id="hotel-ledger"/);
  assert.match(hotel, /aria-live="polite"/);
  assert.match(hotel, /hotel-reduced-motion-control/);
  assert.match(hotel, /prefers-reduced-motion: reduce/);
  assert.match(hotel, /document\.documentElement\.classList\.toggle\('hotel-reduced-motion'/);
});

test('both story worlds are local-only, mute-first prototypes', () => {
  assert.match(kotton, /let step=0,audioOn=false/);
  assert.match(hotel, /used=new Set\(\),audioOn=false/);
  assert.match(hotel, /no accounts, payments, wagering or cash prizes/i);
  assert.match(hotel, /no external account, payment, tracking/i);
  assert.match(kotton, /does not collect or save child data/i);
});
