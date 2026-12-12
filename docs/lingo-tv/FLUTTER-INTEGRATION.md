# LINGO TV + AITV Community Hub — Flutter integration

## Implemented in this branch

- Responsive dual-tab Flutter surface for LINGO TV and the AITV Community Hub.
- Typed channel and approved-feed models with defensive JSON parsing.
- Read-only HTTP client for `GET /api/tv/channels` and `GET /api/hub/feed`.
- Optional Firebase Authentication ID-token provider. A token is attached only for a signed-in, email-verified user; server-side identity and scopes remain authoritative.
- Retryable loading/error/empty states, accessible labels and refresh semantics.
- Unit/widget tests for response parsing, HTTPS enforcement, service errors, staging channel states and approval-gated feed behavior.
- LingoBus client transport abstraction requiring a secure, short-lived, single-use connection ticket. It refuses insecure or unticketed URLs.

## Configuration

Build a preview with no API URL to retain the offline preview:

```sh
flutter run
```

To point a staging build at the reviewed staging Worker:

```sh
flutter run --dart-define=LINGO_TV_API_BASE_URL=https://<verified-staging-worker-host>
```

Do not put secrets or service-role keys in Flutter build defines. The app sends only the current Firebase ID token when a verified Firebase session exists. The server-side LINGO ID identity adapter must validate that token and independently issue scopes.

## Deliberate integration holds

1. **LINGO ID:** Firebase Authentication is present, but the LINGO ID identity-gateway binding and server-issued `tv:read`, `tv:upload`, `tv:submit`, and `bus:connect` scopes are not yet verified. A Firebase session is not itself authorization.
2. **LingoBus:** The current Worker has no authenticated `/api/bus/ticket` or `/bus` route. The client transport is implemented but cannot be enabled until the Worker issues and consumes short-lived single-use tickets and applies message schemas, authorization, origin checks, limits, and reconnect policy.
3. **Playback:** The staging Worker now rejects GET on `/api/tv/next-segment` and accepts only authenticated POST with the `tv:playback:claim` scope. The Flutter API client includes this scoped POST and a typed reservation response. The Durable Object currently returns `playback_url: null` with `MEDIA_DELIVERY_ADAPTER_REQUIRED`; HLS ingest, transcoding, signed media delivery, player integration, delivery acknowledgement, and idempotent reservation/release still require completion.
4. **Creator actions:** Upload, submission, voting, boosts, moderation, and analytics writes remain disabled until LINGO ID, moderation/rights review, and the authoritative virtual-credit ledger are independently verified.
5. **Payments and ads:** Stripe fulfillment and sponsored delivery remain disabled. This Flutter client contains no paid rotation or cash-value boost path.
6. **Release:** No deployment, remote migration, production route, DNS, live payment, or G02 authorization is included.

## Validation

Run:

```sh
flutter pub get
dart format lib/features/lingo_tv test/features/lingo_tv
flutter analyze
flutter test test/features/lingo_tv
```

A successful local command is not a substitute for current-head GitHub Actions evidence, device acceptance, security review, or independent release authorization.
