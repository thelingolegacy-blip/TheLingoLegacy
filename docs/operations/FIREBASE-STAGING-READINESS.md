# Firebase Staging Readiness — Nonproduction Gate

**Status:** Source configuration prepared; live Firebase project/app binding unverified.  
**Date:** 2026-11-30  
**Target:** `lingo-legacy-staging` only.  
**Production boundary:** `lingo-legacy-production` is not to be selected, modified, or used by this workstream.

## Verified repository state

- `.firebaserc` leaves CLI projects unbound; no implicit project selection.
- `lib/firebase_options.dart` pins the client project ID to `lingo-legacy-staging`; platform API keys and app IDs are injected at build time.
- `lib/firebase/firebase_configuration.dart` defaults the expected environment to staging and rejects Firebase options whose project ID does not match the expected project.
- `lib/main.dart` initializes Firebase only when options are usable; initialization failure leaves the application in offline preview mode.
- `firestore.rules` denies all reads and writes. This is intentionally fail-closed until a reviewed authorization policy is accepted.
- `android/app/build.gradle` explicitly declares `minSdk 21`; the CI workflow asserts this.
- Flutter dependency manifest includes Firebase Core, Auth, and Cloud Firestore.

## Not verified / outstanding external setup

The repository alone cannot prove that the Firebase Console project exists, that platform apps are registered, or that the build identifiers correspond to real Firebase app registrations. No Firebase project was created or modified by this preparation.

Before a staging-connected build can be accepted, an authorized Firebase project administrator must provide or verify:
1. Firebase project `lingo-legacy-staging` exists and is accessible to the authorized team.
2. Android app registration uses package/application ID `com.thelingolegacy.app`.
3. Web app registration exists if web Firebase services are part of the staging scope.
4. iOS app registration and bundle identifier are confirmed. Standard Flutter iOS project files were not found at `ios/Runner.xcodeproj/project.pbxproj`, `ios/Podfile`, `ios/Runner/Info.plist`, or `ios/Runner/AppDelegate.swift`; iOS target scaffolding is therefore not evidenced in this branch.
5. The Firebase Authentication Email/Password provider is enabled only in staging if this sign-in path is intended for the pilot.
6. App IDs, API keys, and sender ID are copied from the staging project and injected into the appropriate nonproduction build environment. These are Firebase client configuration values, not substitutes for server-side secrets or authorization.
7. Staging authorized domains, email action URLs, and any required test accounts are configured and verified.
8. Firestore rules remain deny-all until tenant scoping, ownership, server-side authorization, and test coverage are reviewed. Do not loosen rules to make a demo work.

## Build-time configuration contract

Required defines:
- `LINGO_FIREBASE_MESSAGING_SENDER_ID`
- `LINGO_FIREBASE_ANDROID_API_KEY`
- `LINGO_FIREBASE_ANDROID_APP_ID`
- `LINGO_FIREBASE_WEB_API_KEY` / `LINGO_FIREBASE_WEB_APP_ID` (only for web target)
- `LINGO_FIREBASE_IOS_API_KEY` / `LINGO_FIREBASE_IOS_APP_ID` (only after iOS target exists)
- `LINGO_FIREBASE_MACOS_API_KEY` / `LINGO_FIREBASE_MACOS_APP_ID` (only if macOS is in scope)

Do not commit real values to source control. Keep production values out of this staging branch. Any privileged server credentials must remain in an approved secret manager and must never be passed to a client build.

## Validation gates

1. CI starts and records an actual job (not `startup_failure` with zero jobs).
2. Flutter dependencies resolve; Dart formatting, analyzer, and unit tests pass.
3. Android minSdk assertion passes at 21.
4. Staging source-contract script passes.
5. A staging Android build with authorized staging defines succeeds.
6. Firebase Auth staging sign-up/sign-in/verification/reset flow is tested with nonproduction accounts.
7. Firestore access remains denied until separate SAAAE-backed rules and emulator tests are approved.
8. Evidence (commit, run, logs, test results, artifact) is retained and reviewed.

## Mainline reconciliation and preview validation routing

This integration candidate is based directly on current `main` and carries only the Firebase staging workstream files; it deliberately preserves the newer mainline Node test harness and does not merge the older recovery branch wholesale. The duplicate `test` key in the mainline `package.json` has been consolidated into one canonical command covering all six regression suites.


The Cloudflare Pages nonproduction test project includes this mainline integration branch in its explicit preview-branch allowlist. Production deployments remain disabled for that project. Preview deployment `f26c2adb-e730-41e8-96c5-ed6ad27c3642` completed successfully on commit `134b13fc3a4593d99e6a17999f8794a97a8949e8`; all 139 Node regression tests passed across six suites (14 slot engine, 11 preview engine, 86 SAAAE, 5 workbench, 6 SAAAE staging worker, 17 loyalty), and the staging Firebase source-contract check returned `FLUTTER_FIREBASE_CONTRACT=PASS`, `FIREBASE_PROJECT_ID=lingo-legacy-staging`, `ANDROID_MIN_SDK=21`, and `FIRESTORE_RULES=FAIL_CLOSED`. The Pages build command now uses the single canonical `npm test` script and also runs `scripts/verify-flutter-firebase.mjs` only when `.firebaserc` selects `lingo-legacy-staging`, so the staging-only source contract is covered without imposing Firebase checks on unrelated branches. This validates source configuration, not a connected Firebase runtime or Flutter build.

The preview test command is branch-aware: the staging branch runs the canonical `npm test` chain plus the Firebase source-contract guard; non-staging branches run the six explicit suites so older mainline package manifests cannot silently omit a suite.

## Current acceptance state

- Flutter dependency lockfile: **`pubspec.lock` is absent; a real Flutter `pub get` must generate and review it before reproducible application builds are accepted**.
- iOS project scaffolding: **Not present at standard Flutter project paths; iOS target remains blocked**.

- Source defaults to staging: **Verified in branch**.
- Android minSdk 21: **Verified in Gradle source; CI execution pending**.
- Firebase project existence and access: **Not verified**.
- Android/Web/iOS Firebase app registrations: **Not verified**.
- Real staging client configuration values: **Not supplied/verified**.
- Flutter CI: **Blocked by GitHub Actions startup failures; latest inspected runs had zero jobs and zero artifacts**.
- Cloudflare Pages preview for this branch: **Passed; 139/139 Node tests plus staging Firebase source-contract validation; preview-only deployment**.
- Firebase connected runtime: **Not accepted**.
- Firestore authorization: **Fail-closed; not enabled**.
- Production Firebase: **Untouched**.

## Stop conditions

Stop staging activation if project IDs mismatch, any production identifier is injected, Firestore rules permit unreviewed access, required app registration cannot be verified, or CI cannot provide inspectable execution evidence. Preserve offline preview behavior rather than silently connecting to another environment.
