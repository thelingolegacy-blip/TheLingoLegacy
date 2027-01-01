import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const exists = (path) => fs.existsSync(new URL(path, import.meta.url));

test('root npm test retains the complete Node regression matrix', () => {
  const pkg = JSON.parse(read('../../package.json'));
  assert.ok(pkg.scripts.test.includes('lingoassister/repair-engine.test.mjs'));
  assert.ok(pkg.scripts.test.includes('scripts/tests/*.test.mjs'));
  assert.ok(pkg.scripts.test.includes('src/security/saaae/*.test.mjs'));
  assert.ok(pkg.scripts.test.includes('src/loyalty/*.test.mjs'));
  assert.ok(pkg.scripts.test.includes('studio-sites/games/doughboys-oasis-racing/campaign-state.test.js'));
  assert.ok(pkg.scripts.test.includes('vsm/tests/phase1.test.mjs'));
  assert.ok(pkg.scripts['test:mobile-readiness'].includes('scripts/tests/mobile-platform-readiness.test.mjs'));
});

test('Flutter package metadata describes the multi-world offline preview', () => {
  const pubspec = read('../../pubspec.yaml');
  assert.ok(pubspec.includes('The Lingo Legacy multi-world entertainment and community app'));
  assert.ok(!pubspec.includes('casino game platform'));
});

test('Firebase options remain staging-only and fail closed when defines are absent', () => {
  const options = read('../../lib/firebase_options.dart');
  const config = read('../../lib/firebase/firebase_configuration.dart');
  const main = read('../../lib/main.dart');
  assert.ok(options.includes('String.fromEnvironment'));
  assert.ok(options.includes('lingo-legacy-staging'));
  assert.ok(options.includes('StateError'));
  assert.ok(config.includes('options.projectId == expectedProjectId'));
  assert.ok(main.includes('hasUsableFirebaseOptions(options)'));
  assert.ok(main.includes('Starting the offline preview'));
});

test('Cloudflare Pages script builds web and conditionally attempts Android debug only', () => {
  const script = read('../../scripts/cloudflare-pages-preview-build.sh');
  assert.ok(script.includes('bash -n "$0"'));
  assert.ok(script.includes('npm test'));
  assert.ok(script.includes('flutter create --platforms=web'));
  assert.ok(script.includes('flutter create --platforms=android --no-pub --project-name lingo_legacy --org com.thelingolegacy'));
  assert.ok(script.includes('cp "$WRAPPER_ROOT/android/gradlew" android/gradlew'));
  assert.ok(script.includes('ANDROID_WRAPPER_GENERATION=FAIL_TEMPLATE_OUTPUT_MISSING'));
  assert.ok(script.includes('ANDROID_WRAPPER_GENERATION=FAIL_FLUTTER_CREATE'));
  assert.ok(script.includes('ANDROID_WRAPPER_GENERATION=FAIL_COPY'));
  assert.ok(script.includes('cp "$WRAPPER_ROOT/android/gradle/wrapper/gradle-wrapper.jar" android/gradle/wrapper/gradle-wrapper.jar'));
  assert.ok(script.includes('ANDROID_DEBUG_APK_BUILD=SKIPPED_GRADLE_WRAPPER_UNAVAILABLE'));
  assert.ok(script.includes('licenses/android-sdk-license'));
  assert.ok(script.includes('timeout 480 flutter build apk --debug --no-pub'));
  assert.ok(script.includes('ANDROID_DEBUG_APK_BUILD=SKIPPED_ANDROID_LICENSE_NOT_ACCEPTED'));
  assert.ok(script.includes('ANDROID_DEBUG_APK_BUILD=SKIPPED_TIMEOUT_UTILITY_UNAVAILABLE'));
  assert.ok(script.includes('ANDROID_DEBUG_APK_BUILD=SKIPPED_ANDROID_SCAFFOLD_DRIFT'));
  assert.ok(script.includes('flutter analyze'));
  assert.ok(script.includes('flutter test'));
  assert.ok(script.includes('flutter build web --release'));
  assert.ok(script.includes('flutter build apk --debug --no-pub'));
  assert.ok(script.includes('ANDROID_DEBUG_APK_BUILD=SKIPPED_ANDROID_SDK_UNAVAILABLE'));
  assert.ok(!/firebase deploy|flutter build appbundle|flutter build ipa/i.test(script));
});

