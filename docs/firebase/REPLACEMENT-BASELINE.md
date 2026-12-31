# Firebase replacement baseline

Status: historical Firebase integration baseline; superseded for application-data ownership by [ADR-003](../architecture/ADR-003-FIREBASE-AUTH-SUPABASE-POSTGRES.md). No provider deployment is implied.

## Current architecture decision

Firebase Authentication is the sole identity provider. Supabase PostgreSQL is the intended primary application database, subject to database access, schema, RLS, backup/restore, and integration acceptance. Cloud Firestore is not an application-data authority; its current deny-all rules remain in place. Do not add Firestore writes or migrate/remove its scaffolding until a tested migration and removal plan is reviewed. Firebase ancillary services may be enabled only for a distinct approved capability.

## Included

- `firebase.json` declares Firestore rules and index files plus a local Firestore emulator port.
- `firestore.rules` denies all reads and writes until authenticated, tenant-scoped policies are implemented and tested.
- `firestore.indexes.json` is an explicit empty manifest.
- `lib/firebase_options.dart` selects the literal project ID `lingo-legacy-staging` and requires Web/Android/iOS API key and app ID values plus a messaging sender ID through build-time `--dart-define` values. These values are absent from the checked-in source; no live project/app registration was verified.
- `lib/firebase/firebase_configuration.dart` rejects incomplete options and any project ID other than `lingo-legacy-staging`, preserving the offline-preview fallback.
- `.firebaserc` leaves CLI projects unbound; Flutter source pins `lingo-legacy-staging`; this is source configuration, not proof of remote project ownership, app registration, access, or deployed configuration.
- `firebase.json` still declares Firestore rules/indexes and a local emulator port. The current rules deny all reads and writes. This is retained legacy scaffolding, not a selected application database.

## Flutter integration sequence

1. **Existing identity flow inspected:** Firebase Core/Auth dependencies and the Firebase session gate are present. Email/password sign-in, account creation, password reset, email verification, and sign-out are implemented in the Flutter client source.
2. **Offline preview inspected:** incomplete Firebase build-time configuration or a project mismatch keeps the app in offline preview. Actual Firebase project ownership and registered platform app IDs remain unverified.
3. **Legacy Firestore scaffolding retained:** `cloud_firestore`, `firebase.json`, and the tenant-scoped reference factory remain in source. Firestore rules deny all reads and writes. The reference factory only constructs paths; it is not authorization.
4. **Supabase integration not yet implemented:** the current `pubspec.yaml` does not declare `supabase_flutter`; no Supabase client, repository adapter, schema, migration, or database write path is present.
5. Verify the existing Supabase project and restore read-only database inspection access before schema design or client integration. Inventory tables, migrations, extensions, roles, grants, RLS, backups, restore evidence, region and cost.
6. Configure the official Firebase third-party-auth integration for the verified Firebase project. Ensure all users receive the server-provisioned `role: authenticated` custom claim. Default Firebase ID tokens do not include this claim. Use a supported server-side provisioning path, force-refresh asynchronous claim updates, and plan a controlled existing-user backfill.
7. Select a compatible `supabase_flutter` release against the actual Flutter/Dart toolchain. Supabase Flutter v3 introduced breaking API changes in November 2026; review its migration guidance before selecting a version. Use the Firebase ID token via the Supabase client's `accessToken` callback and a publishable key only.
8. Design tenant-aware tables and RLS before DDL. Test anonymous denial, invalid/expired token denial, authenticated access, cross-tenant denial, role-escalation denial, token refresh, and sign-out.
9. Migrate one bounded, non-sensitive feature behind a repository abstraction only after staging gates pass. No dual-primary writes and no new Firestore writes.
10. Preserve Firestore deny-all rules and scaffolding until a repository-wide usage inventory, replacement tests, and explicit cleanup acceptance are complete.

## Deliberately not included

- No Firebase project creation/deletion or remote data migration.
- No actual API keys, app IDs, service-account files, or production project identifiers.
- No Hosting deployment target or publish command; existing Hosting safeguards and Cloudflare route ownership must be reconciled separately.
- No live account or wallet writes.

## Activation gates

Confirm the intended Firebase project ID and environment ownership; register the actual Flutter app IDs; generate configuration using the approved FlutterFire workflow; validate emulator rules and CI; complete security review; and obtain explicit release approval before remote deployment. This branch is a reviewable replacement only. Merge and deployment remain blocked pending review and evidence.
\n## Current validation status\n\nThe latest commit has no completed GitHub Actions jobs or artifacts. The four associated workflow runs ended with `startup_failure`; therefore dependency resolution, Flutter analysis, tests, and emulator rules are not verified. A local Flutter/Dart toolchain was not available in the execution environment. Do not interpret a successful file write or pull request creation as a passing build.\n