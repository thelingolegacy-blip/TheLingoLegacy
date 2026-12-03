import 'package:firebase_core/firebase_core.dart' show FirebaseOptions;

/// This source branch is staging-only. Production requires a separately
/// reviewed configuration and is intentionally not selectable from this module.
const expectedFirebaseProjectId = 'lingo-legacy-staging';

/// True only when options are complete and match the selected environment.
/// A mismatched project remains in offline preview instead of connecting.
bool hasUsableFirebaseOptions(
  FirebaseOptions options, {
  String expectedProjectId = expectedFirebaseProjectId,
}) {
  bool configured(String value) =>
      value.isNotEmpty && !value.startsWith('YOUR_');

  return configured(options.apiKey) &&
      configured(options.appId) &&
      configured(options.messagingSenderId) &&
      configured(options.projectId) &&
      options.projectId == expectedProjectId;
}
