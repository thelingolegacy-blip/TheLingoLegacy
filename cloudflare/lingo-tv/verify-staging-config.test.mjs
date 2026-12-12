import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const verifier = path.join(directory, 'verify-staging-config.mjs');
const template = JSON.parse(fs.readFileSync(path.join(directory, 'wrangler.staging.example.json'), 'utf8'));

test('example config is locked, staging-only, and has no custom routes', () => {
  assert.equal(template.name, 'lingo-tv-aitv-staging');
  assert.equal(template.workers_dev, true);
  assert.deepEqual(template.routes ?? [], []);
  assert.equal(template.vars.DEPLOYMENT_ENV, 'staging');
  assert.equal(template.vars.TV_NETWORK_ENABLED, 'false');
  assert.equal(template.vars.EMERGENCY_LOCK, 'true');
});

test('configuration guard rejects unresolved resource placeholders', (t) => {
  const result = spawnSync(process.execPath, [verifier, path.join(directory, 'wrangler.staging.example.json')], { encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /real staging-only D1 database_id is required/);
  assert.match(result.stderr, /verified staging LINGO ID service binding is required/);
});
