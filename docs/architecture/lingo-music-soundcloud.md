# THE LINGO LEGACY × SoundCloud — Music Ecosystem Architecture

**Status:** Architecture baseline approved for implementation planning  
**Owner:** THE LINGO LEGACY  
**Portfolio:** LINGO WORLD / LINGOmedia / LINGOvox / LINGO Studios  
**Release posture:** Staging-first; production remains protected  
**Decision:** Integrate SoundCloud as an external service while building a distinct LINGO-owned music platform.

## 1. Executive decision

LINGO will operate two complementary but legally and technically separated music capabilities:

1. **SoundCloud Connect** — an authorized integration with SoundCloud's API and supported embeds. SoundCloud remains the service provider and rights holder/licensor for its catalog and playback experience. LINGO must preserve required attribution, links, branding, access restrictions, rate limits and other API terms.
2. **LINGO Music** — an independent LINGO-owned music service for content that LINGO or its participating creators have independently authorized for hosting, distribution, playback and monetization.

SoundCloud content must not be copied, re-hosted, re-streamed, aggregated or used to recreate an on-demand SoundCloud substitute. Any broader use requires prior written authorization from SoundCloud and applicable rights holders. The independent LINGO catalog must not depend on SoundCloud API access.

## 2. Portfolio topology

- **LINGOmedia:** releases, editorial, artist stories, music video/audio programming and entertainment.
- **LINGOvox:** artist discovery, A&R workflows, creator development, campaign tools and promotion.
- **LINGO Studios:** recording, production, collaboration, project management and delivery workflows.
- **askLINGO / LINGOai:** music-related assistance and recommendations using only permitted metadata and content; no training or ingestion of SoundCloud recordings without express rights and authorization.
- **LINGO ID:** unified listener/creator identity, profile, consent and access management.
- **Universal Legacy Wallet:** eligible subscriptions and creator payments, reconciled through the LINGO-owned ledger.
- **SoundCloud Connect:** external OAuth connection, approved API operations, attribution-compliant embeds and outbound links.
- **LINGO Music:** separate catalog, player, creator portal, listener experience and administration.

## 3. Product scope

| Capability | LINGO Music scope |
|---|---|
| Artist profiles | Creator-controlled profiles, verification and metadata |
| Catalog intake | Uploads with ownership/authorization attestations and rights review |
| Playback | LINGO-controlled player for LINGO-authorized assets only |
| Playlists | Private/public playlists and collection management |
| Discovery | Genre, mood, artist, release and editorial discovery |
| Following | Listener-to-artist relationships and notifications |
| Community | Moderated comments and engagement controls |
| Promotion | Campaigns, placements, referral attribution and analytics |
| Studio | Production collaboration, project delivery and release preparation |
| Monetization | Approved subscriptions, licenses and creator revenue share |
| Administration | Rights review, moderation, fraud controls, takedowns and audit |
| Analytics | Plays, qualified engagement, audience and creator reporting |

SoundCloud Connect is a separate product surface and may expose only functions permitted by the currently approved API scope and terms. Do not present SoundCloud catalog items as LINGO-owned inventory.

## 4. SoundCloud API integration

### 4.1 Authentication

Use SoundCloud's current OAuth 2.1 Authorization Code flow with PKCE for user-delegated access. Verify the OAuth `state` value, exact registered redirect URI, requested scopes and callback origin. Keep the client secret and all access/refresh tokens server-side in managed secrets or encrypted storage. Never put secrets in browser bundles, mobile app binaries, source control, logs or analytics.

Use Client Credentials only for public-resource operations where the official API documentation permits it. Cache application tokens and respect documented token limits.

### 4.2 Token lifecycle

- Current official documentation describes access tokens with an approximately one-hour lifetime.
- Refresh tokens are single-use: atomically persist the replacement token and invalidate the prior token after a successful refresh.
- Prevent concurrent refresh races with a per-connection lock or compare-and-swap strategy.
- On disconnect, revoke the app's authorization using SoundCloud's documented disconnect endpoint, delete local credentials and record an auditable disconnection event.
- Never sign a user out of their SoundCloud browser session as a substitute for disconnecting the LINGO app.

### 4.3 API operations and policy

Before implementation, parse the current official OpenAPI specification and select only documented operations needed by the product. Enforce pagination, rate limits, backoff for HTTP 429, playback availability states and endpoint-specific scopes. Treat API responses as untrusted external data.

