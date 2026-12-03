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
  assert.match(options, /String\\.fromEnvironment/);
  assert.match(options, /lingo-legacy-staging/);
  assert.match(options, /StateError/);
  assert.match(config, /options\\.projectId == expectedProjectId/);
  assert.match(main, /hasUsableFirebaseOptions\\(options\\)/);
  assert.match(main, /Starting the offline preview/);
});

test('Cloudflare Pages script runs regression checks and builds web preview only', () => {
  const script = read('../../scripts/cloudflare-pages-preview-build.sh');
  assert.match(script, /node --test scripts\\/tests\\/mobile-platform-readiness\\.test\\.mjs/);
  assert.match(script, /flutter create --platforms=web/);
  assert.match(script, /flutter analyze/);
  assert.match(script, /flutter test/);
  assert.match(script, /flutter build web --release/);
  assert.doesNotMatch(script, /firebase deploy|flutter build apk|flutter build appbundle|flutter build ipa/i);
});

test('Android scaffold targets current Play API while preserving minSdk 21', () => {
  const app = read('../../android/app/build.gradle.kts');
  const settings = read('../../android/settings.gradle.kts');
  const docs = read('../../docs/mobile-platform-readiness.md');
  assert.match(app, /id\\("org\\.jetbrains\\.kotlin\\.android"\\)/);
  assert.match(app, /namespace = "com\\.thelingolegacy\\.app"/);
  assert.match(app, /applicationId = "com\\.thelingolegacy\\.app"/);
  assert.match(app, /compileSdk = 36/);
  assert.match(app, /minSdk = 21/);
  assert.match(app, /targetSdk = 36/);
  assert.match(app, /Release signing is intentionally deferred/);
  assert.doesNotMatch(app, /signingConfig.*debug/i);
  assert.match(settings, /dev\\.flutter\\.flutter-plugin-loader/);
  assert.match(docs, /API 36 or higher/);
  assert.match(docs, /31 August 2026/);
});

test('Android source scaffold is complete enough for a native build attempt but not release-ready', () => {
  const docs = read('../../docs/mobile-platform-readiness.md');
  const ignore = read('../../android/.gitignore');
  const wrapper = read('../../android/gradle/wrapper/gradle-wrapper.properties');
  assert.match(docs, /Android \\| SCAFFOLD PRESENT/);
  assert.match(docs, /NOT BUILD VERIFIED/);
  assert.match(ignore, /gradle-wrapper\\.jar/);
  assert.match(ignore, /\\/gradlew/);
  assert.match(ignore, /key\\.properties/);
  assert.match(wrapper, /gradle-9\\.5\\.0-all\\.zip/);
  assert.ok(exists('../../android/build.gradle.kts'));
  assert.ok(exists('../../android/gradle.properties'));
  assert.ok(exists('../../android/app/src/main/kotlin/com/thelingolegacy/app/MainActivity.kt'));
  assert.ok(exists('../../android/app/src/main/AndroidManifest.xml'));
  assert.ok(exists('../../android/app/src/debug/AndroidManifest.xml'));
  assert.ok(exists('../../android/app/src/profile/AndroidManifest.xml'));
  assert.ok(exists('../../android/app/src/main/res/values/styles.xml'));
  assert.ok(exists('../../android/app/src/main/res/values-night/styles.xml'));
  assert.ok(exists('../../android/app/src/main/res/drawable/launch_background.xml'));
  assert.ok(exists('../../android/app/src/main/res/drawable-v21/launch_background.xml'));
  assert.ok(!exists('../../android/app/build.gradle'));
  assert.ok(!exists('../../android/gradlew'));
  assert.ok(!exists('../../android/gradle/wrapper/gradle-wrapper.jar'));
});

test('iOS and LG webOS are not represented as complete platforms', () => {
  const docs = read('../../docs/mobile-platform-readiness.md');
  assert.match(docs, /iOS \\| NOT READY/);
  assert.match(docs, /LG webOS \\| NOT READY/);
  assert.ok(exists('../../ios/Runner.xcodeproj/project.pbxproj.stub'));
  assert.ok(exists('../../ios/Runner/GeneratedPluginRegistrant.m.stub'));
  assert.ok(!exists('../../ios/Runner.xcodeproj/project.pbxproj'));
  assert.ok(!exists('../../ios/Runner/Info.plist'));
  assert.ok(!exists('../../webos/appinfo.json'));
});
