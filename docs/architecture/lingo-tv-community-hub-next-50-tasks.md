# LINGO TV + AITV Community Hub — Next 50 Execution Tasks

**Workstream:** PR #816 — Flutter TV + Community Hub client and staging service
**Execution branch:** `feature/lingo-tv-community-hub-foundation-20261212`
**Control state:** PROTECTED HOLD; G02 FAIL/UNVERIFIED; G05 fail-closed; HUMAN_AUTHORIZE withheld.

**Latest client code/test head:** `9b4feab4b579eac842079f7c577f3b3b275e377f` (realtime ticket scope/origin assertions); latest UI code change `56c7aeafda82bb15f763ccc7008eb41892b1a63b`; latest realtime client change `438042caa7166c7f9f2bd30fd2dbc7957fb5ac71`.  
**Latest security implementation SHA:** `1706254b7b8f115464887508c80018bb4f180f76`.  
**Latest exact-head evidence:** PR #816 on SHA `9b4feab4b579eac842079f7c577f3b3b275e377f`: Hosted Runner Admission Smoke `49010910017`, Flutter validation `49010910045`, and isolated runner probe `49010910011`. Raw jobs show zero steps and `runner_id: 0` with empty runner names across the inspected jobs. No current Dart/Flutter or Node test result from executed steps is established.
**Scope:** Staging and review only. This plan does not authorize production deployment, DNS/routing changes, payment activation, production database mutation, paid provisioning, app-store submission, or PR merge.

## G01 repository protection observation

Read-only GitHub inspection on 2026-12-12 found:
- Core `main` reports `protected: false`; its active repository ruleset `Lingo - protect main` currently enforces deletion protection, non-fast-forward protection, and Copilot code review only. It does not list a pull-request requirement, required status checks, or approval-count rules.
- Web `main` and Enterprise `main` also report `protected: false`. The connected GitHub API returns HTTP 403 for ruleset enumeration on those private repositories because the account plan does not expose that API; their ruleset state is therefore unverified, not assumed absent.
- No repository settings were changed. The current connector exposes ruleset reads but no ruleset mutation operation. Owner/admin configuration and exact required-check names must be settled before G01 acceptance.

## Status semantics

- **Implemented—unverified:** source change exists, but no successful remote validation evidence yet.
- **Observed:** evidence was retrieved, but it is not acceptance.
- **Open:** work remains.
- **Blocked:** must not proceed until the stated prerequisite is met.

## Wave A — Preserve, baseline, and CI evidence (01–08)

1. **Observed** — Re-fetch PR #816 metadata, base SHA, head SHA, and draft state before further edits.
2. **Observed** — Confirm PR #816 remains isolated from `main` and is not merged.
3. **Implemented—unverified** — Remove the duplicate API-origin guard in `LingoApiClient`.
4. **Implemented—unverified** — Require HTTPS and reject userinfo, query, and fragment in the configured API origin.
5. **Implemented—unverified** — Add a test proving plaintext HTTP is rejected before credentials are requested or transmitted.
6. **Observed** — Inspect PR #816 workflow runs and job execution records across the latest source commits, including Flutter, CI validation, hosted-runner probe, UI smoke, Forge baseline, and offline preview.
7. **Observed** — Latest exact-head workflows on `bc67b501e0f9c1e657135c513be07d88afdb8d6d` still fail before executing steps. Isolated runner job `150739554135`, Flutter validation jobs `150739554407` / `150739554668` / `150739554697`, and Node/Python CI jobs `150739554068` / `150739554232` / `150739554284` have null/empty step records; no runner execution evidence is available.
8. **Observed** — Latest Flutter run `49007845379` and isolated runner run `49007845352` produced no executed steps or usable logs/artifacts. No source test failure or pass is established. Exact GitHub-side admission cause and billing/runner reason remain unavailable through the current read-only connection.

**Wave exit:** CI runner execution must be demonstrated by non-empty steps, readable logs, and exact-SHA evidence. No bypass or weakened gate is permitted.

## Wave B — CI recovery and reproducible client validation (09–15)

