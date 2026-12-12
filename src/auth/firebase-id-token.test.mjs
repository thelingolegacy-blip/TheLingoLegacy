import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { verifyFirebaseIdToken } from './firebase-id-token.mjs';

globalThis.crypto ??= webcrypto;

const NOW = 1_800_000_000;
let sequence = 0;

function encode(value) {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

async function createKeyPair() {
  return crypto.subtle.generateKey(
    {
      name: 'RSASSA-PKCS1-v1_5',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['sign', 'verify'],
  );
}

async function signToken(pair, claims, header = { alg: 'RS256', kid: 'firebase-test-key' }) {
  const encodedHeader = encode(header);
  const encodedClaims = encode(claims);
  const signingInput = `${encodedHeader}.${encodedClaims}`;
  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    pair.privateKey,
    new TextEncoder().encode(signingInput),
  );
  return `${signingInput}.${Buffer.from(signature).toString('base64url')}`;
}

function validClaims(overrides = {}) {
  return {
    aud: 'lingo-staging-project',
    iss: 'https://securetoken.google.com/lingo-staging-project',
    sub: 'firebase-user-123',
    exp: NOW + 3600,
    iat: NOW - 30,
    auth_time: NOW - 60,
    ...overrides,
  };
}

function keyFetcher(publicJwk) {
  return async () => new Response(
    JSON.stringify({
      keys: [{
        ...publicJwk,
        kid: 'firebase-test-key',
        kty: 'RSA',
        alg: 'RS256',
        use: 'sig',
      }],
    }),
    {
      status: 200,
      headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=300' },
    },
  );
}

function certUrl() {
  sequence += 1;
  return `https://certs.example.test/firebase-${sequence}`;
}

test('accepts a correctly signed Firebase ID token for the configured project', async () => {
  const pair = await createKeyPair();
  const publicJwk = await crypto.subtle.exportKey('jwk', pair.publicKey);
  const token = await signToken(pair, validClaims());
  const result = await verifyFirebaseIdToken(token, 'lingo-staging-project', {
    nowSeconds: NOW,
    fetchImpl: keyFetcher(publicJwk),
    certUrl: certUrl(),
  });

  assert.equal(result.ok, true);
  assert.equal(result.uid, 'firebase-user-123');
  assert.equal(result.claims.aud, 'lingo-staging-project');
});

test('rejects a token for a different audience without fetching keys', async () => {
  const pair = await createKeyPair();
  let fetchCount = 0;
  const token = await signToken(pair, validClaims({ aud: 'wrong-project' }));
  const result = await verifyFirebaseIdToken(token, 'lingo-staging-project', {
    nowSeconds: NOW,
    fetchImpl: async () => { fetchCount += 1; throw new Error('must not fetch'); },
    certUrl: certUrl(),
  });

  assert.deepEqual(result, { ok: false, code: 'INVALID_TOKEN' });
  assert.equal(fetchCount, 0);
});

test('rejects a token with an issuer mismatch', async () => {
  const pair = await createKeyPair();
  const token = await signToken(pair, validClaims({ iss: 'https://securetoken.google.com/other' }));
  const result = await verifyFirebaseIdToken(token, 'lingo-staging-project', {
    nowSeconds: NOW,
    fetchImpl: async () => { throw new Error('must not fetch'); },
    certUrl: certUrl(),
  });

  assert.deepEqual(result, { ok: false, code: 'INVALID_TOKEN' });
});

test('rejects expired tokens', async () => {
  const pair = await createKeyPair();
  const token = await signToken(pair, validClaims({ exp: NOW }));
  const result = await verifyFirebaseIdToken(token, 'lingo-staging-project', {
    nowSeconds: NOW,
    fetchImpl: async () => { throw new Error('must not fetch'); },
    certUrl: certUrl(),
  });

  assert.deepEqual(result, { ok: false, code: 'INVALID_TOKEN' });
});

test('rejects future-issued tokens', async () => {
  const pair = await createKeyPair();
  const token = await signToken(pair, validClaims({ iat: NOW + 301 }));
  const result = await verifyFirebaseIdToken(token, 'lingo-staging-project', {
    nowSeconds: NOW,
    fetchImpl: async () => { throw new Error('must not fetch'); },
    certUrl: certUrl(),
  });

  assert.deepEqual(result, { ok: false, code: 'INVALID_TOKEN' });
});

test('rejects unsupported signing algorithms', async () => {
  const pair = await createKeyPair();
  const token = await signToken(pair, validClaims(), { alg: 'HS256', kid: 'firebase-test-key' });
  const result = await verifyFirebaseIdToken(token, 'lingo-staging-project', {
    nowSeconds: NOW,
    fetchImpl: async () => { throw new Error('must not fetch'); },
    certUrl: certUrl(),
  });

  assert.deepEqual(result, { ok: false, code: 'INVALID_TOKEN' });
});

test('fails closed when Firebase signing-key retrieval is unavailable', async () => {
  const pair = await createKeyPair();
  const token = await signToken(pair, validClaims());
  const result = await verifyFirebaseIdToken(token, 'lingo-staging-project', {
    nowSeconds: NOW,
    fetchImpl: async () => { throw new Error('network unavailable'); },
    certUrl: certUrl(),
  });

  assert.deepEqual(result, { ok: false, code: 'TOKEN_VERIFICATION_UNAVAILABLE' });
});

test('rejects a cryptographically invalid signature', async () => {
  const signingPair = await createKeyPair();
  const unrelatedPair = await createKeyPair();
  const unrelatedPublicJwk = await crypto.subtle.exportKey('jwk', unrelatedPair.publicKey);
  const token = await signToken(signingPair, validClaims());
  const result = await verifyFirebaseIdToken(token, 'lingo-staging-project', {
    nowSeconds: NOW,
    fetchImpl: keyFetcher(unrelatedPublicJwk),
    certUrl: certUrl(),
  });

  assert.deepEqual(result, { ok: false, code: 'INVALID_TOKEN' });
});

test('rejects malformed tokens and invalid project identifiers', async () => {
  const malformed = await verifyFirebaseIdToken('not-a-jwt', 'lingo-staging-project', {
    nowSeconds: NOW,
  });
  const invalidProject = await verifyFirebaseIdToken('a.b.c', 'INVALID PROJECT', {
    nowSeconds: NOW,
  });

  assert.deepEqual(malformed, { ok: false, code: 'INVALID_TOKEN' });
  assert.deepEqual(invalidProject, { ok: false, code: 'FIREBASE_PROJECT_NOT_CONFIGURED' });
});
