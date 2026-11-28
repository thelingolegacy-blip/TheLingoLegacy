# LINGO LEGACY portfolio service map — DigitalOcean pilot

This map defines the intended service boundaries for the isolated pilot. It is an architecture inventory, not proof that the products are implemented, connected, or launch-ready.

## Shared platform services

| Shared service | Responsibility | Required control |
|---|---|---|
| LINGO ID / identity | Authentication, account lifecycle, sessions | OIDC/JWKS validation; server-derived subject |
| SAAAE policy service | Authorization, approvals, entitlements and audit | Default deny; server-side RBAC + ABAC; immutable decision records |
| Universal Legacy Wallet | Ledger, balances and transaction history | Double-entry ledger; idempotency; no client-authoritative balances |
| API gateway | Versioned API routing, validation and throttling | Request IDs, schema validation, rate limits, redaction |
| PostgreSQL | Transactional product data | Migrations, least-privilege roles, PITR/backup, tested restore |
| Redis / queue | Cache, leases, background work | No source-of-truth financial data; bounded retries and idempotency |
| Object storage | Media, user uploads, product assets and backups | Private by default; signed access; malware/content checks |
| Notifications | Email, push and in-app delivery | Consent, outbox, retries, provider receipts |
| Observability | Logs, metrics, traces, SLOs and alerts | Redaction, ownership, tested alert routes |
| CI/CD and G02 | Build, test, artifact and deployment execution | Isolated runners; verified identity; provenance; no prod secrets in untrusted jobs |

## Portfolio product mapping

| Portfolio | Products / surfaces | Runtime responsibility | Pilot acceptance |
|---|---|---|---|
| LINGO flagship | THE LINGO LEGACY HQ, LINGO ID, community, profile, account | Web/PWA, identity, API, moderation, notifications | Signup/login, authorization, account lifecycle, audit and accessibility |
| LINGOlane | Loyalty Lane Apparel, Designs & Promotions, Laundry-Cycle | Catalog, inventory, checkout, order and service scheduling | Product CRUD, stock consistency, test checkout, order lifecycle and refund tests |
| LINGOslots | That’s My Lingo, Spades Is My Lingo, Uhno Lingo U-No, Lingo Lions Eruptions, Cashman Lingo Mania | Game APIs, session state, virtual wallet, telemetry | Deterministic game-rule tests; virtual-credit boundaries; server-authoritative state before any real-value feature |
| LINGOarcade | Tricias Escape, Doughboys Oasis, Crazy Weasols, Silly in Philly, Jersey Shore: The Undead | Game delivery, saves, assets, leaderboards | Browser/mobile/TV input, persistence, performance and content safety |
| LINGOlibrary | KottonsCode, The Block I Grew Up On, Say It Again, Dice Shift Hotel, Legacy Legends | Publishing catalog, reader, entitlements, media | Search, purchase/entitlement sandbox, reader accessibility and content rights |
| LINGOmedia | Rise of Zavione and media properties | Media catalog, streaming metadata, publishing workflow | Asset delivery, rights controls, upload moderation and playback tests |
| LINGOworld | askLINGO / LINGOai, LINGOboom, LINGOtravel, LINGOcampus, LINGOsupport, LINGOwifi, LINGOvoice, LINGOshield, LINGOlounge, LINGOdonations | Modular APIs and bounded service adapters | Per-module auth scopes, privacy, consent, rate limits and failure isolation |
| Community / social | LegacyXclub, TRDÉ (working name; clearance pending) | Profiles, matching, messaging, safety and moderation | Age/eligibility controls, abuse reporting, blocking, consent and privacy tests |
| Enterprise / operations | LINGO Nexus, LINGO Studios, LINGO Towers, Bridged Gap, internal operations | Admin, tenant boundaries, approvals, reporting | Segregated tenant data, least privilege, audit, approval and export controls |

## Platform topology

1. **Edge and public ingress:** keep existing Cloudflare production routing unchanged during the pilot. A temporary test hostname may be introduced only after DNS ownership and approval are confirmed.
2. **Application tier:** Docker Compose profiles separate public web/API, admin, background workers and internal developer services. Do not co-host untrusted CI jobs with production application secrets.
3. **Data tier:** PostgreSQL is the system of record. Redis is disposable cache/queue infrastructure. Object storage is private by default.
4. **Developer tier:** Forgejo/Woodpecker evaluation is isolated from production. The G02 runner must be a separate host or isolated runner pool with short-lived credentials.
5. **Security tier:** SAAAE checks happen in APIs and data access paths, not merely in UI components.
6. **Operations tier:** health checks, metrics, logs, alerts, backups, restore drills and rollback are acceptance requirements—not optional polish.

## Sequencing

- **Wave 0 — account and network:** MFA, scoped token, SSH key, VPC, firewall, host hardening, cost alerts.
- **Wave 1 — platform foundation:** container runtime, reverse proxy, secrets handling, database, cache, object storage, monitoring.
- **Wave 2 — control plane:** identity, SAAAE, audit, API gateway, migrations, backup/restore.
- **Wave 3 — first vertical slices:** flagship identity/community, Loyalty Lane commerce, That’s My Lingo virtual-credit demo.
- **Wave 4 — remaining portfolio:** arcade, library, media, LINGOworld modules, enterprise surfaces.
- **Wave 5 — release certification:** security, privacy, accessibility, load, failover, disaster recovery, independent acceptance.

Each wave must produce commit-bound test reports, runtime logs, artifact checksums, operator runbooks and named acceptance. A source scaffold or successful container build is not product completion.