9. **Observed—likely repository-wide** — Multiple unrelated workflows (Flutter, Forge, Node/Python validation, UI smoke, and runner probe) show jobs with zero executed steps; the exact platform-side cause remains unproven.
10. **Observed** — Inspected the Flutter validation workflow: pull-request path filters, read-only contents permission, and explicit job definitions are present.
11. **Observed** — Flutter source validation uses GitHub-hosted `ubuntu-latest`; native lanes use GitHub-hosted `macos-15` and `ubuntu-latest`, not the quarantined self-hosted G02 runner.
12. **Observed** — Existing Flutter and native workflow checkout steps fetch `${GITHUB_SHA}` and assert the checked-out HEAD equals that exact SHA.
13. **Implemented—unverified** — Pin Flutter validation, preview, Firebase integrity, and reusable native build workflows to official Flutter 3.50.3 stable / Dart 3.14.3 and verify exact SDK source commit `493b58a7f990b9f69491a0116208c713946ece77`. The tag and commit are confirmed by the official Flutter Git mirror; CI execution remains blocked before steps.
14. **Blocked** — Run dependency resolution, formatter check, static analysis, and unit tests after GitHub-hosted jobs execute; current attempts stop before steps. The current execution container has Node.js 22.16.0 but no Flutter or Dart binary. `pubspec.lock` is not present in the branch.
15. **Blocked** — Restore hosted runner admission, run `flutter pub get`, commit the resolved `pubspec.lock`, commit the actual iOS Xcode project and Android Gradle wrapper (currently generated ephemerally by the native preparation workflow), then retain raw logs, job summaries, test output, toolchain versions, and checksums. Current native workflow summaries explicitly classify the untracked lockfile as blocked; pre-step failures produce no artifacts.

## Wave C — Client contract hardening (16–22)

16. **Implemented—unverified** — API origin validation requires HTTPS, a non-empty host, origin-only path, and rejects userinfo/query/fragment; authenticated redirects are disabled; response bodies are streamed with a 2 MiB hard cap before JSON decoding; TV channel IDs and submission IDs are bounded. Dart execution remains blocked.
17. **Implemented—unverified** — API send and response-body collection have 15-second timeouts with user-safe timeout errors.
18. **Implemented—unverified** — API responses that require JSON enforce the JSON content type; authenticated redirects are refused; malformed response objects fail closed.
19. **Implemented—unverified** — API test source covers HTTPS-only transport, no token leakage on invalid origin, missing-token refusal, path-prefixed origin refusal, redirect refusal, JSON content type, malformed JSON, non-success status, bounded timeout, 2 MiB response limit, idempotency header validation, and bearer-header forwarding. Node test commands include `test:firebase-token`, `test:tv-hub`, and `test:tv-hub:all`; exact-SHA GitHub jobs still fail before steps. LingoBus parser tests cover supported events, invalid types/payloads/timestamps, oversized frames, binary frames, and malformed JSON. Static inspection only; Dart tests remain unexecuted. Live server contract tests remain open.
20. **Implemented—unverified (client only)** — Generate a cryptographically secure 128-bit idempotency key per logical vote and send it in `Idempotency-Key`; backend persistence/replay enforcement remains open.
21. **Implemented—unverified (client only)** — Prevent duplicate in-flight votes per submission and retain the same idempotency key after ambiguous network failure so retries can be safely deduplicated by the future server.
22. **Partially implemented—unverified** — Added Flutter widget tests for wide dual-panel layout, narrow tab navigation, and clean disposal without a configured API origin. API origin validation rejects path-prefixed base URLs before requesting credentials. Video initialization now has a 20-second timeout, stale channel requests are discarded, and replaced controllers are disposed. Player timeout/disposal and live WebSocket reconnect/disconnect stress tests remain unexecuted.

## Wave D — Identity, membership, and authorization (23–29)

23. **Observed—direction accepted** — ADR-003 names Firebase Authentication as the sole user identity provider; LINGO ID remains the product/account and entitlement namespace with server-side SAAAE authorization, not a second credential store. Current Supabase docs confirm hosted Firebase Third-Party Auth is supported when the Firebase project is registered and signed tokens carry the server-assigned `role: authenticated` claim.
24. **Partially implemented—unverified** — Repository staging config declares Firebase project ID `lingo-legacy-staging` in `lib/firebase_options.dart` and `.firebaserc`; API keys, sender ID, and platform app IDs are required as `LINGO_FIREBASE_*` build-time defines and are not present in source. Expected token issuer is `https://securetoken.google.com/lingo-legacy-staging` and audience is `lingo-legacy-staging`. This is repository configuration, not independent proof that the Firebase project/app registrations or Supabase third-party integration are active. Supabase requires a server-assigned `role: authenticated` custom claim. Firebase Cloud Functions deployment requires Blaze; blocking functions require Identity Platform, so these provisioning paths are blocked under a strict no-billing/Spark-only constraint unless the owner separately approves plan/credential changes. A trusted Admin SDK path remains design-only.
25. **Partially implemented—unverified** — Existing `src/auth/firebase-id-token.mjs` verifies RS256 signature, issuer, audience, expiry, subject, issued-at, and auth-time against a configured project; it now surfaces the signed `role` claim and refreshes rotated keys with a 60-second unknown-key throttle. Twelve focused tests are in the Node suite, including role-claim presence/absence and key rotation; only the earlier 11-test version has a local 11/11 run record. Latest source changes remain unexecuted in remote CI. Worker integration, verified staging binding, revocation/account-state checks, and independent security review remain open. This local test does not replace exact-SHA GitHub CI.
26. **Open** — Define account-state and session-revocation behavior for disabled, suspended, or deleted accounts.
27. **Open** — Resolve Free, PLUS, LegacyXclub BLACK, and SOVEREIGN entitlements from a trusted server-side source.
28. **Open** — Enforce entitlement checks for creator submission, voting, moderation, and any future premium functionality.
29. **Partially implemented—unverified** — Twelve token-verifier tests now cover valid signature, invalid signature, wrong issuer/audience, expiry, future issue time, unsupported algorithm, malformed token, invalid project ID, key-fetch failure, key rotation, refresh throttling, and missing-role surfacing. SAAAE denial, revoked/disabled account, entitlement, and privilege-escalation integration tests remain open.

