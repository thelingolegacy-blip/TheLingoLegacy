import assert from 'node:assert/strict';
import { default as worker } from '../../worker.js';

const baseEnv = {
  CANONICAL_DOMAIN: 'thelingolegacy.com',
  ASSETS: { fetch: async () => new Response('asset') },
};

async function request(path, { method = 'GET', headers = {}, body, env = baseEnv } = {}) {
  return worker.fetch(new Request(`https://thelingolegacy.com${path}`, {
    method,
    headers,
    body,
  }), env);
}

for (const method of ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE']) {
  const response = await request('/api/beacon-text-alerts', { method });
  assert.equal(response.status, 423, `${method} to a mutation route must remain locked`);
  if (method !== 'HEAD') {
    const body = await response.json();
    assert.equal(body.code, 'RELEASE_LOCKED');
  }
}

for (const path of [
  '/%64rop',
  '/drop%2fprivate',
  '/drop%252fprivate',
  '/full-entity-simulcast%2factivate',
]) {
  const response = await request(path);
  assert.equal(response.status, 403, `${path} must not bypass the protected path guard`);
}

for (const path of [
  '/api/payments/status',
  '/api/payments/checkout',
  '/api/simulcast',
  '/api/simulcast/activate',
]) {
  const response = await request(path, { method: 'GET' });
  assert.equal(response.status, 423, `${path} must stay locked regardless of method`);
}

for (const path of ['/drop', '/drop/private', '/full-entity-simulcast', '/full-entity-simulcast/activate']) {
  const response = await request(path);
  assert.equal(response.status, 403, `${path} must be forbidden during PROTECTED HOLD`);
}

const directHubMutationGet = await request('/api/hub/votes', { method: 'GET' });
assert.equal(directHubMutationGet.status, 423, 'GET to the Hub vote route must remain a mutation');

for (const path of [
  '/api/beacon-text-alerts',
  '/api/create-checkout-session',
  '/api/hub/votes',
  '/api/hub/submissions',
  '/api/hub/moderation',
  '/api/realtime/ticket',
  '/api/media/upload',
  '/api/media/ingest',
  '/api/v1/commerce/orders',
  '/api/payments/status',
  '/api/simulcast/activate',
]) {
  const response = await request(path, { method: 'GET' });
  assert.equal(response.status, 423, `GET ${path} must be locked as a mutation route`);
}

const encodedMutationAlias = await request('/api%2Fhub%2Fvotes');
assert.equal(encodedMutationAlias.status, 423, 'encoded mutation path aliases must fail closed');

const genericPost = await request('/api/not-yet-implemented', { method: 'POST' });
assert.equal(genericPost.status, 423, 'all non-safe methods must fail closed while gates are closed');

const headerOverride = await request('/api/v1/platform/status', {
  headers: { 'x-http-method-override': 'POST' },
});
assert.equal(headerOverride.status, 423, 'method override headers must be treated as mutations');

const alternateHeaderOverride = await request('/api/v1/platform/status', {
  headers: { 'x-http-method': 'POST' },
});
assert.equal(alternateHeaderOverride.status, 423, 'alternate method override headers must be treated as mutations');

const queryOverride = await request('/api/v1/platform/status?_method=POST');
assert.equal(queryOverride.status, 423, 'query method overrides must be treated as mutations');

const safeRead = await request('/api/v1/platform/status');
assert.equal(safeRead.status, 200, 'read-only status endpoints remain readable');

const health = await request('/healthz');
assert.equal(health.status, 200, 'health checks remain available');

const preflight = await request('/api/hub/votes', {
  method: 'OPTIONS',
  headers: {
    Origin: 'https://thelingolegacy.com',
    'Access-Control-Request-Method': 'POST',
    'Access-Control-Request-Headers': 'authorization,content-type,idempotency-key',
  },
});
assert.equal(preflight.status, 204, 'CORS preflight to a mutation path remains available');
assert.match(
  preflight.headers.get('access-control-allow-headers') || '',
  /Idempotency-Key/i,
  'the web client vote idempotency header must be allowed by CORS',
);

const acceptedEnv = {
  ...baseEnv,
  PROTECTED_HOLD: 'false',
  HUMAN_AUTHORIZE: 'true',
  G02_ACCEPTED: 'true',
  G03_ACCEPTED: 'true',
  G04_ACCEPTED: 'true',
  G05_RELEASE_ACCEPTED: 'true',
};
const explicitlyAuthorizedMutation = await request('/api/beacon-text-alerts', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ phone: '+15551234567', zone: 'delaware-crown-zone', consent: true }),
  env: acceptedEnv,
});
assert.equal(explicitlyAuthorizedMutation.status, 202, 'mutation requires every explicit release signal');

for (const [flag, value] of [
  ['PROTECTED_HOLD', 'true'],
  ['HUMAN_AUTHORIZE', 'false'],
  ['G02_ACCEPTED', 'false'],
  ['G03_ACCEPTED', 'false'],
  ['G04_ACCEPTED', 'false'],
  ['G05_RELEASE_ACCEPTED', 'false'],
]) {
  const incompleteEnv = { ...acceptedEnv, [flag]: value };
  const blocked = await request('/api/beacon-text-alerts', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone: '+15551234567', zone: 'delaware-crown-zone', consent: true }),
    env: incompleteEnv,
  });
  assert.equal(blocked.status, 423, `mutation must remain locked when ${flag} is not accepted`);
}


const validBeaconBody = JSON.stringify({
  phone: '+15551234567',
  zone: 'delaware-crown-zone',
  consent: true,
});
const validContentLength = await request('/api/beacon-text-alerts', {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    'content-length': String(new TextEncoder().encode(validBeaconBody).length),
    'cf-connecting-ip': '198.51.100.10',
  },
  body: validBeaconBody,
  env: acceptedEnv,
});
assert.equal(validContentLength.status, 202, 'a valid numeric Content-Length must be accepted');

const invalidContentLength = await request('/api/beacon-text-alerts', {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    'content-length': 'not-a-number',
    'cf-connecting-ip': '198.51.100.11',
  },
  body: validBeaconBody,
  env: acceptedEnv,
});
assert.equal(invalidContentLength.status, 400, 'a malformed Content-Length must be rejected');

console.log('CONTENT_LENGTH_VALIDATION=PASS');
console.log('G05_GLOBAL_MUTATION_LOCK=PASS');
console.log('GET_MUTATION_ALIAS_BLOCK=PASS');
console.log('METHOD_OVERRIDE_BLOCK=PASS');
console.log('PAYMENTS_SIMULCAST_LOCK=PASS');
console.log('PROTECTED_HOLD_PATHS_403=PASS');
