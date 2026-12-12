# LINGO TV + AITV Community Hub — Day-Zero foundation

## Scope and status

This package is an isolated, staging-first implementation candidate. It is not connected to the production Worker entrypoint and has not been deployed. The D1 migration is not applied to any remote database. Four seed channels are deliberately PLANNED and have no fabricated HLS URLs.

## Components

- `migrations/0002_lingo_tv_network.sql`: D1 schema for channels, quarantined assets, submissions, gated rotation, sponsored campaigns, community posts/votes/boost ledger, broadcast claims, delivery events, idempotency, and append-only audit.
- `cloudflare/lingo-tv/worker.mjs`: API candidate with fail-closed staging lock, identity service binding contract, bounded MP4/WebM uploads to R2 quarantine, ownership checks, pending-review submissions, approved-only feed, and a Durable Object scheduler.
- `cloudflare/lingo-tv/worker.test.mjs`: pure helper and fail-closed tests.
- `lib/screens/lingo_tv_hub_screen.dart`: stable screen entrypoint used by the app router.\n- `lib/features/lingo_tv/lingo_tv_hub.dart`: Flutter dual-screen experience with staging channel/feed reads, retryable states, and approval-gated creator actions.\n- `lib/features/lingo_tv/lingo_tv_models.dart` and `lingo_tv_api_client.dart`: typed read-only API integration for channels and approved feed.\n- `lib/features/lingo_tv/lingo_bus_service.dart`: ticket-gated WebSocket transport client; intentionally not connected until the server-side ticket and `/bus` routes exist.\n- `docs/lingo-tv/FLUTTER-INTEGRATION.md`: app configuration, API contract, and remaining integration gates.\n- `docs/lingo-tv/WAVE-COMPLETION-REGISTER.md`: wave-by-wave implementation and release-evidence status.

## Required staging bindings

Configure only in a separate staging Worker after reviewing this contract:

- `DB`: D1 database containing migration 0002.
- `MEDIA_BUCKET`: private R2 quarantine bucket; do not expose a public bucket URL.
- `IDENTITY_GATE`: authenticated identity service binding. It must implement POST `/v1/resolve` and return an active principal and scopes. This adapter is not yet connected to LINGO ID.
- `BROADCAST_COORDINATOR`: Durable Object namespace bound to `BroadcastCoordinator`.
- Vars: `DEPLOYMENT_ENV=staging`, `TV_NETWORK_ENABLED=false` until staging approvals, and `EMERGENCY_LOCK=true` by default.

Do not bind production D1/R2, production routes, Stripe secrets, or production identity to this candidate. No live payment support is implemented.

## API contract

- `GET /api/tv/channels`: channel inventory.
- `POST /api/tv/uploads`: authenticated MP4/WebM upload to private quarantine (25 MiB max); verifies basic file signature and SHA-256; never publishes.
- `POST /api/tv/submissions`: owner-bound submission to PENDING_REVIEW.
- `POST /api/tv/delivery`: service-authorized delivery acknowledgement; records one delivery event and decrements one eligible play only after acknowledgement.
- `GET /api/hub/feed`: approved-only community feed.
- `POST /api/tv/next-segment`: authenticated, `tv:playback:claim`-scoped serialized reservation of approved content; GET is rejected with 405 because reservation mutates scheduler state. No public playback URL is returned until a separately reviewed media-delivery adapter exists.
- `POST /api/hub/boost`: intentionally disabled pending authoritative virtual-credit ledger integration.
- `POST /api/webhooks/stripe`: intentionally disabled; no live payments or paid airtime.

## Important non-claims / next adapters

- MP4/WebM signature validation is not full media decoding, virus scanning, duration/aspect-ratio inspection, C2PA validation, copyright clearance, or child-safety moderation.
- The identity service binding is a contract only; LINGO ID integration must be implemented and verified before enabling uploads.
- The Durable Object schedules a single content reservation per channel; HLS ingest/transcoding, player delivery, and 24/7 continuity are not implemented. Delivery acknowledgement is an API contract only until a trusted player/delivery service is connected.
- Sponsored campaign schema is present, but ad selection, impression reservation/delivery, impression billing, Stripe webhook verification, paid rotation, refunds, and sponsor campaign activation are not implemented.
- Community voting/boosting write routes are not enabled; virtual-credit ledger integration and anti-abuse controls remain required.
- Flutter UI reads channel and approved-feed data from the staging API when `LINGO_TV_API_BASE_URL` is configured. Firebase ID tokens are attached only for verified sessions; server-side LINGO ID scopes remain authoritative. Upload/submission and playback are not connected.\n- LingoBus client transport requires a secure, short-lived, single-use ticket; the Worker ticket endpoint and authenticated `/bus` admission are not implemented. Real-time messaging remains disabled.
- Never change production routes or activate this package through this PR.

## Staging configuration template

Copy `wrangler.staging.example.json` to a separately named staging config after provisioning the dedicated staging resources. Replace the D1 ID and identity service name with verified staging resource identifiers. Keep `TV_NETWORK_ENABLED=false` and `EMERGENCY_LOCK=true` until the staging approval record is complete.

Run the configuration guard before any staging deployment:

```bash
node cloudflare/lingo-tv/verify-staging-config.mjs cloudflare/lingo-tv/wrangler.staging.json
```

The example intentionally contains placeholders and must fail the guard until real staging identifiers are supplied. It has no custom routes and must never be used to target the production Worker.
