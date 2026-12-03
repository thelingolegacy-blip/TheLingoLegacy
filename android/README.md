# Android platform status — scaffold present, not build verified

This draft branch now contains a Flutter Kotlin Gradle scaffold for package `com.thelingolegacy.app`, with `minSdk = 21`, `compileSdk = 36`, and `targetSdk = 36`. The source scaffold includes the Gradle settings/root/app files, MainActivity, Android manifests, and launch themes/resources.

The official Flutter template excludes `gradlew`, `gradlew.bat`, and `gradle-wrapper.jar` from Git; Flutter's Gradle utility is expected to generate these when invoking Gradle. This has not yet been verified by an Android build in this environment. The Cloudflare Pages script deliberately builds web only.

**Not yet verified:** Android debug APK, Android SDK/JDK compatibility, physical-device QA, launcher artwork, release signing, Play policy review, and AAB generation. The current Google Play target-SDK requirement is API 36 or higher for new apps and updates from 31 August 2026: https://developer.android.com/google/play/requirements/target-sdk.

Release signing remains unconfigured. Never commit keystores, passwords, or signing properties.
