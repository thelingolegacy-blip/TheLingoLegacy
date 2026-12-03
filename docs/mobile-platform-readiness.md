# Mobile platform readiness

Status snapshot: 2026-12-03
Product: THE LINGO LEGACY Flutter Universe Hub

## Release posture

| Target | Status | Evidence |
|---|---|---|
| Flutter web preview | PASS — preview only | Cloudflare Pages deployment `ac4c023a-e576-48fd-87e1-42251bb004a8`; 5 Dart tests passed and release-mode web build succeeded. |
| Android | SCAFFOLD PRESENT — NOT BUILD VERIFIED | This draft branch adds the Flutter Kotlin Gradle scaffold, `MainActivity`, manifests/resources, `minSdk 21`, and explicit `compileSdk/targetSdk 36`. No Android APK build or device test has run. |
| iOS | NOT READY | `ios/Runner.xcodeproj/project.pbxproj.stub` and `ios/Runner/GeneratedPluginRegistrant.m.stub` are placeholders; there is no real Xcode project file or `Info.plist`. |
| LG webOS | NOT READY | No webOS app manifest, packaging project, or remote-navigation implementation is present. |

## Preview build environment

The Cloudflare Flutter preview project sets `SKIP_DEPENDENCY_INSTALL=1` in its preview environment only. This bypasses Cloudflare Pages' automatic npm install because the Flutter project uses its own Flutter dependency workflow; the custom script runs `flutter pub get`, analyze, tests, and web build. The production environment receives no such variable and production deployments remain disabled.

## Firebase and identity

- Firebase SDK packages are declared.
- `lib/firebase_options.dart` reads public staging app identifiers from build-time `--dart-define` values; it does not embed actual project keys.
- Missing values cause configuration to fail closed. `main.dart` catches initialization errors and starts the offline preview.
- `hasUsableFirebaseOptions` requires the configured project ID to match `lingo-legacy-staging`.
- The existing Dart configuration test checks that placeholder/incomplete options cannot enable backend initialization.
- PR #613 also contains a separate placeholder-based Firebase configuration candidate; reconcile that work with the current build-time-define approach before accepting either implementation.
- No production Firebase project, service account, API key, or signing secret is added.

## Flutter preview evidence

- Validation branch commit: `de7f7d937e744477c34970ec18350fb52f18ac62`.
- Cloudflare Pages preview deployment: `ac4c023a-e576-48fd-87e1-42251bb004a8`.
- Preview URL: https://ac4c023a.lingo-flutter-firebase-preview.pages.dev
- Flutter test result: 5 passed, 0 failed.
- `flutter build web --release --no-wasm-dry-run`: success.
- `flutter analyze --no-fatal-infos`: no fatal errors; 15 informational diagnostics remain.
- Backend state: `FIREBASE_BACKEND=NOT_CONFIGURED_OFFLINE_PREVIEW_ONLY`.
- This validates the web preview only. No APK, AAB, IPA, iOS archive, webOS package, or device test was produced. The preview URL could not be independently fetched by the public web inspection tool, so visual/device QA remains open.

## Node regression suite evidence

- Combined validation branch commit: `6d7436d595fa380584f1b898ed96dfcf4c4afa36`.
- Cloudflare Pages test deployment: `2e64ac5e-ed57-4575-a558-cd00560ec65d`.
- Node regression result: 202 tests, 202 passed, 0 failed, 0 skipped.
- Build and deploy stages: success.
- This is a combined validation branch using the repaired test harness; the PR remains draft pending independent review.
- Current PR-head integration preview commit: `c4c3da623c252b5bb9a89aaa7dd67ab96892ed10`.
- Cloudflare integration-test deployment: `06298680-61e1-445b-b293-0fd90051f92c`; build and deploy stages succeeded.
- The current PR-head mobile readiness suite reported 7 passed, 0 failed, 0 skipped; the enclosing `npm test` command exited successfully.

## Native platform blockers

### Android
The draft branch now contains the standard Flutter Kotlin Gradle scaffold, package `com.thelingolegacy.app`, `minSdk 21`, and explicit `compileSdk = 36` / `targetSdk = 36`. Google Play requires API 36 or higher for new apps and app updates from 31 August 2026; the branch now meets that declared target requirement. See https://developer.android.com/google/play/requirements/target-sdk.

The repository intentionally excludes `gradlew`, `gradlew.bat`, and `gradle-wrapper.jar` from Git. The preview script does not run `flutter create` against the existing Android scaffold; it relies on Flutter's Gradle utility to inject wrapper files when Gradle is invoked. Before an optional debug APK build, it checks for Java, Android platform 36, build-tools 36.0.0, and an already-accepted Android SDK license. If those gates pass, it runs the debug-only build under an eight-minute timeout. It never accepts SDK licenses automatically. This path remains unverified until a preview log reports an Android build result. No release signing or AAB generation is performed.

Before an Android release:
1. Verify the application ID and package ownership.
2. Run `flutter build apk --debug` in an Android SDK/JDK-enabled runner and retain Gradle, APK, package metadata, and min/target SDK evidence.
3. Replace the temporary system launcher icon with approved LINGO artwork.
4. Add release signing through approved secret storage; never commit keystores or passwords.
5. Run device QA on supported API levels, accessibility checks, and Google Play privacy, data-safety, age-rating, and account-deletion review.

### iOS
Before an App Store build:
1. Generate the complete Flutter iOS platform scaffold and real Xcode project.
2. Set bundle identifier, deployment target, entitlements, URL schemes, and capabilities.
3. Add privacy manifest and required usage descriptions based on actual SDK behavior.
4. Configure signing and provisioning through approved Apple developer credentials.
5. Run simulator/device builds, accessibility QA, and App Store privacy/export review.

### LG webOS
Before an LG Content Store build:
1. Create a separate webOS TV app package and `appinfo.json`.
2. Implement 10-foot TV layout, remote-control focus navigation, back behavior, and TV-safe media handling.
3. Validate on supported webOS emulator and physical TV models.
4. Complete LG Content Store packaging, privacy, age-rating, and certification checks.

## Guardrails

- The Pages workflow validates the Flutter web preview only. Android scaffolding is source-complete enough for a first native build attempt but remains NOT BUILD VERIFIED.
- Local UI state is not proof of identity.
- Wallet balances, payments, rewards, persistent accounts, and server-side authorization remain disabled until separately implemented and approved.
- No app-store submission, production Firebase connection, payment activation, or release is authorized by this readiness work.
