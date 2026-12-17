import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../../worker.js';

async function readStatus(env = {}) {
  const response = await worker.fetch(new Request('https://thelingolegacy.com/api/v1/platform/status'), env);
  assert.equal(response.status, 200);
  return response.json();
}

test('runtime authority fails closed until a LINGOforge worker is admitted', async () => {
  const status = await readStatus();
  assert.equal(status.runtime_provider, 'cloudflare-workers');
  assert.equal(status.source_control, 'GitHub');
  assert.equal(status.execution_authority, 'LINGOforge admitted workers only');
  assert.equal(status.deployment_authority, 'BLOCKED_NOT_ADMITTED');
  assert.equal(status.deployment_authority_status, 'NOT_VERIFIED');
  assert.equal(status.provider_roles.cloudflare, 'ACTIVE_RUNTIME_PROVIDER');
  assert.equal(status.provider_roles.vercel, 'EXISTING_RESOURCE_NOT_VERIFIED');
  assert.equal(Object.hasOwn(status, 'retired_providers'), false);
});

test('integration reporting distinguishes bound configuration from health', async () => {
  const status = await readStatus({
    SAAAE_DB: {},
    ASSETS: { fetch: async () => new Response('asset') },
    FIREBASE_PROJECT_ID: 'project-id-is-not-an-authenticated-integration',
    CANONICAL_DOMAIN: 'thelingolegacy.com',
  });
  assert.deepEqual(status.integrations.d1, {
    status: 'BOUND_NOT_HEALTH_CHECKED',
    binding: 'SAAAE_DB',
  });
  assert.deepEqual(status.integrations.r2, {
    status: 'NOT_BOUND',
    binding: null,
  });
  assert.equal(status.integrations.firebase.status, 'NOT_VERIFIED');
  assert.equal(status.integrations.stripe.status, 'DISABLED');
  assert.equal(status.assets.status, 'BOUND');
  assert.equal(status.observability.status, 'NOT_VERIFIED');
});

test('runtime manifest does not infer integrations from product names or project variables', async () => {
  const status = await readStatus({
    FIREBASE_PROJECT_ID: 'configured-project',
    REALTIME_ENABLED: 'true',
  });
  assert.equal(status.integrations.firebase.status, 'NOT_VERIFIED');
  assert.equal(status.integrations.d1.status, 'NOT_BOUND');
  assert.equal(status.integrations.kv.status, 'NOT_BOUND');
  assert.equal(status.integrations.r2.status, 'NOT_BOUND');
  assert.equal(status.observability.status, 'NOT_VERIFIED');
});
