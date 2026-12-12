import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  WORLDWALK_AUTONOMY,
  authorizeWorldWalkAction,
  executeWorldWalkAction,
  validateExperienceManifest,
} from '../../packages/mr-lingo-worldwalk/src/worldwalk-policy.mjs';

const manifest = JSON.parse(await readFile(
  new URL('../../packages/mr-lingo-worldwalk/examples/lingolane-experience-manifest.json', import.meta.url),
  'utf8',
));
const lowRiskGrant = [{ actionId: 'navigate-to-aisle', expiresAt: 5000 }];

test('LINGOlane manifest is versioned and contains stable destinations and actions', () => {
  assert.deepEqual(validateExperienceManifest(manifest), { valid: true, errors: [] });
  assert.deepEqual(manifest.navigation.map(item => item.id), ['entrance', 'tops', 'bottoms', 'accessories', 'fitting-room']);
});

test('invalid manifests fail closed', () => {
  assert.equal(validateExperienceManifest({ schemaVersion: '1.0' }).valid, false);
});

test('guide mode never executes registered controls', () => {
  const result = authorizeWorldWalkAction({ manifest, actionId: 'navigate-to-aisle' });
  assert.equal(result.allowed, false);
  assert.equal(result.reason, 'guide_mode_never_executes');
});

test('suggest mode proposes but does not execute', async () => {
  const result = await executeWorldWalkAction({
    manifest, actionId: 'navigate-to-aisle', mode: WORLDWALK_AUTONOMY.SUGGEST,
    adapters: { navigation: { execute: async () => 'moved' } },
  });
  assert.equal(result.decision, 'SUGGEST');
  assert.equal(result.executed, false);
});

test('confirm-each mode requires explicit confirmation for each action', () => {
  const denied = authorizeWorldWalkAction({
    manifest, actionId: 'navigate-to-aisle', mode: WORLDWALK_AUTONOMY.CONFIRM_EACH,
  });
  const allowed = authorizeWorldWalkAction({
    manifest, actionId: 'navigate-to-aisle', mode: WORLDWALK_AUTONOMY.CONFIRM_EACH, confirmed: true,
  });
  assert.equal(denied.allowed, false);
  assert.equal(allowed.allowed, true);
});

test('session assist permits only granted, low-risk, reversible registered actions', () => {
  const allowed = authorizeWorldWalkAction({
    manifest, actionId: 'navigate-to-aisle', mode: WORLDWALK_AUTONOMY.SESSION_ASSIST,
    grants: lowRiskGrant, now: 1000,
  });
  const denied = authorizeWorldWalkAction({
    manifest, actionId: 'present-catalog-item', mode: WORLDWALK_AUTONOMY.SESSION_ASSIST,
    grants: lowRiskGrant, now: 1000,
  });
  assert.equal(allowed.allowed, true);
  assert.equal(denied.reason, 'active_session_grant_missing');
});

test('expired grants and emergency stop deny actions', () => {
  assert.equal(authorizeWorldWalkAction({
    manifest, actionId: 'navigate-to-aisle', mode: WORLDWALK_AUTONOMY.SESSION_ASSIST,
    grants: lowRiskGrant, now: 5000,
  }).reason, 'active_session_grant_missing');
  assert.equal(authorizeWorldWalkAction({
    manifest, actionId: 'navigate-to-aisle', mode: WORLDWALK_AUTONOMY.CONFIRM_EACH,
    confirmed: true, stopped: true,
  }).reason, 'emergency_stop_active');
});

test('purchase, payment and critical actions remain outside avatar authority', () => {
  assert.equal(authorizeWorldWalkAction({
    manifest, actionId: 'add-to-cart', mode: WORLDWALK_AUTONOMY.CONFIRM_EACH, confirmed: true,
  }).reason, 'action_outside_avatar_authority');
});

test('child-mode external and commerce actions are blocked', () => {
  const childManifest = { ...manifest, ageBand: 'child' };
  assert.equal(authorizeWorldWalkAction({
    manifest: childManifest, actionId: 'add-to-cart', mode: WORLDWALK_AUTONOMY.CONFIRM_EACH,
    confirmed: true, childMode: true,
  }).allowed, false);
});

test('executor calls only the adapter matching the registered action kind', async () => {
  let calls = 0;
  const result = await executeWorldWalkAction({
    manifest, actionId: 'navigate-to-aisle', mode: WORLDWALK_AUTONOMY.CONFIRM_EACH, confirmed: true,
    adapters: { navigation: { execute: async ({ action }) => { calls += 1; return action.id; } } },
  });
  assert.equal(calls, 1);
  assert.equal(result.executed, true);
  assert.equal(result.result, 'navigate-to-aisle');
});

test('missing adapters and adapter exceptions fail closed', async () => {
  const missing = await executeWorldWalkAction({
    manifest, actionId: 'navigate-to-aisle', mode: WORLDWALK_AUTONOMY.CONFIRM_EACH, confirmed: true,
    adapters: {},
  });
  const broken = await executeWorldWalkAction({
    manifest, actionId: 'navigate-to-aisle', mode: WORLDWALK_AUTONOMY.CONFIRM_EACH, confirmed: true,
    adapters: { navigation: { execute: async () => { throw new Error('secret detail'); } } },
  });
  assert.equal(missing.reason, 'registered_adapter_unavailable');
  assert.equal(broken.reason, 'adapter_execution_failed');
});
