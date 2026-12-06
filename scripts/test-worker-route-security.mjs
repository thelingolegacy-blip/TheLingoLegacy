import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import worker from '../worker.js';
import { isRestrictedPublicPath } from '../cloudflare/security/restricted-public-paths.mjs';

test('exact restricted registers and identity implementation paths are blocked', () => {
  for (const path of [
    '/integration-configurations/',
    '/integration-ids-register',
    '/integration-links-register/',
    '/dashboard-integration-links/',
    '/exact-dashboard-links/',
    '/auth0-details/',
    '/auth0-implementation/',
    '/admin-command-center/',
    '/economy-command-center/',
  ]) assert.equal(isRestrictedPublicPath(path), true, path);
});

test('restricted register and identity paths also block nested files and assets', () => {
  for (const path of [
    '/integration-configurations/index.html',
    '/integration-ids-register/register.json',
    '/integration-links-register/export.csv',
    '/dashboard-integration-links/index.html',
    '/exact-dashboard-links/private.json',
    '/auth0-details/index.html',
    '/auth0-implementation/config.js',
    '/admin-command-center/assets/app.js',
    '/economy-command-center/index.html',
  ]) assert.equal(isRestrictedPublicPath(path), true, path);
});

test('restricted operational prefixes match only complete path segments', () => {
  for (const path of ['/ops/', '/ops/secrets.json', '/config/ops/', '/docs/ops/runbook.md', '/docs/superpowers/spec.md', '/src/security/saaae/policy.mjs', '/vsm/dashboard/', '/vsm/ai/bots.json', '/lingoassister/repair-engine.mjs', '/studio-sites/execution-center/', '/studio-sites/config/game-registry.json', '/bots/g02-evidence-triage.md', '/tools/production-center/', '/migrations/0001_saaae_staging.sql', '/schemas/loyalty/', '/observability/grafana/', '/ci/evidence/', '/test/firebase_configuration_test.dart', '/infrastructure/terraform/', '/ansible/playbooks/', '/docker/README.md', '/kubernetes/README.md', '/recovery/audit-reconciliation-2026-10-19.md']) {
    assert.equal(isRestrictedPublicPath(path), true, path);
  }
  for (const path of ['/operations/', '/ops-public/', '/docs/operations/', '/docs/superpowers-public/', '/src-public/', '/vsm-public/', '/studio-sites-public/']) {
    assert.equal(isRestrictedPublicPath(path), false, path);
  }
});

test('matching is case-insensitive and trailing-slash independent', () => {
  assert.equal(isRestrictedPublicPath('/INTEGRATION-CONFIGURATIONS'), true);
  assert.equal(isRestrictedPublicPath('/Auth0-Implementation///'), true);
  assert.equal(isRestrictedPublicPath('/OPS/child'), true);
});

test('malformed, separator-encoded, traversal, and double-encoded paths fail closed', () => {
  for (const path of [
    '/integration-configurations/%ZZ',
    '/%2fops/',
    '/%5cops/',
    '/public/%2e%2e/ops/',
    '/public/%252fops/',
    '/public/%255cops/',
  ]) assert.equal(isRestrictedPublicPath(path), true, path);
});

test('customer-facing product and readiness paths remain public', () => {
  for (const path of [
    '/',
    '/integrations-readiness/',
    '/shopify-readiness/',
    '/exa-readiness/',
    '/integration-management/',
    '/thats-my-lingo/',
    '/kottons-code/',
    '/assets/lingo-design-tokens.css',
  ]) assert.equal(isRestrictedPublicPath(path), false, path);
});

test('beacon endpoint rejects disabled delivery before parsing phone data', async () => {
  const response = await worker.fetch(new Request('https://thelingolegacy.com/api/beacon-text-alerts', {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: 'not-json',
  }), { CANONICAL_DOMAIN: 'thelingolegacy.com' });
  assert.equal(response.status, 410);
  const result = await response.json();
  assert.equal(result.code, 'ALERTS_DISABLED');
  assert.match(result.error, /No phone number was accepted, stored, or transmitted/);
});

test('beacon endpoint rejects paid flag without a complete delivery provider', async () => {
  const response = await worker.fetch(new Request('https://thelingolegacy.com/api/beacon-text-alerts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone: '+12155550123', zone: 'nyc-crown-zone', consent: true }),
  }), { CANONICAL_DOMAIN: 'thelingolegacy.com', PAID_SERVICES_ENABLED: 'true' });
  assert.equal(response.status, 410);
});

test('beacon endpoint rejects non-JSON content types before parsing', async () => {
  const response = await worker.fetch(new Request('https://thelingolegacy.com/api/beacon-text-alerts', {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: '{"phone":"+12155550123","zone":"nyc-crown-zone","consent":true}',
  }), {
    CANONICAL_DOMAIN: 'thelingolegacy.com',
    PAID_SERVICES_ENABLED: 'true',
    BEACON_ALERTS_WEBHOOK_URL: 'https://alerts.example.test/collect',
    BEACON_ALERTS_WEBHOOK_SECRET: 'unit-test-secret',
  });
  assert.equal(response.status, 410);
  assert.equal((await response.json()).code, 'ALERTS_DISABLED');
});