test('Android README matches the gated debug-only preview policy', () => {
  const readme = read('../../android/README.md');
  assert.ok(readme.includes('conditionally attempts a debug-only APK'));
  assert.ok(readme.includes('eight minutes'));
  assert.ok(readme.includes('does not accept SDK licenses'));
  assert.ok(readme.includes('Release signing remains unconfigured'));
});

test('Android scaffold targets current Play API while preserving minSdk 21', () => {
  const app = read('../../android/app/build.gradle.kts');
  const settings = read('../../android/settings.gradle.kts');
  const docs = read('../../docs/mobile-platform-readiness.md');
  assert.ok(app.includes('id("org.jetbrains.kotlin.android")'));
  assert.ok(app.includes('namespace = "com.thelingolegacy.app"'));
  assert.ok(app.includes('applicationId = "com.thelingolegacy.app"'));
  assert.ok(app.includes('compileSdk = 36'));
  assert.ok(app.includes('minSdk = 21'));
  assert.ok(app.includes('targetSdk = 36'));
  assert.ok(app.includes('Release signing is intentionally deferred'));
  assert.ok(!/signingConfig.*debug/i.test(app));
  assert.ok(settings.includes('dev.flutter.flutter-plugin-loader'));
  assert.ok(docs.includes('API 36 or higher'));
  assert.ok(docs.includes('31 August 2026'));
});

test('Android source scaffold is present but not release-ready', () => {
  const docs = read('../../docs/mobile-platform-readiness.md');
  const ignore = read('../../android/.gitignore');
  const wrapper = read('../../android/gradle/wrapper/gradle-wrapper.properties');
  assert.ok(docs.includes('Android | SCAFFOLD PRESENT'));
  assert.ok(docs.includes('NOT BUILD VERIFIED'));
  assert.ok(ignore.includes('gradle-wrapper.jar'));
  assert.ok(ignore.includes('/gradlew'));
  assert.ok(ignore.includes('key.properties'));
  assert.ok(wrapper.includes('gradle-9.5.0-all.zip'));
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
  assert.ok(docs.includes('iOS | NOT READY'));
  assert.ok(docs.includes('LG webOS | NOT READY'));
  assert.ok(exists('../../ios/Runner.xcodeproj/project.pbxproj.stub'));
  assert.ok(exists('../../ios/Runner/GeneratedPluginRegistrant.m.stub'));
  assert.ok(!exists('../../ios/Runner.xcodeproj/project.pbxproj'));
  assert.ok(!exists('../../ios/Runner/Info.plist'));
  assert.ok(!exists('../../webos/appinfo.json'));
});

test('iOS Podfile strips the Xcode 16 BoringSSL-GRPC -G flag', () => {
  const podfile = read('../../ios/Podfile');
  const workflow = read('../../.github/workflows/ios-build-preparation.yml');
  assert.ok(podfile.includes("target.name == 'BoringSSL-GRPC'"));
  assert.ok(podfile.includes("-GCC_WARN_INHIBIT_ALL_WARNINGS"));
  assert.ok(podfile.includes("flag == '-G'"));
  assert.ok(podfile.includes("OTHER_CFLAGS"));
  assert.ok(podfile.includes("OTHER_CXXFLAGS"));
  assert.ok(workflow.includes('cp ios/Podfile "$RUNNER_TEMP/lingo-ios-Podfile"'));
  assert.ok(workflow.includes('cp "$RUNNER_TEMP/lingo-ios-Podfile" ios/Podfile'));
  assert.ok(workflow.includes('BoringSSL-GRPC is present and the unsupported -G flag is absent.'));
});
