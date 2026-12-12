# TV + Community Hub Worker adapter (staging candidate)

The dependency-injected handler is not wired into the canonical production
`worker.js`. A separate `wrangler.tv-staging.jsonc` now defines an isolated
staging Worker name and the confirmed D1 binding `LINGO_TV_DB` for database
`My-binding`. It has no routes, no workers.dev endpoint, and preview URLs are
disabled. The canonical production `wrangler.jsonc` is unchanged.

The separate entry point `staging-worker.mjs` deliberately returns
`503 STAGING_ADAPTERS_NOT_CONFIGURED` for every request. It does not query D1,
serve app traffic, or permit mutations. This is a configuration/code artifact
only: no Worker has been deployed and no D1 schema or data has been written.

## Required core adapters

- `verifyIdentity(token, firebaseProjectId)`: verifies Firebase signature, issuer,
  audience, expiry, subject, environment, and the signed `role: 'authenticated'`
  custom claim required by Supabase Third-Party Auth.
- `isAccountActive(uid)`: checks disabled/deleted/suspended status and revocation
  policy; fail closed when unavailable.
- `authorize({ uid, permission, resourceId })`: SAAAE/LINGO ID authorization and
  server-side membership entitlements.
- `isMutationAuthorized()`: reads the authoritative server-side G05/HUMAN_AUTHORIZE
  gate; never derive it from request headers or client claims. Required for mutations.

## Route-specific adapters

- `rateLimit({ uid, ip, action })`: shared rate limiter; required for every authenticated read or mutation and fails closed on service error.
- `repository.getNextSegment({ channelId, uid, accessToken })` and
  `repository.getCommunityFeed({ uid, accessToken, limit })`: read-only Supabase-backed adapters with
  published/approved visibility filters and RLS.
- `repository.createVoteTransactional({ uid, submissionId, vote, idempotencyKey, accessToken })`:
  one PostgreSQL transaction that enforces moderation, entitlement, unique vote,
  idempotency replay/mismatch, audit, and outbox invariants.
- `issueRealtimeTicket({ uid, environment, audience, origin, scopes, ttlSeconds })`:
  atomic, opaque, single-use ticket issuance bound to identity and approved origin.

Identity, account-state, authorization, and shared rate-limit adapters are required for every authenticated route. Missing route-specific persistence/ticket adapters fail closed only for the route that needs them, so an independently configured read path is not blocked by an unrelated missing mutation adapter. Failed account-state checks, failed authorization, rate-limit errors, and unavailable persistence all fail closed. No client-provided UID, vote
count, role, entitlement, or moderation state is trusted.

## Routes

- `GET /api/tv/next-segment?channel_id=...`
- `GET /api/hub/feed`
- `POST /api/hub/votes` with `Idempotency-Key`
- `POST /api/realtime/ticket`

OPTIONS preflight is side-effect-free and allows only the configured origin set.
Mutation paths are G05-gated regardless of HTTP method. All user-specific responses
are `Cache-Control: no-store`.

## Staging database boundary

The D1 database is a reserved, empty staging resource. The Wrangler binding is
`LINGO_TV_DB`; do not treat it as the system of record. The approved relational
source remains Supabase PostgreSQL once availability, credentials, RLS, and backup
or restore evidence are accepted. No D1 migrations exist yet. Any future D1 use
must be a separately reviewed, one-way edge projection—not a second write authority.

Do not run `wrangler deploy`, add routes, enable workers.dev/preview URLs, apply
migrations, or connect the database to production while PROTECTED HOLD is active.
A future staging deployment requires a separate gate review and explicit staging
authorization, even though this configuration is isolated.

## Not implemented here

No Supabase connection, SQL schema, RLS policy, token revocation provider, SAAAE
adapter, shared rate limiter, Durable Object, media pipeline, Stripe integration,
or live Worker route binding is included. This module cannot serve production or
staging traffic until those adapters are implemented and independently tested.
