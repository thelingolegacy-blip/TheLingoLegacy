import test from 'node:test';
import assert from 'node:assert/strict';
import { createTvCommunityHubHandler } from './handler.mjs';

const goodToken = 'header.payload.signature';
const goodUid = 'firebase-user-1';
const allowOrigins = ['https://thelingolegacy.com'];

function fixture(overrides = {}) {
  const calls = [];
  const dependencies = {
    firebaseProjectId: 'lingo-legacy-staging',
    verifyIdentity: async (token, projectId) => {
      calls.push(['verifyIdentity', token, projectId]);
      return token === goodToken ? { ok: true, uid: goodUid, claims: { role: 'authenticated' } } : { ok: false };
    },
    isAccountActive: async (uid) => uid === goodUid,
    authorize: async ({ uid, permission }) => {
      calls.push(['authorize', uid, permission]);
      return uid === goodUid;
    },
    isMutationAuthorized: async () => false,
    rateLimit: async () => true,
    repository: {
      getNextSegment: async ({ channelId, uid }) => ({ id: 'seg-1', title: 'Test', channel_id: channelId, viewer: uid }),
      getCommunityFeed: async () => ({ submissions: [], generated_at: '2026-12-12T00:00:00.000Z' }),
      createVoteTransactional: async (args) => ({ ok: true, vote_id: 'vote-1', received: args }),
    },
    issueRealtimeTicket: async () => ({
      ticket: 'opaque-short-lived-ticket-123456',
      expires_at: new Date(Date.now() + 60_000).toISOString(),
    }),
    allowedOrigins: allowOrigins,
    requestId: () => 'test-request-id',
    ...overrides,
  };
  return { handler: createTvCommunityHubHandler(dependencies), calls };
}

function req(path, { method = 'GET', token = goodToken, headers = {}, body } = {}) {
  const allHeaders = new Headers(headers);
  if (token) allHeaders.set('authorization', `Bearer ${token}`);
  if (body !== undefined) allHeaders.set('content-type', 'application/json');
  return new Request(`https://api.staging.example.test${path}`, {
    method,
    headers: allHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

test('answers mutation-route CORS preflight without requiring identity or release authorization', async () => {
  const { handler } = fixture();
  const response = await handler.fetch(req('/api/hub/votes', {
    method: 'OPTIONS',
    token: null,
    headers: {
      origin: allowOrigins[0],
      'access-control-request-method': 'POST',
      'access-control-request-headers': 'authorization,content-type,idempotency-key',
    },
  }));
  assert.equal(response.status, 204);
  assert.match(response.headers.get('access-control-allow-headers'), /Idempotency-Key/i);
});

test('blocks GET aliases to mutation routes while G05 is locked', async () => {
  const { handler } = fixture();
  const response = await handler.fetch(req('/api%2Fhub%2Fvotes'));
  assert.equal(response.status, 423);
  assert.equal((await response.json()).code, 'RELEASE_LOCKED');
});

test('blocks every mutation before auth or body parsing while G05 is locked', async () => {
  const { handler, calls } = fixture();
  const response = await handler.fetch(req('/api/hub/votes', {
    method: 'POST',
    body: { submission_id: 'sub-1', vote: 'UP' },
    headers: { 'idempotency-key': 'a'.repeat(32) },
  }));
  assert.equal(response.status, 423);
  assert.deepEqual(calls, []);
});

test('requires verified Firebase identity for TV reads', async () => {
  const { handler, calls } = fixture();
  const response = await handler.fetch(req('/api/tv/next-segment?channel_id=featured', { token: 'bad-token' }));
  assert.equal(response.status, 401);
  assert.equal(calls[0][0], 'verifyIdentity');
});

test('requires the signed Firebase Supabase role claim before data access', async () => {
  const { handler } = fixture({
    verifyIdentity: async () => ({ ok: true, uid: goodUid, claims: { role: null } }),
  });
  const response = await handler.fetch(req('/api/hub/feed'));
  assert.equal(response.status, 403);
  assert.equal((await response.json()).code, 'SUPABASE_ROLE_CLAIM_REQUIRED');
});

test('requires active account state before authorization', async () => {
  const { handler } = fixture({ isAccountActive: async () => false });
  const response = await handler.fetch(req('/api/hub/feed'));
  assert.equal(response.status, 403);
  assert.equal((await response.json()).code, 'ACCOUNT_UNAVAILABLE');
});


test('returns 429 when the shared rate limiter denies a user action', async () => {
  const { handler } = fixture({
    rateLimit: async () => false,
  });
  const response = await handler.fetch(req('/api/hub/feed'));
  assert.equal(response.status, 429);
  assert.equal((await response.json()).code, 'RATE_LIMITED');
});

test('requires SAAAE authorization for the requested capability', async () => {
  const { handler } = fixture({ authorize: async () => false });
  const response = await handler.fetch(req('/api/hub/feed'));
  assert.equal(response.status, 403);
  assert.equal((await response.json()).code, 'FORBIDDEN');
});

test('returns TV data only through the repository read adapter', async () => {
  const { handler, calls } = fixture();
  const response = await handler.fetch(req('/api/tv/next-segment?channel_id=featured'));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).segment.channel_id, 'featured');
  assert.ok(calls.some((call) => call[0] === 'authorize' && call[2] === 'tv:watch'));
});

test('returns community feed through the repository read adapter', async () => {
  const { handler } = fixture();
  const response = await handler.fetch(req('/api/hub/feed'));
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).submissions, []);
});

