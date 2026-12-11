import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('LINGObundle manifest preserves protected release controls', () => {
  const manifest = read('lingo-bundle.yaml');
  assert.match(manifest, /name: LINGObundle/);
  assert.match(manifest, /production_release_requires_independent_acceptance: true/);
  assert.match(manifest, /bypass_g02: false/);
  assert.match(manifest, /g02: FAIL_UNVERIFIED/);
});

test('doctor is read-only and covers requested command line tools', () => {
  const doctor = read('scripts/lingobundle-doctor.sh');
  for (const command of ['git', 'sqlite3', 'flutter', 'dart', 'wrangler', 'supabase', 'firebase']) {
    assert.ok(doctor.includes(command), `missing CLI detection: ${command}`);
  }
  assert.match(doctor, /docker/);
  assert.match(doctor, /podman/);
  assert.doesNotMatch(doctor, /wrangler\s+deploy|firebase\s+deploy|supabase\s+db\s+push/);
});

test('local evidence initializer creates metadata-only schema', () => {
  const init = read('scripts/lingobundle-init-local.sh');
  assert.match(init, /CREATE TABLE IF NOT EXISTS bundle_runs/);
  assert.match(init, /CREATE TABLE IF NOT EXISTS checks/);
  assert.match(init, /CREATE TABLE IF NOT EXISTS artifacts/);
  assert.match(init, /sha256/);
  assert.match(init, /Do not store credentials/);
});

test('npm scripts expose doctor and local evidence initialization', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.scripts['lingobundle:doctor'], 'bash scripts/lingobundle-doctor.sh');
  assert.equal(pkg.scripts['lingobundle:init'], 'bash scripts/lingobundle-init-local.sh');
  assert.match(pkg.scripts.test, /scripts\/tests\/\*\.test\.mjs/);
});
