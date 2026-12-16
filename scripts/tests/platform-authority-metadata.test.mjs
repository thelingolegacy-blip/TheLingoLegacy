import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const workerPath = fileURLToPath(new URL('../../worker.js', import.meta.url));
const source = fs.readFileSync(workerPath, 'utf8');
const start = source.indexOf('function platformStatus(request, env) {');
const end = source.indexOf('\n}\n\nasync function renderDynamicHtml', start);
assert.notEqual(start, -1, 'platformStatus must exist');
assert.notEqual(end, -1, 'platformStatus must have a bounded function body');
const statusSource = source.slice(start, end);

test('runtime status identifies LINGOforge as the only admitted execution authority', () => {
  assert.match(statusSource, /execution_authority:\s*'LINGOforge admitted workers only'/);
  assert.match(statusSource, /source_control:\s*'GitHub'/);
  assert.match(statusSource, /deployment_authority:\s*'NOT_ADMITTED'/);
  assert.doesNotMatch(statusSource, /deployment_authority:\s*'github-cloudflare'/);
});

test('runtime status does not claim provider retirement or unverified route parity', () => {
  assert.match(statusSource, /provider_roles:/);
  assert.match(statusSource, /cloudflare:\s*'OBSERVED_PUBLIC_EDGE_RUNTIME'/);
  assert.match(statusSource, /vercel:\s*'EXISTING_PROJECT_NOT_VERIFIED_FOR_PUBLIC_TRAFFIC'/);
  assert.match(statusSource, /route_inventory_status:\s*'DRIFT_UNVERIFIED'/);
  assert.doesNotMatch(statusSource, /retired_providers/);
});

test('runtime status does not claim integrations without binding and health evidence', () => {
  assert.match(statusSource, /integration_claims:/);
  assert.match(statusSource, /verified:\s*\[\]/);
  assert.match(statusSource, /unverified:\s*\['R2',\s*'KV',\s*'Firebase',\s*'AI',\s*'payments'\]/);
  assert.match(statusSource, /exact deployed binding plus successful health-check evidence required/);
});
