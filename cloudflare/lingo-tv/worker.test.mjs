import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { detectVideoType, normalizeTitle, isStagingEnabled, readBoundedBytes } from './worker.mjs';
import fs from 'node:fs';
import path from 'node:path';

test('detects MP4 by file signature, not filename or client MIME', () => {
  const bytes = new Uint8Array(16);
  bytes.set([0, 0, 0, 16, 0x66, 0x74, 0x79, 0x70], 0);
  assert.equal(detectVideoType(bytes), 'video/mp4');
});
test('detects WebM by EBML signature', () => {
  assert.equal(detectVideoType(new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0, 0])), 'video/webm');
});
test('rejects unknown and non-byte inputs', () => {
  assert.equal(detectVideoType(new Uint8Array([1, 2, 3])), null);
  assert.equal(detectVideoType('video/mp4'), null);
});
test('normalizes and bounds user-provided titles', () => {
  assert.equal(normalizeTitle('  Hello\u0000 World  '), 'Hello World');
  assert.equal(normalizeTitle('x'.repeat(150)).length, 120);
  assert.equal(normalizeTitle('  '), '');
});

test('staging activation is fail-closed by default and respects emergency lock', () => {
  assert.equal(isStagingEnabled({}), false);
  assert.equal(isStagingEnabled({ DEPLOYMENT_ENV: 'production', TV_NETWORK_ENABLED: 'true' }), false);
  assert.equal(isStagingEnabled({ DEPLOYMENT_ENV: 'staging', TV_NETWORK_ENABLED: 'true' }), false);
  assert.equal(isStagingEnabled({ DEPLOYMENT_ENV: 'staging', TV_NETWORK_ENABLED: 'true', EMERGENCY_LOCK: 'true' }), false);
  assert.equal(isStagingEnabled({ DEPLOYMENT_ENV: 'staging', TV_NETWORK_ENABLED: 'true', EMERGENCY_LOCK: 'false' }), true);
});

test('bounded reader rejects oversized streams before buffering the full upload', async () => {
  const request = new Request('https://unit.test/upload', {
    method: 'POST',
    body: new Uint8Array([1, 2, 3, 4, 5, 6]),
  });
  assert.equal(await readBoundedBytes(request, 5), null);
});
test('Worker remains locked unless explicitly enabled in staging', async () => {
  const result = await worker.fetch(new Request('https://tv.test/api/tv/channels'), {});
  assert.equal(result.status, 423);
  assert.equal((await result.json()).code, 'TV_NETWORK_LOCKED');
});
test('D1 migration defaults channels and creator assets to non-public states', () => {
  const migration = fs.readFileSync(path.join(process.cwd(), 'migrations/0002_lingo_tv_network.sql'), 'utf8');
  assert.match(migration, /lifecycle_status TEXT NOT NULL DEFAULT 'PLANNED'/);
  assert.match(migration, /moderation_status TEXT NOT NULL DEFAULT 'QUARANTINED'/);
  assert.match(migration, /campaign_status TEXT NOT NULL DEFAULT 'PENDING_APPROVAL'/);
  assert.match(migration, /asset_id TEXT NOT NULL UNIQUE REFERENCES media_assets/);
  assert.match(migration, /lingo_tv_audit_no_delete/);
});

test('broadcast reservation rejects GET because it mutates scheduler state', async () => {
  const result = await worker.fetch(
    new Request('https://tv.test/api/tv/next-segment?channel=ch-indie-rotation'),
    {
      DEPLOYMENT_ENV: 'staging',
      TV_NETWORK_ENABLED: 'true',
      EMERGENCY_LOCK: 'false',
      DB: {},
    },
  );
  assert.equal(result.status, 405);
  assert.equal((await result.json()).code, 'METHOD_NOT_ALLOWED');
});

test('broadcast reservation POST fails closed without the identity gateway', async () => {
  const result = await worker.fetch(
    new Request('https://tv.test/api/tv/next-segment', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ channel_id: 'ch-indie-rotation' }),
    }),
    {
      DEPLOYMENT_ENV: 'staging',
      TV_NETWORK_ENABLED: 'true',
      EMERGENCY_LOCK: 'false',
      DB: {},
    },
  );
  assert.equal(result.status, 503);
  assert.equal((await result.json()).code, 'IDENTITY_UNAVAILABLE');
});
