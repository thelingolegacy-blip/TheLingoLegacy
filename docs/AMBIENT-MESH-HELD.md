# LL-AI-AMBIENT-001 — held foundation
Date: 2026-12-28. Production: PROTECTED HOLD. No new resources, billing, routes, deployment or migrations applied.

## Reconciliation
Canonical source main 68282059798c1fc5b90017edcbcd87106a2f4424. Existing Worker is worker.js (not src/worker.ts). Existing staging migration migrations/0001_saaae_staging.sql was preserved. Existing src/ai/ask-lingo-facade.mjs deliberately returns disabled; do not replace it or change production config. Existing asklingo-v2-staging Worker and two asklingo-v2 staging D1 databases were inventoried read-only. Existing asklingo v2 feature branches and G02 recovery/repair branch package manifests were inspected; full branch reconciliation is still required before integration. The ambient SQL belongs to an isolated staging database only, not the main migration directory.

## Local verification
Run with Node 22.13+ (tested Node 24.24.0; node:sqlite used solely in test harness):
```
node --test scripts/ambient/ambient-mesh.test.mjs
for f in src/ai/ambient/*.mjs scripts/ambient/*.mjs; do node --check "$f"; done
```
No dependencies, internet, provider calls or Cloudflare bindings are needed. Tests exercise in-memory SQLite, not live D1 or Workers. Test files deliberately avoid the root Node >=20 test glob.

## Scope / security
- SEC-001/002/003: status lookup owner or 256-bit token digest; authenticated owner comes from injected verified identity adapter, never client input. Integration with existing Firebase verifier still required.
- SEC-004/005/006: registry advertises paired encrypted transport and privacy mask, no plaintext endpoint; HMAC verifies fields and TTL with injected atomic nonce store. Actual device pairing, transport, replay store integration and delivery are not implemented.
- SEC-007/008/009: explicit apex origin, client-only input ref, bounded streamed JSON and shared database rate bucket; real edge provenance, retention scheduling, gateway connection, rate-policy review pending.
- SEC-010/011/012: expiration check + cleanup, paid modes rejected, atomic D1 outbox contract, retry on send failure and idempotent metadata acknowledgement. Queue acknowledgement never claims audio processing or job completion. Real queue and bindings unverified.
- Local routing requires actual adapter; BYOK explicitly requires cost consent and is never called by edge. No managed provider fallback. Export contract rejects absent MP3 and timestamps; it is not a speech encoder and does not validate an entire MP3 stream. Web Speech is not a downloadable audio encoder.
- Offline pack integrity and cached freshness checks are implemented; template is intentionally offline_ready=false. Real signed source provenance, map tiles, geofence polygons, airspace boundary distance, live ADS-B, GPS/IMU, camera classification, local durable checkpoint log and airplane-mode device tests are outstanding. No flight authorization is inferred. Vehicle overlays disabled by default.
- Screen registry is conservative; physical pairing, consent, per-device key storage, foreground wake-word detector, privacy-aware presentation and iOS/Android/macOS/LG TV acceptance are outstanding.
- Existing production Worker serves a broad asset directory; review restricted static paths before any integration. Keep endpoints unregistered until authorization and release gates pass.

## Gates
Unit tests and syntax validation only; full repository CI, lint, bundle, Wrangler dry-run, independent review, physical devices, G02 admission and production activation NOT VERIFIED. No changes to canonical production Worker, config, runtime or feature flags.