Use approved SoundCloud embeds or API playback only as permitted. Preserve SoundCloud attribution, branding, links and restrictions. Do not download, proxy, cache, transcode or re-host SoundCloud audio unless expressly permitted in writing. Do not use SoundCloud content to train or fine-tune LINGO AI models absent explicit rights and authorization.

### 4.4 Required external setup

- Register a SoundCloud developer application using an authorized account and the current developer process.
- Confirm current account eligibility and any subscription requirement for app registration.
- Register exact staging and production redirect URIs separately.
- Obtain and securely store the client ID and client secret.
- Review the current API Terms of Use and request written approval for any proposed commercial or product use not clearly permitted.
- Record approval, allowed scopes, restrictions, attribution requirements and review/expiry dates in the integration register.

No credentials, approval, or account ownership are assumed to exist.

## 5. Independent LINGO Music rights and catalog controls

Every asset must have a rights record before publication. Required fields include asset ID, creator/rightsholder identity, ownership or license basis, territory, term, permitted uses, monetization permissions, attribution, splits, samples/interpolations disclosure, takedown contact, evidence location and review status.

Catalog states: `submitted`, `under_review`, `approved`, `restricted`, `rejected`, `takedown_pending`, `removed`.

Only `approved` assets with current rights may be published or monetized. A creator attestation is necessary but does not replace review or evidence where risk warrants it. Implement notice-and-takedown, counter-notice/escalation handling, repeat-infringer controls and audit history with qualified legal review before public launch.

## 6. Technical architecture

| Layer | Standard |
|---|---|
| Web application | Next.js, React, TypeScript |
| Runtime | Cloudflare Workers / OpenNext, aligned to canonical LINGO architecture |
| Source of truth | Canonical GitHub repository |
| Identity and authorization | LINGO ID + SAAAE, server-side default-deny RBAC/ABAC |
| SoundCloud integration | Server-side API adapter and OAuth callback |
| Independent audio | Rights-controlled object storage, metadata catalog and authorized playback delivery |
| Data | LINGO-owned relational catalog, entitlements, creator and audit records |
| Payments | Stripe test-first; verified server webhooks |
| Financial records | LINGO-owned double-entry ledger and reconciliation |
| Mobile | iOS and Android clients using the same secured APIs |
| Television | LG webOS experience, subject to device/browser/media capability QA |
| Observability | Structured logs, metrics, tracing, alerting and audit events |

Keep SoundCloud adapter interfaces isolated from LINGO's independent catalog and player. Never treat SoundCloud OAuth identity as a substitute for LINGO ID. Map the connected SoundCloud account to a LINGO user only after explicit consent and verified callback handling.

## 7. Security, privacy and financial controls

- Default-deny authorization at every API and data boundary.
- Server-derived identity; enforce RBAC and ABAC, creator ownership, consent and resource-level access.
- Encrypt credentials and sensitive data at rest and in transit; redact tokens from logs.
- Validate OAuth state, PKCE verifier, redirect URI, origin, callback replay and session binding.
- Apply upload validation, malware scanning, file-size/type/duration limits, transcoding isolation and signed delivery URLs for LINGO-owned content.
- Add abuse prevention, rate limiting, reporting, moderation, account recovery and incident response.
- Collect only necessary listener/creator data; provide privacy disclosures, export/deletion workflows and retention schedules.
- Stripe remains test mode until server-created checkout, webhook signature verification, idempotency, retries/replays, refunds/disputes and ledger reconciliation pass staging.
- No client-side balance, playback count, subscription status or payment redirect is authoritative.
- Creator payouts require verified identity/business requirements, tax and sanctions checks as applicable, documented revenue splits, reserves/dispute handling and jurisdictional legal review.

## 8. Delivery phases

### Phase 0 — Discovery and authorization
- Confirm product owner, scope, legal review and target jurisdictions.
- Register/verify SoundCloud developer application eligibility.
- Review current API terms and secure written approvals where needed.
- Define catalog rights policy, creator agreements, privacy disclosures and revenue model.
- Inventory existing LINGO repositories, services and assets; reuse rather than duplicate.

### Phase 1 — Foundation and design
- Create architecture decision records and threat model.
- Define service boundaries, API contracts, schemas, event taxonomy and data retention.
- Establish isolated development/staging configuration.
- Implement feature flags and fail-closed configuration.
- Design accessible responsive web, mobile and LG TV experiences.

