# LINGO TV + AITV Community Hub — API Contract v1 (staging proposal)

**Status:** Contract plus isolated handler candidate committed for review; not wired into the canonical Worker or deployed.  
**Authority:** ADR-003 — Firebase Authentication with Supabase PostgreSQL.  
**Release posture:** PROTECTED HOLD; G02 FAIL/UNVERIFIED; G05 fail-closed; HUMAN_AUTHORIZE withheld.  
**Scope:** Flutter client integration, TV schedule/feed reads, voting, and LingoBus ticketed realtime.

## 1. Trust and ownership boundaries

- Firebase Authentication is the only credential and user-identity provider.
- The Worker verifies Firebase ID-token signature, issuer, audience, subject, expiry, issued-at, auth-time, project/environment, and revocation/account state as supported by the approved implementation. For Supabase Third-Party Auth Data API access, the signed token must also contain the server-assigned `role: 'authenticated'` custom claim; the handler passes the verified Firebase token to the server-side repository adapter so Supabase RLS evaluates the user JWT. No service-role key is sent to the client.
- SAAAE performs authorization after identity verification. Client-supplied user IDs, tenant IDs, membership labels, role names, vote counts, rotation weights, and moderation status are never authorization evidence.
- LINGO ID is the product/account/membership namespace. Free, PLUS, LegacyXclub BLACK, and SOVEREIGN entitlements are resolved from trusted server-side records.
- Supabase PostgreSQL is the authoritative application database. The Flutter client never receives a service-role key. RLS and database constraints remain mandatory.
- D1 is not a primary or dual-write database. A bounded edge projection requires a separate decision and one-way reconciliation design.
- Cloudflare Worker/DO provide request and realtime transport only. They are not a second durable business-data authority.
- No Stripe checkout, paid boost, cash wagering, cash-out, prize redemption, or payment fulfillment is part of this contract.

## 2. Release-gate semantics

A central gate check must occur before every effective mutation, regardless of HTTP method, route alias, method override, scheduled task, WebSocket command, or internal invocation. A GET handler that writes, consumes a ticket, increments a counter, or otherwise changes durable state is still a mutation.

While G05 is not accepted and the relevant environment is not explicitly authorized, all side-effecting operations return HTTP 423 with `code: "RELEASE_LOCKED"`. This includes vote creation, ticket issuance/consumption, moderation actions, creator submissions, media ingestion, and event publication. Read-only GET operations may return data only if their environment and data-access controls have separately been accepted; no read handler may perform hidden writes.

Example locked response:

```json
{
  "ok": false,
  "code": "RELEASE_LOCKED",
  "error": "This operation is unavailable while the release gate is locked."
}
```

The lock is enforced server-side; hiding a button or disabling a client route is not a security control.

## 3. Common request requirements

- HTTPS only for API calls; WSS only for realtime.
- Firebase ID token in `Authorization: Bearer <token>`; never put the long-lived Firebase token in a URL. The token's `role: authenticated` claim must be issued by a trusted Firebase Admin/Identity Platform path, never supplied by the client.
- Enforce CORS origin allow-list, content type, request-body byte limits, pagination bounds, and per-user/IP rate limits. The browser CORS allow-header list must include `Content-Type`, `Authorization`, and `Idempotency-Key`; the allow-method list includes `GET`, `POST`, and `OPTIONS`.
- Reject redirects on authenticated client requests.
- Return `application/json` for JSON responses and `Cache-Control: no-store` for authenticated or user-specific data.
- Use stable, machine-readable error codes; do not return stack traces, secrets, SQL, or raw provider errors.
- Record security-relevant actions in an append-only audit trail with request correlation IDs.

## 4. Endpoint contracts

### GET /api/tv/next-segment?channel_id={id}

Read-only. Requires a valid Firebase identity and server-side `tv:watch` entitlement for the requested channel where the channel is not public.

Success shape:

```json
{
  "segment": {
    "id": "segment-id",
    "title": "Episode title",
    "channel_id": "cinema",
    "description": "Short synopsis",
    "playback_url": "https://media.example/...",
    "creator_name": "Creator",
    "starts_at": "2026-12-12T18:00:00Z"
  }
}
```

- Resolve only published/approved schedule entries.
- Validate channel ID and schedule time; never trust client-supplied rotation weights.
- Playback URLs must be short-lived, audience-bound HTTPS URLs when media is protected.
- Do not advance schedules, mutate play counts, or consume tickets on GET.

### GET /api/hub/feed?cursor={opaque}&limit={1..50}

Read-only. Requires Firebase identity for this client. Return only published, moderation-approved submissions visible to the caller.

Success shape:

```json
{
  "submissions": [
    {
      "id": "submission-id",
      "creator_name": "Creator",
      "title": "Submission title",
      "description": "Description",
      "thumbnail_url": "https://media.example/...",
      "rotation_weight": 0,
      "vote_count": 0,
      "status": "APPROVED"
    }
  ],
  "next_cursor": null,
  "generated_at": "2026-12-12T18:00:00Z"
}
```

