# iOS platform status — BUILD PREPARATION IN REVIEW

The canonical Flutter app declares bundle ID `com.thelingolegacy.app` in its Firebase options, but the main branch currently contains only this status file under `ios/`; it does not contain a complete Xcode project.

The proposed `ios-build-preparation.yml` workflow is designed to:
- run on a macOS hosted runner with Xcode and CocoaPods;
- install the pinned Flutter 3.50.0 SDK;
- generate a temporary Flutter iOS Xcode scaffold;
- restore the committed `ios/Podfile`, which strips the Xcode 16 `-G` flag from BoringSSL-GRPC;
- align the Runner bundle identifier to `com.thelingolegacy.app`;
- resolve packages, analyze source, run Flutter tests, and compile an unsigned iOS release app with `--no-codesign`.

## Explicit release limitations

- The Xcode project is generated in the ephemeral CI workspace and is not yet committed to the repository. The committed `ios/Podfile` is copied onto that generated scaffold so the BoringSSL-GRPC workaround is applied during `pod install`.
- The root `pubspec.lock` is currently absent; dependency resolution is not reproducible until a lockfile generated and verified with the pinned SDK is committed.
- No Apple Developer Team, distribution certificate, provisioning profile, App Store Connect API key, or signing secret is configured or stored in Git.
- An unsigned `.app` compile is not an installable signed IPA and does not establish device QA, TestFlight readiness, or App Store approval.
- Hosted CI cannot be accepted until the GitHub Actions account admission/billing blocker is resolved and the complete run evidence is independently inspected.

No production deployment, Apple signing, TestFlight upload, App Store submission, Firebase project activation, DNS/Worker change, or G02 runner activity is included.
