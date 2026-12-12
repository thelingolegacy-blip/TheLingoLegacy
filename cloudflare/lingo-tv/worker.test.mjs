import test from 'node:test';
import assert from 'node:assert/strict';
import { detectVideoType, normalizeTitle, isStagingEnabled } from './worker.mjs';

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
  assert.equal(normalizeTitle('  Hello\\u0000 World  '), 'Hello World');
  assert.equal(normalizeTitle('x'.repeat(150)).length, 120);
  assert.equal(normalizeTitle('  '), '');
});

test('staging activation is fail-closed by default and respects emergency lock', () => {
  assert.equal(isStagingEnabled({}), false);
  assert.equal(isStagingEnabled({ DEPLOYMENT_ENV: 'production', TV_NETWORK_ENABLED: 'true' }), false);
  assert.equal(isStagingEnabled({ DEPLOYMENT_ENV: 'staging', TV_NETWORK_ENABLED: 'true', EMERGENCY_LOCK: 'true' }), false);
  assert.equal(isStagingEnabled({ DEPLOYMENT_ENV: 'staging', TV_NETWORK_ENABLED: 'true', EMERGENCY_LOCK: 'false' }), true);
});