test('refuses to run when required adapters are missing', async () => {
  const { handler } = fixture({ repository: undefined });
  const response = await handler.fetch(req('/api/hub/feed'));
  assert.equal(response.status, 503);
  assert.equal((await response.json()).code, 'SERVICE_NOT_CONFIGURED');
});

test('rejects an unapproved browser origin', async () => {
  const { handler } = fixture();
  const response = await handler.fetch(req('/api/hub/feed', {
    headers: { origin: 'https://attacker.example' },
  }));
  assert.equal(response.status, 403);
  assert.equal((await response.json()).code, 'ORIGIN_DENIED');
});

test('requires valid idempotency key and a transactional repository for votes', async () => {
  const { handler } = fixture({ isMutationAuthorized: async () => true });
  const response = await handler.fetch(req('/api/hub/votes', {
    method: 'POST',
    headers: { 'idempotency-key': 'bad' },
    body: { submission_id: 'sub-1', vote: 'UP' },
  }));
  assert.equal(response.status, 400);
  assert.equal((await response.json()).code, 'INVALID_IDEMPOTENCY_KEY');
});

test('sends verified UID and idempotency key to the transactional vote adapter', async () => {
  let received;
  const { handler } = fixture({
    isMutationAuthorized: async () => true,
    repository: {
      getNextSegment: async () => null,
      getCommunityFeed: async () => ({ submissions: [] }),
      createVoteTransactional: async (args) => { received = args; return { ok: true }; },
    },
  });
  const key = '0123456789abcdef0123456789abcdef';
  const response = await handler.fetch(req('/api/hub/votes', {
    method: 'POST',
    headers: { 'idempotency-key': key },
    body: { submission_id: 'sub-1', vote: 'UP', uid: 'attacker-user', vote_count: 999 },
  }));
  assert.equal(response.status, 201);
  assert.equal(received.uid, goodUid);
  assert.equal(received.idempotencyKey, key);
  assert.equal(received.accessToken, goodToken);
  assert.equal('vote_count' in received, false);
});

test('creates a short-lived realtime ticket only after G05 authorization', async () => {
  let issued;
  const { handler } = fixture({
    isMutationAuthorized: async () => true,
    issueRealtimeTicket: async (args) => {
      issued = args;
      return { ticket: 'opaque-short-lived-ticket-123456', expires_at: new Date(Date.now() + 60_000).toISOString() };
    },
  });
  const response = await handler.fetch(req('/api/realtime/ticket', {
    method: 'POST',
    body: {},
  }));
  assert.equal(response.status, 200);
  assert.equal(issued.uid, goodUid);
  assert.equal(issued.environment, 'staging');
  assert.equal(issued.audience, 'lingo-bus');
  assert.equal(issued.origin, 'native-app');
  assert.deepEqual(issued.scopes, ['tv.rotation.updated', 'hub.feed.updated']);
  assert.equal(issued.ttlSeconds, 60);
});


