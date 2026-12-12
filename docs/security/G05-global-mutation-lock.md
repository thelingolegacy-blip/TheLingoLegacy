# Global G05 mutation lock — Worker enforcement

**Status:** Draft security change for independent review.  
**Target:** Existing canonical Cloudflare Worker entrypoint `worker.js`.  
**Release state:** PROTECTED HOLD; G02 FAIL/UNVERIFIED; G03/G04/G05 blocked; HUMAN_AUTHORIZE withheld.

## Enforcement scope and exclusions

This PR enforces the gate at the HTTP request entrypoint of the canonical Worker source in this repository. It does **not** establish an ecosystem-wide lock for other Cloudflare Workers, Pages Functions, Durable Objects, Supabase RPC/SQL, Firebase functions, Stripe webhooks, scheduled triggers, internal service-to-service calls, or mobile clients that reach another service directly. Any such component that can perform side effects must independently enforce the authoritative shared release gate before mutation, or be kept unavailable. A successful test of this Worker alone cannot be described as global ecosystem acceptance.

## Enforcement model

At this entrypoint, the Worker treats a request as a mutation if any of the following apply:

- HTTP method is not GET, HEAD, or OPTIONS.
- The normalized route is a known side-effecting path, regardless of HTTP method. This prevents a GET alias from bypassing the gate.
- A method-override header or `_method` query parameter is present.
- The URL path is malformed or ambiguous after one safe decode; ambiguous paths fail closed.

G05 mutation authorization requires all of the following exact environment assertions:

- `PROTECTED_HOLD=false`
- `HUMAN_AUTHORIZE=true`
- `G02_ACCEPTED=true`
- `G03_ACCEPTED=true`
- `G04_ACCEPTED=true`
- `G05_RELEASE_ACCEPTED=true`

The runtime gate manifest derives G02–G05 status from these explicit signals. Missing values never imply acceptance. This branch does not set any of these values in Cloudflare, and it does not deploy.

## Path behavior

- `/drop/*` and `/full-entity-simulcast/*` return 403 while PROTECTED HOLD is active.
- `/api/payments/*` and `/api/simulcast/*` remain 423 locked.
- Beacon alerts, checkout, Hub votes/submissions/moderation, realtime tickets, media ingest/upload, and commerce operations are mutation paths and remain 423 until G05 authorization is accepted.
- Unknown non-safe methods also return 423 while the gate is closed.
- Read-only health and platform status GETs remain available.
- CORS OPTIONS preflight remains available and does not mutate state, including on known mutation paths; the preflight allow-list includes the Flutter vote client's `Idempotency-Key` header.

The path normalizer decodes once, rejects residual percent-encoding, backslashes, control characters, and dot segments, then performs case-insensitive segment-boundary matching. Encoded path aliases cannot bypass the hold paths. The mutation classifier explicitly treats OPTIONS as a non-mutating preflight before checking mutation-route prefixes. The same source audit corrected the existing Content-Length decimal validation regex so valid numeric values are not rejected.

## Verification plan

The Node regression test covers GET/HEAD/POST/PUT/PATCH/DELETE to a mutation path, direct GETs to every enumerated mutation route (beacon, checkout, Hub, realtime, media, commerce, payments, simulcast), payment/simulcast lock behavior, PROTECTED HOLD 403 paths, encoded path aliases, method-override headers/query parameters, safe GETs, health checks, mutation-path OPTIONS preflight with `Idempotency-Key`, each release assertion independently failing closed, and an explicit authorized fixture. The existing beacon rate-limit regression uses an isolated test-only environment with explicit accepted-gate flags; no runtime configuration is changed.

Remote CI must execute the tests and provide logs/artifacts for the exact PR SHA. No merge, Worker deployment, route/DNS change, secret write, or production mutation is authorized by this draft. This PR does not certify G05 coverage for any service outside this Worker entrypoint.