## Wave E — Staging API and D1 data model (30–36)

30. **Partially implemented—unverified** — Additive API contract plus isolated dependency-injected Worker handler now exist in `src/tv-community-hub/handler.mjs`, with 24 Node test cases. The handler is not wired into `worker.js`, has no Supabase adapter or staging binding, and is not deployed. Its 23 Node test cases are included in the repository's main `npm test` script and focused `test:tv-hub` / `test:tv-hub:all` commands; execution remains blocked by runner admission.
31. **Blocked** — Supabase PostgreSQL remains the authoritative relational application database. Read-only Cloudflare inventory found seven D1 databases (`My-binding`, `asklingo-v2-staging-isolated-20261130`, `asklingo-v2-staging-20261122`, `lingo-game-engine-staging-20261107`, `lingo-loyalty-staging`, `world-engine-db`, and `lingo-production`), each reporting `num_tables: 0`; none is accepted as TV/Hub storage. D1 may only be a bounded projection/cache after a separate decision; no competing primary or dual-primary writes.
32. **Blocked** — No D1 schema/migrations exist in the inspected account inventory; define projection migrations only after approval and Supabase source-of-truth readiness.
33. **Partially implemented—unverified** — Handler routes and injected read adapter contract for `GET /api/tv/next-segment` exist with identity, active-account, SAAAE permission, and channel validation. Supabase adapter, accepted schema, staging binding, and live read tests remain blocked.
34. **Partially implemented—unverified** — Handler route and injected read adapter contract for `GET /api/hub/feed` exist with identity and `hub:read` authorization. Supabase query, published/approved filtering, RLS, and pagination remain blocked pending database inspection.
35. **Partially implemented—unverified** — Handler validates vote payload/idempotency key and delegates the verified Firebase UID plus verified Firebase access token to a required transactional repository adapter for user-scoped Supabase RLS. PostgreSQL transaction, uniqueness, idempotency persistence, moderation re-check, audit/outbox, RLS, and staging integration tests remain blocked.
36. **Partially implemented—unverified** — Draft PR #818 adds a fail-closed G05 gate at the canonical Worker HTTP entrypoint, covering method-agnostic mutation routes, aliases, method overrides, and encoded-path checks. It does not yet provide ecosystem-wide enforcement: other Workers, Pages Functions, Durable Objects, Supabase RPC/SQL, Firebase functions, Stripe webhooks, scheduled triggers and internal service calls remain outside this entrypoint and must independently enforce the shared gate. Follow-up source audit fixed OPTIONS preflight blocking, added `Idempotency-Key` to CORS, corrected numeric Content-Length validation, and added GET coverage for each enumerated route. CI did not execute steps, so acceptance and merge remain blocked.

## Wave F — LingoBus realtime and moderation (37–41)

37. **Partially implemented—unverified** — Handler gates ticket issuance behind G05, rate limits, binds verified UID, staging environment, `lingo-bus` audience, approved browser origin/native-app marker, allowed event scopes, and a maximum 60-second lifetime. Atomic single-use ticket store and security review remain open.
38. **Blocked** — Cloudflare inventory found only the existing SAAAE staging ControlSession namespace and no LingoBus namespace. Do not repurpose the SAAAE namespace; an isolated LingoBus DO requires a separate staging design and approval.
39. **Partially implemented—unverified (client only)** — Flutter client enforces WSS, ticket format, 64 KiB text-frame limit, event allow-list, payload shape, and timestamp validation. WSS host, port and exact /bus path are bound to the configured HTTPS API origin; path-prefixed API origins are rejected before ticket issuance, and screen setup catches invalid endpoint configuration. Reconnect backoff is capped at 30 seconds and resets only after a 60-second stable session. Tests cover cross-host, wrong-path, and path-prefixed-origin rejection; Dart execution remains blocked. Server-side origin, authorization, rate limits, replay protection, and publication remain open.
40. **Open** — Add moderation queues, reporting, creator appeals, operator audit trails, and abuse-response controls.
41. **Partially implemented—unverified** — Twenty-four isolated handler tests cover G05, identity, signed Supabase role claim, account-state, SAAAE denial, vote idempotency delegation, ticket issuance/expiry, origin, rate-limit failure, malformed/oversized payloads, and preflight. Real Durable Object replay, reconnect-storm, authorization, quota, and cross-isolate tests remain open.

