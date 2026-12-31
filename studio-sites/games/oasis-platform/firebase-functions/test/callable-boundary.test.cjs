const assert = require('node:assert/strict');
const test = require('node:test');

// Tests use only validation paths that exit before any database call.
// Force a dummy project and loopback Firestore endpoint as a defense in depth.
process.env.GCLOUD_PROJECT = 'demo-oasis-local-verify';
process.env.GOOGLE_CLOUD_PROJECT = 'demo-oasis-local-verify';
process.env.FIREBASE_CONFIG = JSON.stringify({ projectId: 'demo-oasis-local-verify' });
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:9';

const { initializeOasisDemoWallet, purchaseOasisItem } = require('../lib/index.js');

test('wallet initialization requires authentication', async () => {
  await assert.rejects(() => initializeOasisDemoWallet.run({}), error => error.code === 'unauthenticated');
});

test('purchase requires authentication', async () => {
  await assert.rejects(() => purchaseOasisItem.run({}), error => error.code === 'unauthenticated');
});

test('purchase rejects malformed item ID before database access', async () => {
  await assert.rejects(
    () => purchaseOasisItem.run({ auth: { uid: 'local-fixture' }, data: { itemId: '../bad', idempotencyKey: 'valid-key-1234' } }),
    error => error.code === 'invalid-argument'
  );
});

test('purchase rejects malformed idempotency key before database access', async () => {
  await assert.rejects(
    () => purchaseOasisItem.run({ auth: { uid: 'local-fixture' }, data: { itemId: 'valid-item', idempotencyKey: 'bad' } }),
    error => error.code === 'invalid-argument'
  );
});
