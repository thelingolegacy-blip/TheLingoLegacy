# LINGO TV + AITV Community Hub — Integration Contract

Status: **Flutter client foundation committed to an isolated feature branch; backend integration and release acceptance remain pending.**

## Architecture decision

The canonical production runtime remains the existing Cloudflare Worker `thelingolegacyv-5` with `worker.js` and `wrangler.jsonc`, plus the existing Next.js/React/TypeScript application architecture documented in the repository README. This Flutter TV/Hub surface is an additive cross-platform client implementation. It does not replace the current production site, Worker, routing, identity provider, or deployment pipeline.

## API contract

The isolated server handler candidate lives in `src/tv-community-hub/` and is not wired to the production Worker.

The versioned endpoint, payload, authorization, idempotency, realtime-ticket, error, and G05 contract is maintained in [LINGO TV + AITV Community Hub API Contract v1](lingo-tv-community-hub-api-contract-v1.md). It is a proposal for review, not a deployed Worker or live endpoint.

## Persistence and identity authority

The accepted repository decision in `docs/architecture/ADR-003-FIREBASE-AUTH-SUPABASE-POSTGRES.md` governs this integration:

- Firebase Authentication is the sole user identity provider. LINGO ID is the product/account and entitlement namespace, with server-side SAAAE authorization; do not introduce a second credential store.
- Supabase PostgreSQL is the authoritative relational application database for channels, schedules, creator submissions, votes, moderation, and audit records once its database access, schema, RLS, backups, and restore posture are verified.
- The current Supabase management API reports ACTIVE_HEALTHY (PostgreSQL 17.6.1, us-west-2), but direct table/migration/extension inspection timed out and the project issue checks reported security, performance, and health checks unavailable with a hibernation notice. Therefore no Supabase writes, schema changes, or backend activation are accepted by this PR.
- D1 is not a competing primary database. A D1 cache/projection or operational index requires a separate bounded decision, a documented one-way synchronization direction, and reconciliation/rebuild controls. No dual-primary writes.
- `src/auth/firebase-id-token.mjs` is an existing candidate verifier and explicitly provides identity verification only. Nine focused tests now exercise its signature and core claim checks. It is not yet integrated into the TV/Hub Worker; revocation/account-state checks and SAAAE authorization are not implemented by this client PR. Every Worker endpoint must follow verified identity with SAAAE authorization and entitlement checks.
- The ADR records that Supabase's Firebase third-party-auth integration requires an approved custom-claim path for `role: 'authenticated'`; ordinary Firebase ID tokens must not be assumed to satisfy Supabase RLS automatically. Verify the selected token exchange/claim design and supported plan before enabling data access. Never expose Supabase service-role credentials to Flutter.

## Staging Firebase identity contract

The repository declares the staging Firebase project as `lingo-legacy-staging` in `lib/firebase_options.dart` and `.firebaserc`. The corresponding Firebase ID-token audience is `lingo-legacy-staging`; issuer is `https://securetoken.google.com/lingo-legacy-staging`. Platform API keys, sender ID, and app IDs are expected as build-time defines; no production Firebase identifiers or credentials are embedded in this Flutter options file. The repository declaration does not independently prove that the Firebase project, app registrations, authentication providers, or staging credentials are active.

The candidate verifier fetches signing keys from Google's secure-token JWK endpoint, respects the returned cache-control header with a 60-second to one-hour bound, refreshes a cached key set for an unknown `kid` no more than once per 60 seconds, and surfaces the signed `role` custom claim. The handler requires `role: authenticated` before accessing Supabase-backed routes and passes the verified Firebase token to the repository adapter for user-scoped RLS. Eleven isolated Node tests cover signature/claim failures, unavailable keys, key rotation, and refresh throttling (11/11 passed locally). The verifier does **not** yet check Firebase token revocation, disabled/deleted account state, session policy, or LINGO ID/SAAAE entitlements; it is not yet wired into the TV/Hub Worker.

## Toolchain baseline

