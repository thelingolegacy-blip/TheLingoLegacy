import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const verifierSource = fs.readFileSync(
  path.join(repoRoot, 'scripts/verify-flutter-firebase.mjs'),
  'utf8',
);

function fixture({ gradleName = 'build.gradle.kts', projects = {}, minSdk = 'minSdk = 21' } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lingo-firebase-contract-'));
  fs.mkdirSync(path.join(root, 'scripts'), { recursive: true });
  fs.mkdirSync(path.join(root, 'lib/firebase'), { recursive: true });
  fs.mkdirSync(path.join(root, 'android/app'), { recursive: true });
  fs.writeFileSync(path.join(root, 'scripts/verify.mjs'), verifierSource);
  fs.writeFileSync(path.join(root, '.firebaserc'), JSON.stringify({ projects }));
  const defines = [
    'LINGO_FIREBASE_MESSAGING_SENDER_ID',
    'LINGO_FIREBASE_WEB_API_KEY',
    'LINGO_FIREBASE_WEB_APP_ID',
    'LINGO_FIREBASE_ANDROID_API_KEY',
    'LINGO_FIREBASE_ANDROID_APP_ID',
    'LINGO_FIREBASE_IOS_API_KEY',
    'LINGO_FIREBASE_IOS_APP_ID',
    'LINGO_FIREBASE_MACOS_API_KEY',
    'LINGO_FIREBASE_MACOS_APP_ID',
  ];
  const options = [
    "const _projectId = 'lingo-legacy-staging';",
    ...defines.map((name) => `const ${name} = String.fromEnvironment('${name}');`),
  ].join('\n');
  fs.writeFileSync(path.join(root, 'lib/firebase_options.dart'), options);
  fs.writeFileSync(
    path.join(root, 'lib/firebase/firebase_configuration.dart'),
    "const expectedFirebaseProjectId = 'lingo-legacy-staging';\n",
  );
  fs.writeFileSync(path.join(root, `android/app/${gradleName}`), `defaultConfig { ${minSdk} }\n`);
  fs.writeFileSync(
    path.join(root, 'firestore.rules'),
    "match /{document=**} { allow read, write: if false; }\n",
  );
  return root;
}

function runVerifier(root, args = [], env = {}) {
  return execFileSync(process.execPath, [path.join(root, 'scripts/verify.mjs'), ...args], {
    cwd: root,
    env: { ...process.env, ...env },
    encoding: 'utf8',
  });
}

function runVerifierFailure(root, args = [], env = {}) {
  try {
    runVerifier(root, args, env);
  } catch (error) {
    return `${error.message}\n${error.stderr?.toString() ?? ''}`;
  }
  assert.fail('Verifier unexpectedly succeeded.');
}

test('staging Firebase contract accepts the current Kotlin Gradle scaffold', (t) => {
  const root = fixture();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const output = runVerifier(root);
  assert.match(output, /FLUTTER_FIREBASE_CONTRACT=PASS/);
  assert.match(output, /ANDROID_MIN_SDK=21/);
});

test('staging Firebase contract supports legacy Groovy Gradle filenames', (t) => {
  const root = fixture({ gradleName: 'build.gradle', minSdk: 'minSdkVersion 21' });
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  assert.match(runVerifier(root), /FLUTTER_FIREBASE_CONTRACT=PASS/);
});

test('wrong Firebase project is rejected', (t) => {
  const root = fixture({ projects: { default: 'lingo-legacy-production' } });
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  assert.match(runVerifierFailure(root), /Firebase CLI projects must remain unbound/);
});

test('strict runtime verification rejects missing staging build configuration', (t) => {
  const root = fixture();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  assert.match(
    runVerifierFailure(root, ['--require-runtime-config', '--platform=web']),
    /Staging Firebase web build configuration is incomplete/,
  );
});

test('minimum Android SDK regression is rejected', (t) => {
  const root = fixture({ minSdk: 'minSdk = 19' });
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  assert.match(runVerifierFailure(root), /minimum SDK must remain explicitly set to 21/);
});


test('even a staging CLI default is rejected while Hosting remains quarantined', (t) => {
  const root = fixture({ projects: { default: 'lingo-legacy-staging' } });
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  assert.match(runVerifierFailure(root), /Firebase CLI projects must remain unbound/);
});

test('wrong compile-time staging project is rejected independently of CLI isolation', (t) => {
  const root = fixture();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const file = path.join(root, 'lib/firebase_options.dart');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('lingo-legacy-staging', 'other-project'));
  assert.match(runVerifierFailure(root), /not pinned to the staging project/);
});
