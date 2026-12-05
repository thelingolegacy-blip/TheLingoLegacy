import assert from 'node:assert/strict';
// Verify the public beacon endpoint remains disabled even if stale provider credentials
// are present in an environment. The request body must never reach a delivery provider.
const { default: worker } = await import(new URL('../../worker.js', import.meta.url));

const originalFetch = globalThis.fetch;
let providerCalls = 0;
globalThis.fetch = async () => {
  providerCalls += 1;
  throw new Error('Beacon provider must never be called while alerts are disabled');
};

const env = {
  CANONICAL_DOMAIN: 'thelingolegacy.com',
  PAID_SERVICES_ENABLED: 'true',
  BEACON_ALERTS_WEBHOOK_URL: 'https://alerts.example.test/collect',
  BEACON_ALERTS_WEBHOOK_SECRET: 'unit-test-secret',
  TWILIO_ACCOUNT_SID: 'AC-test',
  TWILIO_AUTH_TOKEN: 'test-token',
  TWILIO_FROM_NUMBER: '+15550000000',
  ASSETS: { fetch: async () => new Response('asset') },
};

try {
  const request = new Request('https://thelingolegacy.com/api/beacon-text-alerts', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      phone: '+15551234567',
      zone: 'delaware-crown-zone',
      consent: true,
    }),
  });

  const response = await worker.fetch(request, env);
  assert.equal(response.status, 410);
  const payload = await response.json();
  assert.equal(payload.code, 'ALERTS_DISABLED');
  assert.match(payload.error, /No phone number was accepted, stored, or transmitted/);
  assert.equal(providerCalls, 0, 'disabled beacon endpoint must not call an outbound provider');

  console.log('BEACON_ALERTS_DISABLED=PASS');
  console.log('PHONE_DATA_NOT_ACCEPTED=PASS');
  console.log('NO_PROVIDER_CALLS=PASS');
} finally {
  globalThis.fetch = originalFetch;
}