test('binds browser realtime tickets to the exact approved Origin', async () => {
  let issued;
  const { handler } = fixture({
    isMutationAuthorized: async () => true,
    issueRealtimeTicket: async (args) => {
      issued = args;
      return {
        ticket: 'opaque-short-lived-ticket-123456',
        expires_at: new Date(Date.now() + 60_000).toISOString(),
      };
    },
  });
  const response = await handler.fetch(req('/api/realtime/ticket', {
    method: 'POST',
    headers: { origin: allowOrigins[0] },
    body: {},
  }));
  assert.equal(response.status, 200);
  assert.equal(issued.origin, allowOrigins[0]);
});

test('fails closed when rate-limit service is unavailable', async () => {
  const { handler } = fixture({
    isMutationAuthorized: async () => true,
    rateLimit: async () => { throw new Error('unavailable'); },
  });
  const response = await handler.fetch(req('/api/realtime/ticket', {
    method: 'POST',
    body: {},
  }));
  assert.equal(response.status, 503);
  assert.equal((await response.json()).code, 'RATE_LIMIT_UNAVAILABLE');
});

test('does not accept query-string identity tokens', async () => {
  const { handler } = fixture();
  const response = await handler.fetch(new Request(
    'https://api.staging.example.test/api/hub/feed?access_token=secret',
  ));
  assert.equal(response.status, 401);
});

test('rejects malformed and oversized vote bodies', async () => {
  const { handler } = fixture({ isMutationAuthorized: async () => true });
  const badJson = new Request('https://api.staging.example.test/api/hub/votes', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${goodToken}`,
      'content-type': 'application/json',
      'idempotency-key': 'a'.repeat(32),
    },
    body: '{',
  });
  const malformed = await handler.fetch(badJson);
  assert.equal(malformed.status, 400);
  assert.equal((await malformed.json()).code, 'INVALID_JSON');

  const huge = new Request('https://api.staging.example.test/api/hub/votes', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${goodToken}`,
      'content-type': 'application/json',
      'idempotency-key': 'b'.repeat(32),
    },
    body: JSON.stringify({ submission_id: 's', vote: 'UP', padding: 'x'.repeat(9000) }),
  });
  const oversized = await handler.fetch(huge);
  assert.equal(oversized.status, 413);
  assert.equal((await oversized.json()).code, 'BODY_TOO_LARGE');
});


test('serves read routes when unrelated mutation adapters are not configured', async () => {
  const { handler } = fixture({
    issueRealtimeTicket: undefined,
    repository: {
      getNextSegment: async () => ({ id: 's', title: 'TV', channel_id: 'featured' }),
      getCommunityFeed: async () => ({ submissions: [] }),
    },
  });
  const response = await handler.fetch(req('/api/hub/feed'));
  assert.equal(response.status, 200);
});

test('rejects invalid channel identifiers before repository access', async () => {
  let reads = 0;
  const { handler } = fixture({
    repository: {
      getNextSegment: async () => { reads += 1; return null; },
      getCommunityFeed: async () => ({ submissions: [] }),
      createVoteTransactional: async () => ({ ok: true }),
    },
  });
  const response = await handler.fetch(req('/api/tv/next-segment?channel_id=../../private'));
  assert.equal(response.status, 400);
  assert.equal((await response.json()).code, 'INVALID_CHANNEL_ID');
  assert.equal(reads, 0);
});


test('requires an empty JSON body for realtime ticket issuance', async () => {
  const { handler } = fixture({ isMutationAuthorized: async () => true });
  const response = await handler.fetch(req('/api/realtime/ticket', {
    method: 'POST',
    body: { requested_scopes: ['admin:rotate'] },
  }));
  assert.equal(response.status, 400);
  assert.equal((await response.json()).code, 'INVALID_TICKET_REQUEST');
});

test('rejects realtime tickets outside the approved 60-second lifetime', async () => {
  const { handler } = fixture({
    isMutationAuthorized: async () => true,
    issueRealtimeTicket: async () => ({
      ticket: 'opaque-short-lived-ticket-123456',
      expires_at: new Date(Date.now() + 10 * 60_000).toISOString(),
    }),
  });
  const response = await handler.fetch(req('/api/realtime/ticket', {
    method: 'POST',
    body: {},
  }));
  assert.equal(response.status, 503);
  assert.equal((await response.json()).code, 'TICKET_UNAVAILABLE');
});

test('requires G05 authorization for realtime ticket issuance', async () => {
  const { handler } = fixture({ isMutationAuthorized: async () => false });
  const response = await handler.fetch(req('/api/realtime/ticket', {
    method: 'POST',
    body: {},
  }));
  assert.equal(response.status, 423);
});
