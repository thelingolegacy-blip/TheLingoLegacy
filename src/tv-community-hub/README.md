# TV + Community Hub Worker adapter (staging candidate)

This module is an isolated, dependency-injected Worker handler. It is **not wired into**
`worker.js`, has no Wrangler binding, and is not deployed. It exists to make the
server contract testable without provisioning resources or changing the production
runtime.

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

## Not implemented here

No Supabase connection, SQL schema, RLS policy, token revocation provider, SAAAE
adapter, shared rate limiter, Durable Object, media pipeline, Stripe integration,
or Worker route binding is included. This module cannot serve production or staging
traffic until those adapters are implemented and independently tested.
