#!/usr/bin/env bash
set -Eeuo pipefail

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

# Flutter's default template creates an unrelated sample widget test. Remove
# only that known generated sample; repository-authored tests are preserved.
if [[ -f test/widget_test.dart ]] && grep -q "package:material_ui/material_ui.dart" test/widget_test.dart; then
  rm test/widget_test.dart
fi

flutter pub get
# Export the exact formatter output from the isolated preview environment so the
# repository can be corrected without weakening the formatting gate.
for source_file in lib/auth/firebase_entry.dart lib/data/tenant_scoped_firestore.dart lib/firebase_options.dart lib/main.dart; do
  echo "DART_FORMAT_BASE64_BEGIN:$source_file"
  dart format --output=show "$source_file" | base64 -w0
  echo
  echo "DART_FORMAT_BASE64_END:$source_file"
done
dart format --output=none --set-exit-if-changed lib test
flutter analyze --fatal-infos
flutter test
flutter build web --release --no-wasm-dry-run

test -s build/web/index.html
printf 'LINGO_FLUTTER_WEB_PREVIEW_BUILD=PASS\n'
printf 'FIREBASE_BACKEND=NOT_CONFIGURED_OFFLINE_PREVIEW_ONLY\n'