The PR validation and native build workflows are pinned to Flutter **3.50.3 stable**, bundled with Dart **3.14.3** (verified source tag commit `493b58a7f990b9f69491a0116208c713946ece77`). The version pin is verified against the Flutter repository changelog, but no current PR workflow has executed its steps yet.

Vote requests carry a client-generated 128-bit cryptographically secure idempotency key in the `Idempotency-Key` header. The Worker CORS allow-header list must include `Idempotency-Key` for Flutter Web preflight requests. The client retains the key after an ambiguous transport failure and reuses it for a retry, while preventing duplicate in-flight votes for the same submission. The backend must persist and enforce this key transactionally; client-side protection is not server-side idempotency.

API responses are capped at 2 MiB before JSON decoding. The UI only permits voting on submissions marked `APPROVED`, but the backend must independently enforce moderation state, account identity, membership entitlements, and per-user vote uniqueness.

The client deliberately requires an explicit `LINGO_API_BASE_URL` build define. It has no production API default. API response streaming is capped at 2 MiB; vote idempotency keys are validated as 128-bit lowercase hexadecimal values; realtime ticket values are bounded before use. The screen suppresses stale TV/feed responses and disposes superseded video controllers. Do not point it at the production domain until a separately reviewed production integration is authorized.

## Client files

- `lib/screens/lingo_tv_hub_screen.dart` — responsive two-panel desktop / tabbed mobile UI, controller-listened playback controls, channel selection, creator feed, vote action, bounded player initialization, stale-request suppression, loading/error/retry states.
- `lib/models/lingo_tv_models.dart` — typed channel, segment, submission and feed models with strict required-field checks and safe media URL parsing.
- `lib/services/lingo_api_client.dart` — authenticated JSON API client. Firebase ID token is sent only in the HTTPS Authorization header.
- `lib/services/lingo_bus_client.dart` — WebSocket client that first requests a short-lived ticket over HTTPS; it never places a Firebase ID token in a WebSocket URL; reconnect backoff caps at 30 seconds and resets only after a 60-second stable session; the WSS endpoint must match the configured HTTPS API host/port and exact /bus path so the short-lived ticket cannot be sent to a different host; the screen validates the API origin and catches invalid realtime endpoint construction before starting the connection.
- `test/lingo_tv_models_test.dart` — model contract tests.
- `test/lingo_api_client_test.dart` — API transport, response bounds, auth header, redirect, and idempotency tests.
- `test/lingo_bus_client_test.dart` — LingoBus frame and event validation tests.
- `src/auth/firebase-id-token.test.mjs` — nine Node tests for Firebase token signature and claim validation; an isolated local Node run passed 9/9. This does not establish Worker integration, token revocation, or full CI acceptance.

## Required staging API

| Method | Path | Contract |
|---|---|---|
| GET | `/api/tv/next-segment?channel_id={id}` | Returns `{ "segment": { "id", "title", "channel_id", "description", "playback_url", "creator_name", "starts_at" } }`. |
| GET | `/api/hub/feed` | Returns `{ "submissions": [...], "generated_at": "..." }`. |
| POST | `/api/hub/votes` | Accepts `{ "submission_id": "...", "vote": "UP" }`; server authenticates user, applies per-user idempotency and eligibility, and updates vote/rotation values transactionally. |
| POST | `/api/realtime/ticket` | Accepts an authenticated Firebase ID token and returns a short-lived, single-use WebSocket ticket. |
| WS | `/bus?ticket={opaque-ticket}` | Consumes the ticket exactly once, authenticates the connection, validates message schemas, rate-limits clients and emits only authorized events. |

All API requests require a verified Firebase ID token. Backend verification must validate signature against current Firebase signing keys, `iss`, `aud`, `exp`, `sub`, project/environment, revocation policy and allowed account state. Client-side Firebase session state is not server authorization.

## Server-side invariants