## Wave G — Media, storage, and data synchronization (42–46)

42. **Open** — Define media ingest, moderation, transcoding, HLS delivery, signed playback URL, and takedown contracts.
43. **Blocked** — Cloudflare R2 API reports R2 is not enabled for the account; no bucket inventory is available. Activation requires an explicit account-level decision and cost review.
44. **Observed—decision recorded; operationally blocked** — ADR-003 establishes Supabase PostgreSQL as authoritative. Project metadata says ACTIVE_HEALTHY (PostgreSQL 17.6.1, us-west-2), but table/migration/extension inspection timed out and security/performance/health checks report unavailable because the project is hibernated. The connected organization is on the Free plan; current Supabase docs state projects may pause after seven days of low activity and can be restored for up to one year. Free Plan projects do not include automatic backups or PITR, and database backups are not available for download on that plan. Schema, RLS, backup completeness, and write readiness remain unverified; no keepalive or paid upgrade is assumed.
45. **Open** — If an edge D1 projection is approved, define one-way Supabase-to-D1 sync, conflict handling, retry/dead-letter behavior, rebuild/reconciliation, least-privilege credentials, and RLS; no dual-primary writes.
46. **Open** — Build a cost and quota circuit breaker for Worker, D1, R2, Durable Objects, Firebase, and optional Supabase workloads.

## Wave H — Recovery, acceptance, and release decision (47–50)

47. **Blocked** — Produce complete encrypted backups only after Supabase inventory and approved staging schema exist; include schema version, checksums, retention, and integrity verification.
48. **Blocked** — Perform a restore rehearsal after a verified backup and isolated staging database are available; record recovery time, recovery point, and evidence.
49. **Open** — Obtain independent G01–G05 review against the exact candidate SHA, including security, observability, rollback, and evidence completeness.
50. **Blocked** — Keep PR #816 draft and all production controls locked until G02 is proven, all gates are accepted, rollback is rehearsed, and explicit human release authorization is separately recorded.

## Dependency and platform compatibility audit — 2026-12-12

- The current toolchain pin is Flutter 3.50.3 / Dart 3.14.3. The repository's current package constraints remain older major/minor lines: firebase_core ^2.24.0, firebase_auth ^4.17.8, cloud_firestore ^4.15.8, http ^1.2.2, web_socket_channel ^3.0.1, video_player ^2.9.2, and flutter_lints ^3.0.0.
- The current FlutterFire BoM 5.2.0 lists firebase_core 5.2.0, firebase_auth 7.1.0, and cloud_firestore 7.2.0, with Dart ^3.12.0 and Flutter >=3.44.0; the pinned toolchain satisfies those minimums. Dependency upgrades still require a coordinated resolution and API/test review. Source: https://firebase.google.com/support/release-notes/flutter
- http 1.7.0, web_socket_channel 3.0.3, and flutter_lints 6.0.0 are current package releases surfaced by pub.dev. No lockfile or successful dependency resolution is present, so no package update is accepted yet. Sources: https://pub.dev/packages/http ; https://pub.dev/packages/web_socket_channel ; https://pub.dev/packages/flutter_lints
- video_player 2.14.1 includes a late-position-update-after-dispose fix and declares Android SDK 24+ / iOS 13+ support. The current Android project explicitly preserves minSdk = 21; upgrading video_player without a platform-floor decision would silently drop Android 21–23 compatibility. Keep the current constraint until the owner accepts either the existing device floor or a reviewed increase to API 24. Sources: https://pub.dev/packages/video_player/changelog ; https://pub.dev/packages/video_player
- Flutter/Dart are not installed in the current execution container, pubspec.lock is absent, and hosted runner jobs have no assigned runner. Do not fabricate a lockfile. Resolve dependencies and generate/commit the lockfile only on an actual Flutter runner, then review the full dependency diff and platform builds.

## Non-negotiable controls

- Preserve → Repair → Verify → Accept → Authorize → Release.
- OBSERVED is not PROVEN; PROVEN is not ACCEPTED; ACCEPTED is not AUTHORIZED.
- Do not change production Worker, routes, DNS, secrets, databases, payments, or app-store state in this workstream.
- Do not provision paid services or enable billing without explicit approval.
- Stripe remains out of scope for this client foundation. Any later payment work requires a separate reviewed design for signature verification, idempotency, authoritative payment-status validation, and atomic fulfillment.
- Free-tier quotas are not a zero-cost guarantee. No keepalive workaround is presumed permissible or effective.
- The current PR is a client foundation, not a completed backend or a launch-ready service.
