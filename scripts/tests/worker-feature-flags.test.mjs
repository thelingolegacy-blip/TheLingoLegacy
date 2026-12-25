import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../../worker.js';

const baseEnv = {
  CANONICAL_DOMAIN: 'thelingolegacy.com',
  ASSETS: { fetch: async () => new Response('asset') },
};
const cases = [
  ['missing', undefined, false], ['boolean false', false, false],
  ['string false', 'false', false], ['empty', '', false], ['invalid', 'enabled', false],
  ['case mismatch', 'TRUE', false], ['whitespace mismatch', 'true ', false],
  ['numeric', 1, false], ['numeric string', '1', false], ['null', null, false],
  ['object', {}, false], ['array', ['true'], false],
  ['boolean true', true, true], ['string true', 'true', true],
];
for (const [name, value, configured] of cases) {
  test('realtime flag '+name+' never reports an admitted WebSocket', async () => {
    const env = { ...baseEnv, ...(value !== undefined ? { REALTIME_ENABLED: value } : {}) };
    for (const route of ['/api/v1/runtime','/api/v1/platform/manifest','/api/v1/platform/status']) {
      const response = await worker.fetch(new Request('https://thelingolegacy.com'+route), env);
      assert.equal(response.status, 200);
      const body = await response.json();
      assert.deepEqual(body.realtime, { configured, websocket: false, status: configured ? 'RELEASE-LOCKED' : 'DISABLED' });
      assert.equal(body.billing.mode, 'DISABLED');
      assert.equal(body.billing.checkout, false);
      if (route.endsWith('/status')) {
        assert.equal(body.authorization.production_promotion, false);
        assert.equal(body.production_mutation, 'FROZEN');
      }
    }
  });
}
test('paid provider flags remain off and no outbound request is attempted under protected hold even with true configuration', async () => {
  // Network tripwire. All credentials/URLs are deliberately fake.
  const originalFetch = globalThis.fetch;
  let attempted = 0;
  const canInstallTripwire = Object.getOwnPropertyDescriptor(globalThis, 'fetch')?.writable === true;
  try {
    // The expanded offline suite may already have a non-writable deny-network fetch preload.
    if (canInstallTripwire) globalThis.fetch = async () => { attempted += 1; throw new Error('provider call forbidden'); };
    const values = [undefined,false,'false','invalid',true,'true'];
    for (const [modeIndex, webhookConfigured] of [true,false].entries()) for (const [index,flag] of values.entries()) {
      const env = {...baseEnv, ...(flag !== undefined ? {PAID_SERVICES_ENABLED:flag} : {}),
        ...(webhookConfigured ? {BEACON_ALERTS_WEBHOOK_URL:'https://fixture.invalid/webhook',BEACON_ALERTS_WEBHOOK_SECRET:'fixture-only'} : {}),
        TWILIO_ACCOUNT_SID:'fixture-sid', TWILIO_AUTH_TOKEN:'fixture-token',
        TWILIO_FROM_NUMBER:'+15551234567'};
      const status = await worker.fetch(new Request('https://thelingolegacy.com/api/v1/platform/status'), env);
      const body = await status.json();
      assert.equal(body.integrations.beacon_webhook, false);
      assert.equal(body.integrations.twilio, false);
      assert.equal(body.integrations.stripe, false);
      assert.equal(body.authorization.billing, false);
      const response = await worker.fetch(new Request('https://thelingolegacy.com/api/beacon-text-alerts', {
        method:'POST',
        headers:{'content-type':'application/json','cf-connecting-ip':'198.51.100.'+(modeIndex*values.length+index+1)},
        body:JSON.stringify({phone:'+15551234568',zone:'delaware-crown-zone',consent:true})
      }), env);
      assert.equal(response.status, 202);
      const alert = await response.json();
      assert.equal(alert.staged, true);
      assert.equal(alert.message, 'Beacon alert validated; delivery is disabled while production is protected. No text alert was started.');
    }
    assert.equal(attempted,0);
  } finally {if (canInstallTripwire) globalThis.fetch = originalFetch;}
});
test('an attempted realtime API route has no active write handler even with the flag true', async () => {
  const response = await worker.fetch(new Request('https://thelingolegacy.com/api/realtime/ticket', {method:'POST',body:'{}'}), {...baseEnv,REALTIME_ENABLED:'true'});
  assert.equal(response.status,404);
});

test('checkout remains denied even with both flags explicitly true', async () => {
  const response = await worker.fetch(new Request('https://thelingolegacy.com/api/create-checkout-session', {method:'POST',body:'{}'}), {...baseEnv,REALTIME_ENABLED:'true',PAID_SERVICES_ENABLED:'true'});
  assert.equal(response.status,410);
  assert.equal((await response.json()).code,'BILLING_DISABLED');
});
