# LINGO TV + AITV Community Hub — Day-Zero foundation

## Scope and status

This package is an isolated, staging-first implementation candidate. It is not connected to the production Worker entrypoint and has not been deployed. The D1 migration is not applied to any remote database. Four seed channels are deliberately PLANNED and have no fabricated HLS URLs.

## Shared LINGO Media Intake & Broadcast Gate v1.0\n\n- `cloudflare/media-intake/service.mjs`: reusable authenticated upload-session, R2 quarantine, inspection, automated safety triage, and scoped human-review API for LINGO TV, AITV, and future creator products.\n- `migrations/0003_media_intake_gate.sql`: upload sessions, media inspection evidence, moderation cases/events, immutable approval receipts, and database-enforced broadcast eligibility. Apply only after migration 0002 on an isolated staging D1 database.\n- Upload sessions are single-use, principal-bound, expire after 15 minutes, and return an opaque upload token once. The media inspector must return real integrity, malware, duration, dimensions, aspect ratio, and C2PA evidence. The moderator must return a child-safety result; automated results never grant approval.\n- A human reviewer with `media:moderate` must verify rights and approve. The immutable receipt is created only when every database-enforced gate passes. C2PA `UNSUPPORTED` is recorded as such in inspection evidence and is not represented as verified.\n\n## Components

- `migrations/0002_lingo_tv_network.sql`: D1 schema for channels, quarantined assets, submissions, gated rotation, sponsored campaigns, community posts/votes/boost ledger, broadcast claims, delivery events, idempotency, and append-only audit.
- `cloudflare/lingo-tv/worker.mjs`: API candidate with fail-closed staging lock, identity service binding contract, bounded MP4/WebM uploads to R2 quarantine, ownership checks, pending-review submissions, approved-only feed, and a Durable Object scheduler.
- `cloudflare/lingo-tv/worker.test.mjs`: pure helper and fail-closed tests.
- `lib/features/lingo_tv/lingo_tv_hub.dart`: Flutter dual-tab preview, linked from the Universe Hub; creator upload and boost controls remain disabled.

## Required staging bindings

Configure only in a separate staging Worker after reviewing this contract:

- `DB`: D1 database containing migration 0002.
- `MEDIA_BUCKET`: private R2 quarantine bucket; do not expose a public bucket URL.
- `GOVERNANCE_GATE`: authoritative governance service binding; every request must be explicitly authorized for the staging media-intake resource and must confirm the emergency lock is off. A local Worker variable alone is insufficient.\n- `IDENTITY_GATE`: authenticated identity service binding.\n- `MEDIA_INSPECTOR`: isolated media inspection service; must return actual media metadata and integrity evidence.\n- `CONTENT_MODERATOR`: child-safety and content triage service; automated triage cannot approve content. Both inspection and moderation services must have narrowly scoped read access to the same private staging R2 quarantine bucket (or an equivalent authenticated object-read adapter), and must verify the supplied object key and SHA-256 before processing.\n\n### Media service contracts\n\n- `MEDIA_INSPECTOR` receives `asset_id`, `object_key`, declared media type/length, and expected SHA-256. It must independently read the quarantined object and return `detected_media_type`, `byte_length`, `sha256`, `integrity_status`, `malware_status`, `duration_seconds`, `width`, `height`, `aspect_ratio`, `c2pa_status`, `c2pa_manifest_hash` (only for a real verified manifest), and `inspector_version`.\n- `CONTENT_MODERATOR` receives the asset identity, private object key, and inspection result. It must independently inspect the media and return `status` (`SAFE`, `REVIEW_REQUIRED`, or `BLOCKED`) plus `child_safety_status` (`CLEAR`, `BLOCKED`, or `UNVERIFIED`). Missing/failed results are fail-closed. Automated moderation is triage only. It must implement POST `/v1/resolve` and return an active principal and scopes. This adapter is not yet connected to LINGO ID.
- `BROADCAST_COORDINATOR`: Durable Object namespace bound to `BroadcastCoordinator`.
- Vars: `DEPLOYMENT_ENV=staging`, `TV_NETWORK_ENABLED=false` until staging approvals, and `EMERGENCY_LOCK=true` by default.

Do not bind production D1/R2, production routes, Stripe secrets, or production identity to this candidate. No live payment support is implemented.

## API contract

- `GET /api/tv/channels`: channel inventory.
- `POST /api/media-intake/sessions`: create a principal-bound, expiring, single-use upload session.\n- `PUT /api/media-intake/sessions/:id/content`: upload MP4/WebM bytes to private R2 quarantine; requires the session token and all inspector/moderator service checks.\n- `GET /api/media-intake/review-queue`: scoped human-review queue.\n- `POST /api/media-intake/cases/:id/decision`: scoped approve/reject/escalate action; approval requires verified rights and every inspection/child-safety gate.\n- `GET /api/media-intake/assets/:id`: owner-only moderation and receipt status.\n- `POST /api/tv/uploads`: disabled (410); the legacy direct-upload path cannot bypass the shared intake pipeline.
- `POST /api/tv/submissions`: owner-bound submission to PENDING_REVIEW.
- `POST /api/tv/delivery`: service-authorized delivery acknowledgement; records one delivery event and decrements one eligible play only after acknowledgement.
- `GET /api/hub/feed`: approved-only community feed.
- `GET /api/tv/next-segment?channel=<slug-id>`: serialized reservation of approved content; no public playback URL is returned until a separately reviewed media-delivery adapter exists.
- `POST /api/hub/boost`: intentionally disabled pending authoritative virtual-credit ledger integration.
- `POST /api/webhooks/stripe`: intentionally disabled; no live payments or paid airtime.

## Important non-claims / next adapters

- MP4/WebM signature validation is not full media decoding, virus scanning, duration/aspect-ratio inspection, C2PA validation, copyright clearance, or child-safety moderation.
- The identity service binding is a contract only; LINGO ID integration must be implemented and verified before enabling uploads.
- The Durable Object schedules a single content reservation per channel; HLS ingest/transcoding, player delivery, and 24/7 continuity are not implemented. Delivery acknowledgement is an API contract only until a trusted player/delivery service is connected.
- Sponsored campaign schema is present, but ad selection, impression reservation/delivery, impression billing, Stripe webhook verification, paid rotation, refunds, and sponsor campaign activation are not implemented.
- Community voting/boosting write routes are not enabled; virtual-credit ledger integration and anti-abuse controls remain required.
- Flutter UI is a preview-only dual-tab shell; authenticated upload/feed wiring and playback are not connected.
- Never change production routes or activate this package through this PR.

## Staging configuration template

Copy `wrangler.staging.example.json` to a separately named staging config after provisioning the dedicated staging resources. Replace the D1 ID and identity service name with verified staging resource identifiers. Keep `TV_NETWORK_ENABLED=false` and `EMERGENCY_LOCK=true` until the staging approval record is complete.

Run Node tests with `npm run test:media-intake`. The media-intake routes remain disabled by default (`MEDIA_INTAKE_ENABLED=false`).\n\nRun the configuration guard before any staging deployment:

```bash
node cloudflare/lingo-tv/verify-staging-config.mjs cloudflare/lingo-tv/wrangler.staging.json
```

The governance binding must return an explicit staging authorization (`authorized=true`, `emergencyLock=false`, `environment=staging`); missing, stale, denied, or malformed responses fail closed.\n\nThe example intentionally contains placeholders and must fail the guard until real staging identifiers are supplied. It has no custom routes and must never be used to target the production Worker.
