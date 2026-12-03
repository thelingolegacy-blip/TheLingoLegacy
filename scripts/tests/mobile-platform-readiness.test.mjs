// This suite documents the current preview-only platform state; update it as native scaffolds are completed.
// Keep Gradle targetSdk assertions aligned with the actual DSL key.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const exists = (path) => fs.existsSync(new URL(path, import.meta.url));

test('Flutter package metadata describes the multi-world offline preview', () => {
  const pubspec = read('../../pubspec.yaml');
  assert.match(pubspec, /The Lingo Legacy multi-world entertainment and community app/i);
  assert.doesNotMatch(pubspec, /casino game platform/i);
});

test('Firebase options remain staging-only and fail closed when defines are absent', () => {
  const options = read('../../lib/firebase_options.dart');
  const config = read('../../lib/firebase/firebase_configuration.dart');
  const main = read('../../lib/main.dart');
  assert.match(options, /String\.fromEnvironment/);
  assert.match(options, /lingo-legacy-staging/);
  assert.match(options, /StateError/);
  assert.match(config, /options\.projectId == expectedProjectId/);
  assert.match(main, /hasUsableFirebaseOptions\(options\)/);
  assert.match(main, /Starting the offline preview/);
});

test('Flutter Pages script builds web preview only', () => {
  const script = read('../../scripts/cloudflare-pages-preview-build.sh');
  assert.match(script, /flutter create --platforms=web/);
  assert.match(script, /flutter analyze/);
  assert.match(script, /flutter test/);
  assert.match(script, /flutter build web --release/);
  assert.doesNotMatch(script, /firebase deploy|flutter build apk|flutter build appbundle|flutter build ipa/i);
});

test('Android target SDK is below the current new-app Play submission requirement', () => {
  const androidGradle = read('../../android/app/build.gradle');
  const docs = read('../../docs/mobile-platform-readiness.md');
  assert.match(androidGradle, /targetSdk\s+34/);
  assert.match(docs, /API 36 or higher/);
  assert.match(docs, /31 August 2026/);
});

test('native platform readiness is accurately marked not ready', () => {
  const docs = read('../../docs/mobile-platform-readiness.md');
  assert.match(docs, /Android \| NOT READY/);
  assert.match(docs, /iOS \| NOT READY/);
  assert.match(docs, /LG webOS \| NOT READY/);
  assert.match(docs, /No production Firebase project/);
  assert.ok(exists('../../ios/Runner.xcodeproj/project.pbxproj.stub'));
  assert.ok(exists('../../ios/Runner/GeneratedPluginRegistrant.m.stub'));
  assert.ok(!exists('../../ios/Runner.xcodeproj/project.pbxproj'));
  assert.ok(!exists('../../ios/Runner/Info.plist'));
  assert.ok(exists('../../android/app/build.gradle'));
  assert.ok(exists('../../android/app/src/main/AndroidManifest.xml'));
  assert.ok(!exists('../../android/gradlew'));
  assert.ok(!exists('../../android/settings.gradle'));
  assert.ok(!exists('../../android/app/src/main/kotlin'));
  assert.ok(!exists('../../webos/appinfo.json'));
});