### Phase 2 — SoundCloud Connect
- Implement OAuth 2.1 Authorization Code + PKCE, state verification and server-side token custody.
- Implement only approved API operations and compliant embed/link presentation.
- Implement token refresh locking, disconnect, rate limiting, pagination and error handling.
- Add consent screens, attribution and audit events.
- Validate with a developer test account and approved scopes.

### Phase 3 — Independent LINGO Music MVP
- Implement LINGO ID artist/listener profiles.
- Implement rights intake/review, catalog metadata and approved upload pipeline.
- Implement LINGO-owned playback for approved assets, playlists, discovery and follows.
- Implement moderation, reporting, takedown and administrative controls.
- Keep monetization disabled until rights, payments and legal gates pass.

### Phase 4 — Creator economy and growth
- Add studio collaboration, A&R, promotion, analytics and campaigns.
- Implement subscriptions and creator revenue sharing only after legal, tax, payment and ledger acceptance.
- Add referral attribution, fraud monitoring and dispute workflows.

### Phase 5 — Platform expansion
- Validate iOS, Android, tablet and LG webOS clients.
- Conduct device, accessibility, performance, security and recovery testing.
- Expand catalog and markets only after rights and operational capacity are verified.

## 9. Verification and acceptance criteria

A phase is complete only when evidence is attached to the release record. Required checks:

1. Source review and reproducible build.
2. Executed CI jobs with nonzero runner identity, retrievable logs and artifact checksums.
3. OAuth tests: state mismatch, invalid code, expired token, refresh rotation, concurrency, callback replay, revoked token and disconnect.
4. SoundCloud API contract tests against current OpenAPI; 401/403/404/429/5xx handling; pagination and rate-limit backoff.
5. Rights tests: no unapproved asset can publish, play, appear in discovery or monetize.
6. Upload security tests: MIME/content mismatch, oversized files, malware test fixtures, malformed metadata and access control.
7. Playback tests: authorized asset access, signed URL expiry, entitlement checks, no unauthorized source proxying.
8. SAAAE tests: anonymous denial, cross-user access denial, role/attribute enforcement, approval workflow and immutable audit record.
9. Payment tests: webhook signature, idempotency, replay, refund, dispute, ledger reconciliation and payout reconciliation.
10. Privacy tests: consent, disconnect, export/deletion, retention and token redaction.
11. Accessibility, responsive, mobile and LG device QA.
12. Observability, alerting, backup/restore, incident and rollback exercises.
13. Independent acceptance by product, security, legal/rights and release authority.

## 10. Acceptance register

| Workstream | Current evidence status |
|---|---|
| Portfolio architecture and product scope | Defined in this architecture baseline |
| SoundCloud API authentication design | Aligned to current official OAuth 2.1 + PKCE documentation |
| SoundCloud app registration | Not verified |
| OAuth credentials and redirect URIs | Not provisioned or verified |
| SoundCloud commercial/API approval | Not verified; written approval required where scope demands |
| Rights policy and creator agreements | Specification required; legal approval pending |
| Independent catalog licensing | Not verified |
| Application implementation | Not implemented/verified by this change |
| Automated tests and CI evidence | Not run by this change |
| iOS/Android/LG QA | Not run |
| Production deployment | Not authorized; protected release posture remains |

## 11. Release governance

Follow the canonical LINGO sequence:

`SOURCE → EXECUTION EVIDENCE → VERIFICATION → ACCEPTANCE → AUTHORITY → PROMOTION`

Apply the LINGO release law:

- Launch what is safe.
- Complete what is unfinished.
- Improve what is touched.
- Protect what already works.

This document does not authorize production DNS changes, secret creation/rotation, database migration, live payment activation, data deletion, production deployment or lifting any protected hold. Those actions require their separate explicit approvals and release evidence.

## 12. Official references

- SoundCloud API Guide: https://developers.soundcloud.com/docs
- SoundCloud API Guide (detailed): https://developers.soundcloud.com/docs/api/guide
- SoundCloud API Terms of Use: https://developers.soundcloud.com/docs/api/terms-of-use
- SoundCloud API Explorer / OpenAPI: https://developers.soundcloud.com/docs/api/explorer/
- SoundCloud app registration: https://developers.soundcloud.com/docs/api/register-app
- SoundCloud developer application management: https://soundcloud.com/you/apps/

**Product principle:** SoundCloud is an external connection. LINGO Music is independent LINGO intellectual property. One ecosystem, two distinct platforms, with rights, identity, data, playback and financial controls kept separate.
