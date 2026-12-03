#!/usr/bin/env bash
set -Eeuo pipefail

echo "SKIP_DEPENDENCY_INSTALL=${SKIP_DEPENDENCY_INSTALL:-unset}"

# Fail fast on platform readiness and release-boundary regressions before Flutter setup.
node --test scripts/tests/mobile-platform-readiness.test.mjs

# Cloudflare Pages preview build for the Flutter offline-preview app.
# The build is isolated to this Pages project; it does not publish Firebase Hosting.

FLUTTER_ROOT="${FLUTTER_ROOT:-/tmp/flutter}"
if ! command -v flutter >/dev/null 2>&1; then
  if [[ ! -x "$FLUTTER_ROOT/bin/flutter" ]]; then
    if [[ -e "$FLUTTER_ROOT" ]]; then
      echo "Flutter root exists but has no executable: $FLUTTER_ROOT" >&2
      exit 1
    fi
    git clone --depth 1 --branch stable https://github.com/flutter/flutter.git "$FLUTTER_ROOT"
  fi
  export PATH="$FLUTTER_ROOT/bin:$PATH"
fi

flutter --version

# This repository intentionally stores only the application source. Generate
# the standard web shell in the ephemeral build workspace when it is absent.
if [[ ! -f web/index.html ]]; then
  flutter create --platforms=web .
fi

# The repository intentionally omits Gradle wrapper binaries. Generate the
# standard Android wrapper in this ephemeral build workspace before any
# optional debug APK attempt; do not silently assume Gradle will create it.
if [[ -d android && ( ! -x android/gradlew || ! -s android/gradle/wrapper/gradle-wrapper.jar ) ]]; then
  flutter create --platforms=android --no-pub .
fi


# Flutter's default template creates an unrelated sample widget test. Remove
# only that known generated sample; repository-authored tests are preserved.
if [[ -f test/widget_test.dart ]] && grep -q "package:material_ui/material_ui.dart" test/widget_test.dart; then
  rm test/widget_test.dart
fi

flutter pub get
dart format --output=none --set-exit-if-changed lib test
flutter analyze --no-fatal-infos lib test
flutter test
flutter build web --release --no-wasm-dry-run

# Attempt a debug-only Android build when the preview image has the required SDK.
# Release signing and store artifacts remain disabled.
SDK_ROOT="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
echo "JAVA_BIN=$(command -v java || true)"
echo "ANDROID_SDK_ROOT=${SDK_ROOT:-unset}"
echo "ANDROID_DEBUG_BUILD_POLICY=SDK_GATED_DEBUG_ONLY"
if command -v java >/dev/null 2>&1 \
  && [ -n "$SDK_ROOT" ] \
  && [ -d "$SDK_ROOT/platforms/android-36" ] \
  && [ -d "$SDK_ROOT/build-tools/36.0.0" ]; then
  if [[ ! -x android/gradlew || ! -s android/gradle/wrapper/gradle-wrapper.jar ]]; then
    echo "ANDROID_DEBUG_APK_BUILD=SKIPPED_GRADLE_WRAPPER_UNAVAILABLE"
  elif ! grep -q 'compileSdk = 36' android/app/build.gradle.kts \
    || ! grep -q 'minSdk = 21' android/app/build.gradle.kts \
    || ! grep -q 'targetSdk = 36' android/app/build.gradle.kts; then
    echo "ANDROID_DEBUG_APK_BUILD=SKIPPED_ANDROID_SCAFFOLD_DRIFT"
  elif flutter build apk --debug --no-pub; then
    echo "ANDROID_DEBUG_APK_BUILD=PASS"
  else
    android_status=$?
    echo "ANDROID_DEBUG_APK_BUILD=FAIL exit=$android_status"
  fi
else
  echo "ANDROID_DEBUG_APK_BUILD=SKIPPED_ANDROID_SDK_UNAVAILABLE"
fi

test -s build/web/index.html
printf 'LINGO_FLUTTER_WEB_PREVIEW_BUILD=PASS\n'
printf 'FIREBASE_BACKEND=NOT_CONFIGURED_OFFLINE_PREVIEW_ONLY\n'
