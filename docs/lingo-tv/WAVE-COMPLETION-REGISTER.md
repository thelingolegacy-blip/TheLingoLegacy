# LINGO TV + AITV Community Hub — Wave completion register

**Branch:** feat/lingo-tv-aitv-day-zero-foundation  
**Pull request:** #812 (draft)  
**Disposition:** staging implementation candidate; not release-ready  
**Governing sequence:** Preserve → Repair → Verify → Accept → Authorize → Release

| Wave | Workstream | Current disposition | Evidence still required |
|---|---|---|---|
| 1 | Flutter dual-screen UI | IMPLEMENTED / UNVERIFIED | Flutter format, analyzer, widget tests, browser and device checks on current head |
| 2 | TV and Community Hub APIs | IMPLEMENTED / UNVERIFIED | Current-head Worker tests, typed API contract tests, staging integration probes |
| 3 | LingoBus real-time messaging | CLIENT TRANSPORT IMPLEMENTED / SERVER BLOCKED | Authenticated ticket issuance, one-time ticket consumption, /bus Durable Object route, schema validation, origin/rate controls, reconnect tests |
| 4 | Creator rotation and monetization | PARTIAL / BLOCKED | HLS ingest/transcode/player delivery, idempotent reservation/release, delivery acknowledgement, authoritative virtual-credit ledger; Stripe remains disabled |
| 5 | LINGO ID and membership | PARTIAL / BLOCKED | Verified identity gateway, token audience/issuer validation, server-issued least-privilege scopes, shared membership/entitlement service |
| 6 | Security and autonomy | PARTIAL / UNVERIFIED | Independent review of G01–G05, media safety, C2PA/rights review, moderation, audit and abuse controls |
| 7 | Disaster recovery | NOT IMPLEMENTED | Complete backup inventory, scheduled backup, integrity/retention checks, restore drill and independent evidence |
| 8 | Release readiness | BLOCKED | Exact-head CI evidence, independent acceptance, rollback evidence, human authorization; G02 remains protected |

## Delivered source in this branch

- Flutter screen entrypoint: lib/screens/lingo_tv_hub_screen.dart.
- Feature UI: lib/features/lingo_tv/lingo_tv_hub.dart.
- Typed models: lib/features/lingo_tv/lingo_tv_models.dart.
- HTTP client: lib/features/lingo_tv/lingo_tv_api_client.dart.
- Ticket-gated WebSocket client: lib/features/lingo_tv/lingo_bus_service.dart.
- Worker API candidate: cloudflare/lingo-tv/worker.mjs.
- D1 schema: migrations/0002_lingo_tv_network.sql.
- Flutter, API, Worker, and LingoBus tests under test/features/lingo_tv and cloudflare/lingo-tv.

## Safety properties retained

- The Worker remains staging-only and locked by default.
- Channel directory and approved Community Hub feed are read-only in the Flutter client.
- Broadcast reservation is now POST-only and requires the tv:playback:claim identity scope. GET returns 405.
- Firebase Authentication provides a token source only; it does not grant LINGO ID scopes or membership entitlements.
- Creator uploads/submissions, votes, boosts, moderation actions, cash-value functionality, paid rotation, sponsored ad activation, Stripe fulfillment, and live playback are not enabled.
- No remote D1 migration, R2 mutation, provider secret, DNS, production route, deployment, or release action is included.
- No backup or restoration success is claimed.

## Validation record

The available execution environment has Node.js but no Flutter or Dart executable. Flutter package resolution, lockfile generation, Dart formatting, analysis, widget tests, Web/iOS/Android builds, and device acceptance therefore remain unverified. No current-head GitHub Actions run or artifact was returned by the workflow lookup.

Required next checks on a Flutter 3.50.0 / Dart 3.14.0 runner:

    flutter pub get
    dart format lib/features/lingo_tv lib/screens test/features/lingo_tv
    flutter analyze
    flutter test test/features/lingo_tv
    flutter build web --release

Then run the Node Worker suite and migration validation in an isolated staging test environment. Do not apply migration 0002 remotely or enable the staging Worker until its separately approved bindings and identity service are verified.

**Release decision:** NOT ACCEPTED. G02 remains FAIL / UNVERIFIED. No production authorization is granted by this register.
