# LINGO LEGACY — Flutter + Firebase Authentication + Supabase + Cloudflare Roadmap

> **Architecture update (2026-12-06):** [ADR-003](architecture/ADR-003-FIREBASE-AUTH-SUPABASE-POSTGRES.md) supersedes this roadmap wherever older examples assign primary application data to Firebase/Firestore. Firebase Authentication remains the sole identity provider; Supabase PostgreSQL is the intended primary application database. Firestore is not a new-write target. Existing examples below are historical until reconciled and tested.
# THE LINGO LEGACY — Flutter + Firebase + Cloudflare Roadmap

## Goal
Create a connected ecosystem where:
- the web frontends remain the public studio shell
- a Flutter app powers mobile experiences
- Firebase Authentication owns user identity and sessions
- Supabase PostgreSQL owns authoritative application data, protected by RLS
- Cloudflare secures and routes the delivery layer

## 1. Flutter application baseline

The current Flutter app is an offline-safe navigation preview with a Firebase Authentication session gate. It is not yet a connected Supabase application. Preserve the existing Firebase sign-in, account creation, password reset, email verification, and sign-out behavior.

Recommended application boundaries:
- `lib/auth/`: Firebase Authentication session and account lifecycle.
- `lib/data/`: repository interfaces and data-source adapters; no Firestore writes.
- `lib/features/`: bounded product experiences.
- `lib/core/`: environment, routing, shared design tokens and diagnostics.
- `test/`: unit, widget, repository, auth-token and authorization regression tests.

The current `cloud_firestore` dependency and tenant-scoped Firestore reference factory are historical scaffolding only. They are not an authorization boundary and must not be used for new writes. Do not remove them until a repository-wide usage inventory, tested replacement, and explicit cleanup acceptance are complete.

## 2. Identity and data integration

- Firebase Authentication is the only identity provider.
- Supabase PostgreSQL is the intended primary application database, but is not accepted for application writes until project access, schema, RLS, backups and integration tests are verified.
- Supabase Flutter must be selected against the actual Flutter/Dart toolchain and the current supported SDK release. Supabase Flutter v3 introduced breaking API changes in November 2026; do not blindly copy v2 examples or upgrade without reviewing the migration guide.
- Initialize the Supabase client with the project URL, publishable key, and an `accessToken` callback that returns the current Firebase ID token or null. Never embed a Supabase service-role or secret key in a client.
- Configure the Supabase Firebase third-party-auth integration for the verified Firebase project ID.
- Firebase ID tokens need a server-provisioned `role: authenticated` custom claim for Supabase Data API/Postgres role selection. Default Firebase tokens do not contain it. Use a supported Firebase server-side claim path; force-refresh after asynchronous claim assignment and plan a controlled backfill for existing users. Do not accept role claims from client input.
- PostgreSQL RLS must restrict each table by verified user and tenant membership. `TO authenticated` alone is not row authorization. Updates need both `USING` and `WITH CHECK` predicates.
- Cloudflare Workers may validate tokens and provide narrowly scoped server operations. They must not become a competing database or identity authority.

## 3. Cloudflare edge and delivery

Cloudflare remains the intended edge and preview delivery layer:
- Static asset caching and delivery.
- Route-based site delivery after route ownership and overlap are verified.
- DDoS protection and rate limiting.
- Worker-based, least-privilege API orchestration only where justified.

Do not change production DNS, Worker routes, Access policies, or deployment settings as part of this staging integration. Preview, staging, and production must remain separate environments with independently traceable commit and artifact provenance.

## 4. Suggested product domains

- `thelingolegacy.com` — ecosystem homepage.
- `app.thelingolegacy.com` — mobile web / Flutter web shell.
- `studio.thelingolegacy.com` — administration and production tools, behind verified access controls.
- `media.thelingolegacy.com` — shared media delivery.
- `api.thelingolegacy.com` — backend APIs, only after an authenticated API contract is accepted.

These are target roles, not confirmation that each domain or route is configured or accepted.

## 5. Release governance

Use fail-closed policies:
- No production data activation without verification logs.
- No production deployment without QA, security review, architecture acceptance and explicit authorization.
- No payments, payouts, wagering, cash-out or prize redemption in preview.
- Keep privileged credentials server-side and scoped to the minimum required capability.
- Preserve a known-good artifact, configuration snapshot, rollback procedure and auditable change record.

## 6. Completion sequence

