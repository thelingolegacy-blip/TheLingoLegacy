#!/usr/bin/env bash
set -Eeuo pipefail

# Keep Pages logs actionable even when the provider caps captured build output.
LOG_FILE="${TMPDIR:-/tmp}/lingo-flutter-preview-build.log"
exec 3>&1 4>&2
: > "$LOG_FILE"
exec >"$LOG_FILE" 2>&1
finish_preview_build() {
  local status=$?
  trap - EXIT
  if [[ "$status" -eq 0 ]]; then
    printf 'LINGO_FLUTTER_BUILD_LOG_TAIL=SUCCESS\n' >&3
    tail -n 40 "$LOG_FILE" >&3
  else
    printf 'LINGO_FLUTTER_BUILD_LOG_TAIL=FAILURE exit=%s\n' "$status" >&3
    tail -n 500 "$LOG_FILE" >&3
  fi
  exit "$status"
}
trap finish_preview_build EXIT

echo "SKIP_DEPENDENCY_INSTALL=${SKIP_DEPENDENCY_INSTALL:-unset}"

# Verify this script parses before starting any preview work.
bash -n "$0"

# Fail fast on platform readiness and release-boundary regressions before Flutter setup.
npm test
node scripts/verify-flutter-firebase.mjs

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

# The repository intentionally omits Gradle wrapper binaries. When an Android
# SDK is available, generate wrappers in a disposable Flutter project and copy
# only the wrapper scripts/JAR; never regenerate or overwrite the app scaffold.
SDK_ROOT="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
echo "JAVA_BIN=$(command -v java || true)"
echo "ANDROID_SDK_ROOT=${SDK_ROOT:-unset}"
ANDROID_WRAPPER_READY=false
if command -v java >/dev/null 2>&1 \
  && [ -n "$SDK_ROOT" ] \
  && [ -d "$SDK_ROOT/platforms/android-36" ] \
  && [ -d "$SDK_ROOT/build-tools/36.0.0" ]; then
  if [[ -x android/gradlew && -s android/gradle/wrapper/gradle-wrapper.jar ]]; then
    ANDROID_WRAPPER_READY=true
  else
    WRAPPER_ROOT="/tmp/lingo-android-wrapper"
    rm -rf "$WRAPPER_ROOT"
    if flutter create --platforms=android --no-pub --project-name lingo_legacy --org com.thelingolegacy "$WRAPPER_ROOT"; then
      if [[ -f "$WRAPPER_ROOT/android/gradlew" && -f "$WRAPPER_ROOT/android/gradlew.bat" && -s "$WRAPPER_ROOT/android/gradle/wrapper/gradle-wrapper.jar" ]]; then
        mkdir -p android/gradle/wrapper
        if cp "$WRAPPER_ROOT/android/gradlew" android/gradlew && cp "$WRAPPER_ROOT/android/gradlew.bat" android/gradlew.bat && cp "$WRAPPER_ROOT/android/gradle/wrapper/gradle-wrapper.jar" android/gradle/wrapper/gradle-wrapper.jar && chmod +x android/gradlew && [[ -x android/gradlew && -s android/gradle/wrapper/gradle-wrapper.jar ]]; then
          ANDROID_WRAPPER_READY=true
        else
          echo "ANDROID_WRAPPER_GENERATION=FAIL_COPY"
        fi
      else
        echo "ANDROID_WRAPPER_GENERATION=FAIL_TEMPLATE_OUTPUT_MISSING"
      fi
    else
      echo "ANDROID_WRAPPER_GENERATION=FAIL_FLUTTER_CREATE"
    fi
  fi
fi

# Flutter's default template creates an unrelated sample widget test. Remove
# only that known generated sample; repository-authored tests are preserved.
if [[ -f test/widget_test.dart ]] && grep -q "package:material_ui/material_ui.dart" test/widget_test.dart; then
  rm test/widget_test.dart
fi

flutter pub get
for format_file in lib/features/lingo_tv/lingo_tv_hub.dart lib/main.dart test/features/lingo_tv/lingo_tv_hub_test.dart; do
  printf 'DART_FORMAT_BEGIN=%s\\n' "$format_file"
  dart format --output=show "$format_file"
  printf 'DART_FORMAT_END=%s\\n' "$format_file"
done
dart format lib test
flutter analyze --no-fatal-infos lib test
flutter test
flutter build web --release --no-wasm-dry-run

# Attempt a debug-only Android build when the preview image has the required SDK.
# Release signing and store artifacts remain disabled.
echo "ANDROID_DEBUG_BUILD_POLICY=SDK_GATED_DEBUG_ONLY_LICENSE_PREACCEPTED_TIMEOUT_480S"
if command -v java >/dev/null 2>&1 \
  && [ -n "$SDK_ROOT" ] \
  && [ -d "$SDK_ROOT/platforms/android-36" ] \
  && [ -d "$SDK_ROOT/build-tools/36.0.0" ]; then
  if [[ "$ANDROID_WRAPPER_READY" != "true" ]]; then
    echo "ANDROID_DEBUG_APK_BUILD=SKIPPED_GRADLE_WRAPPER_UNAVAILABLE"
  elif [ ! -f "$SDK_ROOT/licenses/android-sdk-license" ]; then
    echo "ANDROID_DEBUG_APK_BUILD=SKIPPED_ANDROID_LICENSE_NOT_ACCEPTED"
  elif ! command -v timeout >/dev/null 2>&1; then
    echo "ANDROID_DEBUG_APK_BUILD=SKIPPED_TIMEOUT_UTILITY_UNAVAILABLE"
  elif ! grep -q 'compileSdk = 36' android/app/build.gradle.kts \
    || ! grep -q 'minSdk = 21' android/app/build.gradle.kts \
    || ! grep -q 'targetSdk = 36' android/app/build.gradle.kts; then
    echo "ANDROID_DEBUG_APK_BUILD=SKIPPED_ANDROID_SCAFFOLD_DRIFT"
  elif timeout 480 flutter build apk --debug --no-pub; then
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
