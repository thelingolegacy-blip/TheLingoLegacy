import assert from 'node:assert/strict';
// Exercise the real Worker module without external services or credentials.
// Import from its file URL so relative security-module imports resolve normally.
const { default: worker } = await import(new URL('../../worker.js', import.meta.url));

const originalFetch = globalThis.fetch;
globalThis.fetch = async (url) => {
  assert.equal(String(url), 'https://alerts.example.test/collect');
  return new Response('{"ok":true}', { status: 200, headers: { 'content-type': 'application/json' } });
};

const env = {
  CANONICAL_DOMAIN: 'thelingolegacy.com',
  PAID_SERVICES_ENABLED: 'true',
  BEACON_ALERTS_WEBHOOK_URL: 'https://alerts.example.test/collect',
  BEACON_ALERTS_WEBHOOK_SECRET: 'unit-test-secret',
  ASSETS: { fetch: async () => new Response('asset') },
};

async function submit({ ip, forwarded, phone = '+15551234567' } = {}) {
  const headers = { 'content-type': 'application/json' };
  if (ip) headers['cf-connecting-ip'] = ip;
  if (forwarded) headers['x-forwarded-for'] = forwarded;
  const request = new Request('https://thelingolegacy.com/api/beacon-text-alerts', {
    method: 'POST',
    headers,
    body: JSON.stringify({ phone, zone: 'delaware-crown-zone', consent: true }),
  });
  return worker.fetch(request, env);
}

try {
  // A client must not bypass the limit by rotating the spoofable X-Forwarded-For header.
  const spoofableHeaderStatuses = [];
  for (let i = 0; i < 6; i += 1) {
    const response = await submit({ ip: '198.51.100.10', forwarded: `203.0.113.${i + 1}` });
    spoofableHeaderStatuses.push(response.status);
  }
  assert.deepEqual(spoofableHeaderStatuses, [200, 200, 200, 200, 200, 429]);

  // A different Cloudflare edge IP receives an independent bucket.
  const independentIp = await submit({ ip: '198.51.100.11', phone: '+15551234567' });
  assert.equal(independentIp.status, 200);

  // Missing edge identity fails closed for the same phone even if X-Forwarded-For changes.
  const missingEdgeIdentityStatuses = [];
  for (let i = 0; i < 6; i += 1) {
    const response = await submit({ forwarded: `192.0.2.${i + 1}`, phone: '+15551234568' });
    missingEdgeIdentityStatuses.push(response.status);
  }
  assert.deepEqual(missingEdgeIdentityStatuses, [200, 200, 200, 200, 200, 429]);

  // The map is bounded. Three existing keys plus 9,997 unique keys fill 10,000 slots.
  for (let i = 0; i < 9997; i += 1) {
    const phone = `+1${String(i).padStart(10, '0')}`;
    const ip = `198.18.${Math.floor(i / 256)}.${i % 256}`;
    const response = await submit({ ip, phone });
    assert.equal(response.status, 200, `unexpected rejection while filling bounded buckets at index ${i}`);
  }
  const saturated = await submit({ ip: '192.0.2.201', phone: '+15551234569' });
  assert.equal(saturated.status, 429, 'a saturated rate-limit map must fail closed');

  console.log('WORKER_RATE_LIMIT_REGRESSION=PASS');
  console.log('SPOOFED_X_FORWARDED_FOR_BYPASS=BLOCKED');
  console.log('MISSING_EDGE_IDENTITY=FAIL_CLOSED');
  console.log('RATE_BUCKET_MEMORY_BOUND=PASS');
} finally {
  globalThis.fetch = originalFetch;
}