1. No client-supplied vote count, boost balance, rotation weight, membership entitlement, creator identity or payment status is authoritative.
2. Vote writes must be idempotent and transactionally constrained; a unique key on (authenticated user, submission) prevents replay inflation.
3. Boost credits require an authoritative ledger debit and entitlement check. This release does not implement paid boosts or payments.
4. WebSocket tickets are short-lived, single-use, audience-bound and environment-bound. Long-lived ID tokens are never placed in URLs.
5. Durable Object admission validates ticket, origin, schema, message size, per-connection and per-user rate limits, and reconnect behavior.
6. G05 applies to effective mutations, not merely HTTP verbs. Any GET route with side effects is prohibited; method override and alternate route aliases must not bypass the lock.
7. G02 remains PROTECTED HOLD / FAIL-UNVERIFIED until real remote CI job execution, logs, artifacts and independent acceptance are available.
8. No production Worker, route, DNS, database, secret, payment or app-store mutation is part of this branch.

## Current Cloudflare resource inventory (read-only, 2026-12-12 17:58 UTC)

The deployed `thelingolegacyv-5` Worker is active, but the inspected production script exposes only its `ASSETS` resource binding; no D1, KV, or Durable Object binding is attached to this Worker. Existing domain routes (including the Hub and That's My Lingo subdomains) do not establish that TV/Hub API services are implemented behind those routes.

Account-level inventory found six existing D1 databases, each reporting **zero tables**. The only discovered Durable Object namespace is `lingo-saaae-staging_SAAAEControlSession`; no LingoBus namespace exists. The R2 bucket-list API returned Cloudflare error 10042, stating that R2 must first be enabled in the Cloudflare Dashboard. No resource was created, enabled, bound, or modified.

This inventory means there is currently no accepted TV/Hub persistence schema, media bucket, or realtime Durable Object. Do not repurpose the SAAAE ControlSession namespace or treat an empty D1 database as an approved application store. R2 activation and any new staging resources require separate cost/permission review.

## Client UI regression coverage

Flutter widget tests cover the wide dual-panel TV/Community layout, narrow-screen tab navigation, and screen disposal when no staging API origin is configured. These tests are source-only until a real Flutter runner executes them; live WebSocket reconnect/disconnect stress coverage and video-player plugin lifecycle tests remain outstanding.

## Platform readiness boundaries

| Target | Current repository evidence | Status for this feature |
|---|---|---|
| Flutter web | Existing web preview history belongs to earlier SHAs; no new preview for this PR is accepted. | UI source added; current PR build/preview unverified. |
| Android | Existing Kotlin Gradle scaffold and app ID are present; no successful APK/AAB build is evidenced. | Build unverified; release signing and store submission are not authorized. |
| iOS | No committed Xcode project at standard Flutter paths. The existing native workflow generates an ephemeral scaffold for validation. | Native build remains unverified; no IPA/archive or App Store submission. |
| LG webOS | Repository has documentation only; no app manifest/package or remote-focus navigation implementation is evidenced. | Separate TV packaging and remote-navigation implementation required; not delivered by this Flutter screen. |

The repository's `pubspec.lock` is absent. A real Flutter dependency resolution must generate and review it before reproducible application builds are accepted. Do not hand-author or fabricate a lockfile.

## Acceptance still required

- Run `flutter pub get`, `dart format`, `flutter analyze`, `flutter test`, and supported web/iOS/Android build checks in a real CI runner.
- Add API contract tests and staging Worker/D1/Durable Object implementation.
- Verify Firebase project/environment and server-side token verification.
- Verify CORS, origin policy, WebSocket ticket lifecycle, replay protection, rate limits, moderation and audit trail.
- Verify media HLS/browser compatibility and accessibility with physical-device tests.
- Complete independent G01–G05 evidence review and rollback rehearsal before any release authorization.

## Cost and platform assumptions

Free-tier quotas are ceilings, not a guarantee of zero cost or uninterrupted availability. Do not add keepalive jobs, external paid APIs, or provision new resources solely to avoid platform suspension without checking current provider policy and actual account limits. Budget circuit breakers must stop optional workloads before quota exhaustion; production secrets and billing settings remain untouched.
