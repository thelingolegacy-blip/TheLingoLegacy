# Android platform status — scaffold present, not build verified

This draft branch contains a Flutter Kotlin Gradle scaffold for package `com.thelingolegacy.app`, with `minSdk = 21`, `compileSdk = 36`, and `targetSdk = 36`. The source scaffold includes Gradle settings/root/app files, MainActivity, Android manifests, and launch themes/resources.

The repository excludes `gradlew`, `gradlew.bat`, and `gradle-wrapper.jar` from Git. The mobile build-preparation workflow creates a disposable Flutter Android project and copies only its wrapper scripts/JAR into the ephemeral CI workspace; it does not regenerate or overwrite the app Gradle files. The workflow then uses the checked-in app Gradle configuration and Android SDK 36 to compile a release APK and AAB without release signing. This path remains unverified until a hosted run completes.

The Cloudflare Pages script always builds the Flutter web preview. It conditionally attempts a debug-only APK only when Java, Android platform 36, build-tools 36.0.0, the accepted SDK license file, and the timeout utility are present, and the checked-in API/minSdk declarations remain unchanged. The attempt is bounded to eight minutes. It does not accept SDK licenses, sign a release, or produce an AAB.

**Not yet verified:** Android debug APK, Android SDK/JDK compatibility, physical-device QA, launcher artwork, release signing, Play policy review, and AAB generation. Google Play's current target-SDK requirement is API 36 or higher for new apps and updates from 31 August 2026: https://developer.android.com/google/play/requirements/target-sdk.

Release signing remains unconfigured. Never commit keystores, passwords, or signing properties.
