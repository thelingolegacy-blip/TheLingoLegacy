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

test('local evidence initializer consumes the canonical metadata-only schema', () => {
  const init = read('scripts/lingobundle-init-local.sh');
  const schema = read('docs/lingobundle/evidence-schema.sql');
  assert.match(init, /SCHEMA_FILE=.*docs\/lingobundle\/evidence-schema\.sql/);
  assert.match(init, /sqlite3 "\$DB_PATH" < "\$SCHEMA_FILE"/);
  assert.match(init, /LINGOBUNDLE_DB_PATH/);
  assert.match(init, /umask 077/);
  assert.doesNotMatch(init, /CREATE TABLE/);
  for (const table of ['bundle_runs', 'checks', 'artifacts']) {
    assert.match(schema, new RegExp(`CREATE TABLE IF NOT EXISTS ${table}`));
  }
  assert.match(schema, /sha256/);
  assert.match(init, /Do not store credentials/);
});

test('local evidence database is excluded from version control', () => {
  const ignore = read('.gitignore');
  assert.match(ignore, /^\.lingobundle\/$/m);
});

test('npm scripts expose doctor and local evidence initialization', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.scripts['lingobundle:doctor'], 'bash scripts/lingobundle-doctor.sh');
  assert.equal(pkg.scripts['lingobundle:doctor:strict'], 'bash scripts/lingobundle-doctor.sh --strict');
  assert.equal(pkg.scripts['lingobundle:init'], 'bash scripts/lingobundle-init-local.sh');
  assert.match(pkg.scripts.test, /scripts\/tests\/\*\.test\.mjs/);
});