- The server derives creator identity and moderation state from authoritative records.
- The server computes vote counts and rotation weight; clients cannot submit or update them.
- Cursor values are opaque, bounded, and validated; default and maximum page sizes are server-defined.

### POST /api/hub/votes

Mutation. Requires Firebase identity, SAAAE authorization, applicable voting entitlement, an approved submission, and G05 authorization.

Headers: `Idempotency-Key: <32 lowercase hexadecimal characters>`.

Body:

```json
{
  "submission_id": "submission-id",
  "vote": "UP"
}
```

- Persist the idempotency key scoped to user, route, and logical request.
- Enforce unique vote per user/submission and idempotency key in one PostgreSQL transaction.
- Same key + same canonical request returns the original result; same key + different request returns 409.
- A repeated vote under a different key returns a stable conflict or original vote result according to the approved product rule.
- Re-check submission moderation status and entitlement inside the transaction.
- Write audit/outbox records atomically with the vote; publish realtime only after commit.
- Never accept client-supplied vote count, rotation weight, creator ID, user ID, or moderation status.

### POST /api/realtime/ticket

Mutation because it creates/consumes security state. Requires Firebase identity, SAAAE realtime authorization, approved origin, and G05 authorization.

Success shape:

```json
{
  "ticket": "<opaque-short-lived-ticket>",
  "expires_at": "2026-12-12T18:01:00Z"
}
```

Ticket requirements:
- Cryptographically random, opaque, single-use, and short-lived (proposed TTL 60 seconds; confirm in security review).
- Bound to Firebase UID, environment, audience `lingo-bus`, allowed origin, and authorized event scopes.
- Stored/consumed atomically by the ticket authority; replay and concurrent consumption fail closed.
- Never encode identity, roles, entitlements, or secrets in a client-readable ticket.
- Ticket values and query strings containing them must be redacted from logs and analytics.

### WSS /bus?ticket={opaque-ticket}

- Require TLS/WSS, strict origin allow-list, and atomic single-use ticket consumption before upgrade.
- Bind the connection to the verified identity and ticket scopes; never trust client event claims.
- Enforce per-connection and per-user message-rate limits, frame-size limits, schema validation, and idle/connection limits.
- The only client-consumed server event types in this version are `tv.rotation.updated` and `hub.feed.updated`.
- Server publishes events from committed outbox records only. No client command can set schedule rotation weights, publish submissions, or change moderation.
- Reconnect requires a newly issued ticket. Replayed/expired tickets are rejected.
- Backoff, connection cleanup, and quota exhaustion must be tested.

## 5. Error contract

| HTTP | Code | Meaning |
|---|---|---|
| 400 | `INVALID_REQUEST` | Invalid query/body/schema |
| 401 | `UNAUTHENTICATED` | Missing, expired, invalid, or wrong-project identity |
| 403 | `FORBIDDEN` | SAAAE or entitlement denial |
| 409 | `IDEMPOTENCY_CONFLICT` / `VOTE_EXISTS` | Replay key mismatch or duplicate vote |
| 413 | `REQUEST_TOO_LARGE` | Request exceeds byte limit |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | JSON content type required |
| 423 | `RELEASE_LOCKED` | G05/environment authorization not accepted |
| 429 | `RATE_LIMITED` | Rate/quota exceeded |
| 503 | `DEPENDENCY_UNAVAILABLE` | Supabase, identity, or ticket authority unavailable |

Do not silently downgrade an authorization or database failure to demo data.

## 6. Data model proposal — do not apply before database inspection

The minimum logical entities are: channels, channel schedules, media segments, creator profiles, creator submissions, votes, vote idempotency records, moderation cases/actions, user entitlements, audit events, and a transactional outbox.

Before authoring/applying DDL:
1. Restore authorized Supabase database inspection.
2. Inventory existing schemas, tables, roles, extensions, migrations, indexes, policies, triggers, and backup/restore state.
3. Define tenant and ownership boundaries without assuming current schema.
4. Specify constraints, indexes, retention, RLS policies, service roles, and audit immutability.
5. Test anonymous denial, cross-user/tenant denial, invalid Firebase token denial, wrong project, entitlement denial, duplicate votes, idempotency replay/mismatch, and rollback.
6. Rehearse a complete encrypted backup and restore before staging writes.

## 7. Acceptance evidence required

- Exact source SHA, workflow run/job/step IDs, readable logs, generated lockfile checksum, test output, and build artifacts.
- Firebase staging project ID and supported Firebase-to-Supabase claim path.
- Successful Supabase schema/migration inventory, RLS review, and authenticated integration tests.
- Worker/DO ticket replay tests, authorization tests, origin checks, and load/rate-limit evidence.
- Media authorization/takedown and backup/restore evidence.
- Independent reviewer separate from builder and breaker.
- Explicit staging authorization and, separately, human production release authorization.

**Current status:** Client contracts are partially implemented in PR #816. This document is a reviewable API specification only. No Worker API, database schema, Durable Object, realtime ticket service, or production/staging deployment is claimed complete.