1. Verify Firebase staging project identity and registered Web, Android and iOS app identifiers; validate build-time configuration without committing private service-account material.
2. Restore authorized Supabase database access and inventory schemas, tables, migrations, extensions, roles, grants, RLS, backups, restore evidence, region and cost.
3. Configure and verify the Firebase third-party-auth integration and server-side role-claim lifecycle.
4. Design and review the initial tenant-aware schema and RLS policies before any DDL.
5. Add the Supabase Flutter client behind a repository abstraction using Firebase ID tokens and a publishable key only.
6. Test anonymous denial, valid authenticated access, invalid/expired token denial, cross-tenant denial, role-escalation denial, token refresh and sign-out behavior.
7. Migrate one bounded, non-sensitive feature at a time. No dual-primary writes; no Firestore writes.
8. Restore reproducible GitHub CI, verify G02, and collect logs, artifacts and commit provenance.
9. Validate Cloudflare staging preview and separately test native iOS and Android builds on supported toolchains.
10. Complete security, privacy, backup/restore, performance, accessibility and product acceptance before requesting production authorization.

## 7. Current acceptance state

- Firebase Authentication: existing client flow inspected; staging project ownership and app registrations not yet independently verified.
- Supabase: project API status and database connection results conflict; database access and schema inventory remain blocked.
- Flutter integration: Supabase dependency/client not yet added; no database writes implemented.
- Firestore: current rules deny all reads and writes; existing scaffolding retained.
- Cloudflare: existing Flutter preview preserved; no deployment or production route changes made for this work.
- CI/G02: workflow startup failures prevent reproducible hosted validation; G02 remains unverified.

This roadmap is an implementation plan, not deployment or production authorization.
- no live payouts without approval
- no production data activation without verification logs
- no production deploy without QA and architecture sign-off
- all telemetry and live features remain gated until explicit approval

## 6. Completion plan

1. Connect Firebase project and security rules
2. Create Flutter app shell and theme
3. Add auth and user management
4. Add Firestore models for worlds, games, profiles, and commerce
5. Replace ad hoc static routes with Cloudflare Worker routing
6. Connect assets to CDN and optimized media delivery
7. Final QA and production sign-off

This provides the direct path from the current static web studio to a live app ecosystem with Firebase and Cloudflare in the production stack.


## 7. Independent verification record — 2026-12-07

### Passed preview and code-verification lanes
- Core static-site preview: commit `54f8719525b39f5a1fb0ed26319e8fdf3e93ec1b`; Cloudflare Pages project `lingo-storyworlds-verification-20261205`; deployment `8480f462-46e7-4ff9-8481-77b92c692cc8` completed successfully. The full Node test command and Wrangler dry-run completed; preview deployment only.
- Flutter/Firebase preview: same Core commit; Cloudflare Pages project `lingo-flutter-firebase-preview`; deployment `a88794bd-fceb-4e38-b655-bfbcf5975c61` completed successfully. The Flutter web preview build passed and 157 test cases passed. Firebase remains intentionally unconfigured; this is an offline preview, not a live Firebase integration.
- Floot LINGO Mobile Hub: TypeScript check passed; all 3 Jasmine spec files passed; all 37 example/spec files type-check clean.
- Enterprise verification: 31 tests passed, 0 failed.
- Web application: draft PR #60. Cloudflare Pages deployment `c0ebc645-d87d-45f8-81d8-9d722920d407` built successfully and deployed 1,489 preview assets. Remote HTTP smoke tests were redirected to Cloudflare Access; no Access policy was weakened. A local Wrangler smoke runner has been added and its replacement build is pending.

### Platform readiness still unverified
- Android: scaffold exists; debug build is conditional on an Android SDK being available. No signed APK/AAB, Play Console submission, or release signing has been verified.
- iOS: the repository contains a project stub, not a complete Xcode project. No macOS/Xcode build, signing, TestFlight, or App Store artifact has been verified.
- LG webOS / ThinQ: the repository contains a README only; no appinfo manifest, packaged webOS application, emulator QA, or LG submission artifact has been verified.

### Governance and production gates
- Latest Core GitHub Actions: 8 `startup_failure` runs with 0 jobs. Latest Web run: `startup_failure` with 0 jobs. No job logs or artifacts are available; the repository/account-specific cause remains unresolved.
- Core PR #766 and Web PR #60 remain draft. No current independent review has approved either head.
- Main branches were previously found without branch protection; production source/deployment SHA provenance remains incomplete.
- Production remains PROTECTED HOLD. No production Worker, route, DNS, Access policy, payment setting, branch protection, or release state was changed.

This record distinguishes successful preview/code checks from native-platform, backend, governance, and production acceptance. A preview build is not a production release.