test('beacon endpoint rejects oversized streamed JSON bodies', async () => {
  const response = await worker.fetch(new Request('https://thelingolegacy.com/api/beacon-text-alerts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone: '+12155550123', zone: 'nyc-crown-zone', consent: true, padding: 'x'.repeat(3000) }),
  }), {
    CANONICAL_DOMAIN: 'thelingolegacy.com',
    PAID_SERVICES_ENABLED: 'true',
    BEACON_ALERTS_WEBHOOK_URL: 'https://alerts.example.test/collect',
    BEACON_ALERTS_WEBHOOK_SECRET: 'unit-test-secret',
  });
  assert.equal(response.status, 410);
  assert.equal((await response.json()).code, 'ALERTS_DISABLED');
});

test('beacon endpoint rejects malformed and non-object JSON', async () => {
  for (const body of ['{invalid', '[]', 'null']) {
    const response = await worker.fetch(new Request('https://thelingolegacy.com/api/beacon-text-alerts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    }), {
    CANONICAL_DOMAIN: 'thelingolegacy.com',
    PAID_SERVICES_ENABLED: 'true',
    BEACON_ALERTS_WEBHOOK_URL: 'https://alerts.example.test/collect',
    BEACON_ALERTS_WEBHOOK_SECRET: 'unit-test-secret',
  });
    assert.equal(response.status, 410, body);
    assert.equal((await response.json()).code, 'ALERTS_DISABLED');
  }
});

test('beacon endpoint remains disabled even with complete provider credentials', async () => {
  const env = {
    CANONICAL_DOMAIN: 'thelingolegacy.com',
    PAID_SERVICES_ENABLED: 'true',
    BEACON_ALERTS_WEBHOOK_URL: 'https://alerts.example.test/collect',
    BEACON_ALERTS_WEBHOOK_SECRET: 'unit-test-secret',
  };
  const originalFetch = globalThis.fetch;
  let outboundCalls = 0;
  globalThis.fetch = async () => {
    outboundCalls += 1;
    throw new Error('disabled beacon endpoint must not contact a provider');
  };
  try {
    for (let i = 1; i <= 6; i++) {
      const response = await worker.fetch(new Request('https://thelingolegacy.com/api/beacon-text-alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'cf-connecting-ip': '198.51.100.77' },
        body: JSON.stringify({ phone: '+1215555' + String(i).padStart(4, '0'), zone: 'nyc-crown-zone', consent: true }),
      }), env);
      assert.equal(response.status, 410);
      assert.equal((await response.json()).code, 'ALERTS_DISABLED');
    }
    assert.equal(outboundCalls, 0, 'disabled beacon must never call an external provider');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Worker denies restricted requests before static asset lookup', async () => {
  const requestedAssets = [];
  const env = {
    CANONICAL_DOMAIN: 'thelingolegacy.com',
    ASSETS: {
      fetch: async (request) => {
        requestedAssets.push(new URL(request.url).pathname);
        return new Response('asset response', { status: 200 });
      },
    },
  };
  const response = await worker.fetch(new Request('https://thelingolegacy.com/integration-configurations/'), env);
  assert.equal(response.status, 404);
  assert.equal(await response.text(), JSON.stringify({ ok: false, error: 'Not found.' }));
  assert.deepEqual(requestedAssets, []);
});

test('Worker rejects ambiguous encoded paths before static asset lookup', async () => {
  const requestedAssets = [];
  const env = {
    CANONICAL_DOMAIN: 'thelingolegacy.com',
    ASSETS: {
      fetch: async (request) => {
        requestedAssets.push(new URL(request.url).pathname);
        return new Response('asset response', { status: 200 });
      },
    },
  };
  const response = await worker.fetch(new Request('https://thelingolegacy.com/public/%252fops/'), env);
  assert.equal(response.status, 404);
  assert.deepEqual(requestedAssets, []);
});

test('Worker preserves customer-facing readiness requests', async () => {
  const requestedAssets = [];
  const env = {
    CANONICAL_DOMAIN: 'thelingolegacy.com',
    ASSETS: {
      fetch: async (request) => {
        requestedAssets.push(new URL(request.url).pathname);
        return new Response('public readiness page', { status: 200, headers: { 'content-type': 'text/plain' } });
      },
    },
  };
  const response = await worker.fetch(new Request('https://thelingolegacy.com/integrations-readiness/'), env);
  assert.equal(response.status, 200);
  assert.equal(await response.text(), 'public readiness page');
  assert.deepEqual(requestedAssets, ['/integrations-readiness/']);
});


test('internal source and control-plane directories are excluded from public assets and intercepted by the Worker', () => {
  const assetsIgnore = fs.readFileSync(new URL('../.assetsignore', import.meta.url), 'utf8');
  const wrangler = JSON.parse(fs.readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8'));
  for (const directory of ["src","vsm","lingoassister","studio-sites","bots","tools","migrations","schemas","observability","ci","test","infrastructure","ansible","docker","kubernetes","recovery"]) {
    assert.match(assetsIgnore, new RegExp('^' + directory.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '/$', 'm'), directory);
    assert.ok(wrangler.assets.run_worker_first.includes('/' + directory + '*'), directory + ' must execute the Worker guard first');
    assert.equal(isRestrictedPublicPath('/' + directory + '/'), true, directory);
  }
});
