import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import worker, { SAAAEControlSession } from '../../cloudflare/workers/lingo-saaae-staging.js';

const worker = await readFile(new URL('../../cloudflare/workers/lingo-saaae-staging.js', import.meta.url), 'utf8');
const migration = await readFile(new URL('../../migrations/0001_saaae_staging.sql', import.meta.url), 'utf8');
const accessPolicy = JSON.parse(await readFile(new URL('../../cloudflare/access/lingo-saaae-staging.policy.json', import.meta.url), 'utf8'));

test('staging Worker pins Cloudflare Access issuer, audience, and operator allowlist', () => {
  assert.match(worker, /header\.alg !== "RS256"/);
  assert.match(worker, /claims\.iss !== ISSUER/);
  assert.match(worker, /aud\.includes\(ACCESS_AUD\)/);
  assert.match(worker, /claims\.exp <= now/);
  assert.match(worker, /claims\.nbf > now \+ 30/);
  assert.match(worker, /claims\.iat > now \+ 60/);
  assert.match(worker, /claims\.sub !== "string"/);
  assert.match(worker, /crypto\.subtle\.verify\("RSASSA-PKCS1-v1_5"/);
  assert.match(worker, /ALLOWED_EMAILS\.has\(email\)/);
  assert.match(worker, /morning-pine-9393\.cloudflareaccess\.com/);
  assert.match(worker, /4cdb3a829a4699f1fb9ca94258dc456a838b63bd036ff906c94982358fe1310a/);
  assert.match(worker, /thelingolegacy@gmail\.com/);
  assert.match(worker, /therealzavione@thelingolegacy\.com/);
  assert.match(worker, /RSASSA-PKCS1-v1_5/);
});

test('staging inference uses the approved Workers AI model with hard request limits', () => {
  assert.deepEqual(accessPolicy.policy.require, [{ auth_method: { auth_method: 'mfa' } }]);
  assert.deepEqual(accessPolicy.policy.exclude, []);
  assert.deepEqual(accessPolicy.policy.include.map(x => x.email.email).sort(), [
    'thelingolegacy@gmail.com',
    'therealzavione@thelingolegacy.com'
  ].sort());
  assert.equal(accessPolicy.policy.decision, 'allow');
  assert.match(worker, /@cf\/openai\/gpt-oss-20b/);
  assert.match(worker, /DAILY_REQUEST_LIMIT = 20/);
  assert.match(worker, /max_tokens: 384/);
  assert.match(worker, /MAX_MESSAGE_CHARS = 1200/);
  assert.match(worker, /INFERENCE_UNAVAILABLE_OR_FREE_QUOTA_EXHAUSTED/);
});

test('staging Worker requires SAAAE grants and fails closed when stores are unavailable', () => {
  assert.match(worker, /environment = 'staging'/);
  assert.match(worker, /status = 'active'/);
  assert.match(worker, /not_before <= \?/);
  assert.match(worker, /expires_at > \?/);
  assert.match(worker, /IDENTITY_STORE_UNAVAILABLE/);
  assert.match(worker, /POLICY_STORE_UNAVAILABLE/);
  assert.match(worker, /AUDIT_STORE_UNAVAILABLE/);
  assert.match(worker, /command-center:read/);
  assert.match(worker, /asklingo:query/);
  assert.match(worker, /SAAAE_PERMISSION_DENIED/);
  assert.match(worker, /POLICY_STORE_UNAVAILABLE/);
  assert.match(worker, /AUDIT_OR_SESSION_STORE_UNAVAILABLE/);
});

test('staging Worker does not persist prompt bodies or expose arbitrary execution', () => {
  assert.match(worker, /actionDigest/);
  assert.match(worker, /promptPersistence: false/);
  assert.match(worker, /commandExecution: false/);
  assert.doesNotMatch(worker, /child_process|new Function|eval\(/);
  assert.doesNotMatch(worker, /CREATE TABLE IF NOT EXISTS conversations/i);
});

test('staging migration constrains grants to staging and audit events to append-only', () => {
  assert.match(migration, /CHECK \(environment = 'staging'\)/);
  assert.match(migration, /audit_events_no_update/);
  assert.match(migration, /audit_events_no_delete/);
  assert.match(migration, /approver_principal_id <> requester_principal_id/);
});

test('Durable Object stores session metadata only and rejects malformed touch requests', async () => {
  const statements = [];
  const ctx = { storage: { sql: { exec: (sql, ...params) => { statements.push({ sql, params }); } } } };
  const session = new SAAAEControlSession(ctx);
  assert.match(statements[0].sql, /CREATE TABLE IF NOT EXISTS session_activity/);
  assert.doesNotMatch(statements[0].sql, /message_body|prompt_text|transcript/i);

  const health = await session.fetch(new Request('https://session.internal/health'));
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { ok: true, storage: 'sqlite' });

  const valid = await session.fetch(new Request('https://session.internal/touch', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sessionId: '12345678-1234-1234-1234-123456789012', principalId: 'operator-1', now: 1796008909 })
  }));
  assert.equal(valid.status, 200);
  assert.match(statements[1].sql, /INSERT INTO session_activity/);
  assert.doesNotMatch(statements[1].sql, /message_body|prompt_text|transcript/i);

  const invalid = await session.fetch(new Request('https://session.internal/touch', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sessionId: 'x', principalId: '', now: 'invalid' })
  }));
  assert.equal(invalid.status, 400);
});


test('failed Access authentication is audited without retaining the supplied token', async () => {
  const auditWrites = [];
  const db = {
    prepare(sql) {
      return {
        bind(...params) {
          return {
            run: async () => { auditWrites.push({ sql, params }); return { success: true }; }
          };
        }
      };
    }
  };
  const suppliedToken = 'not-a-jwt-secret';
  const response = await worker.fetch(new Request('https://saaae-staging.thelingolegacy.com/api/v1/ask-lingo/query', {
    method: 'POST',
    headers: { 'cf-access-jwt-assertion': suppliedToken, 'content-type': 'application/json' },
    body: JSON.stringify({ message: 'test', mode: 'ASK' })
  }), { SAAAE_DB: db });
  assert.equal(response.status, 401);
  const result = await response.json();
  assert.equal(result.code, 'AUTHENTICATION_REQUIRED');
  assert.match(result.request_id, /^[0-9a-f-]{36}$/i);
  assert.equal(auditWrites.length, 1);
  assert.match(auditWrites[0].sql, /INSERT INTO audit_events/);
  assert.ok(auditWrites[0].params.includes('SAAAE_AUTHENTICATION_FAILED'));
  assert.ok(auditWrites[0].params.includes('deny'));
  const serializedAudit = JSON.stringify(auditWrites[0]);
  assert.ok(!serializedAudit.includes(suppliedToken));
  const metadata = JSON.parse(auditWrites[0].params.at(-1));
  assert.equal(metadata.reason, 'AUTHENTICATION_REQUIRED');
});

test('failed Access authentication fails closed when the audit store is unavailable', async () => {
  const db = { prepare() { return { bind() { return { run: async () => { throw new Error('store unavailable'); } }; } }; } };
  const response = await worker.fetch(new Request('https://saaae-staging.thelingolegacy.com/api/v1/ask-lingo/query', {
    method: 'POST',
    headers: { 'cf-access-jwt-assertion': 'malformed', 'content-type': 'application/json' },
    body: JSON.stringify({ message: 'test', mode: 'ASK' })
  }), { SAAAE_DB: db });
  assert.equal(response.status, 503);
  assert.equal((await response.json()).code, 'AUDIT_STORE_UNAVAILABLE');
});
