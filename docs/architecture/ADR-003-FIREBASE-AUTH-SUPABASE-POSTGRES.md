# ADR-003 — Firebase Authentication with Supabase PostgreSQL

**Status:** Accepted architecture direction; implementation and operational acceptance pending  
**Decision date:** 2026-12-06  
**Decision authority:** Product owner confirmation in the ChatGPT project conversation  
**Scope:** New and migrated LINGO application data paths; no production migration is authorized by this ADR.

## Context

The canonical Flutter application already contains a Firebase Authentication session flow, including email/password sign-in, account creation, password reset, email verification, and sign-out. The current Firestore security rules deny all reads and writes. The repository also contains a tenant-scoped Firestore reference factory, but its own comments correctly state that path construction and a signed-in client session are not authorization.

The existing Supabase project is reported by the project API as ACTIVE_HEALTHY. Database inspection calls currently fail with database credential/authentication errors, so the current schema, migrations, backup posture, and RLS policies have not yet been independently verified. A project status response is not proof that the database is operationally accepted.

## Decision

1. **Identity provider:** Firebase Authentication is the sole user identity provider for the Flutter application.
2. **Primary application database:** Supabase PostgreSQL is the authoritative relational data store for new application data and any future migrated data.
3. **Authorization:** PostgreSQL Row Level Security (RLS) is mandatory for user- and tenant-scoped data. Firebase identity tokens must be validated through Supabase's supported Firebase third-party-auth integration and independently validated at any Cloudflare Worker/API boundary. Client-supplied user IDs, tenant IDs, role names, or UI state are never authorization evidence.
4. **No competing identity:** Do not enable or introduce Supabase Auth as a second user identity provider. Do not create a parallel user credential store.
5. **No dual-primary writes:** Firestore is not a competing primary application database. Do not add new Firestore writes. Existing Firestore code and dependencies remain untouched until a full usage inventory and a tested migration/removal plan are approved.
6. **Cloudflare edge:** Cloudflare Workers provide edge routing and narrowly scoped API operations where needed. Never expose Supabase service-role credentials or other privileged secrets to Flutter clients or public web bundles. Prefer user-scoped Firebase JWTs and RLS; privileged server operations require explicit least-privilege design, audit, and tests.
7. **Firebase ancillary services:** Firebase Cloud Messaging, Crashlytics, Analytics, and other Firebase services may be retained only where they provide a distinct, documented capability. They do not become alternative application data authorities.
8. **Source and delivery:** GitHub is the source-of-truth repository and review workflow. Flutter remains the cross-platform client. Cloudflare preview/staging remains separate from production. Native iOS/Android build and signing readiness must be proven independently.

## Data ownership boundaries

- Firebase Authentication owns credentials, provider identity, account lifecycle, and authentication sessions.
- Supabase PostgreSQL owns application records, tenant/product relationships, application state, and any future authoritative ledgers only after their schemas, invariants, RLS, and reconciliation tests are accepted.
- Cloudflare Workers own edge request handling and narrowly scoped server-side orchestration, not a second database or identity registry.
- GitHub owns versioned source, migration files, CI evidence, and review history.
- No demo wallet, preview balance, game credit, or client-side state is authoritative monetary value. That’s My Lingo remains preview-only: no real-money wagering, cash-out, or prize redemption.

## Required implementation sequence

1. Reconcile Firebase project identity and obtain valid staging-only platform configuration. Keep production credentials out of source control.
2. Restore authorized database inspection access to the existing Supabase project; verify project identity, schema, migrations, extensions, RLS, database roles, backups, restore evidence, region, and cost.
3. Confirm the official Firebase third-party-auth integration against the actual Supabase project and supported Flutter SDK versions. Supabase's current Flutter guide requires the Firebase ID token to be supplied through the Supabase client's `accessToken` callback and requires a Firebase custom JWT claim `role: 'authenticated'`; ordinary Firebase ID tokens do not include this claim by default. Choose a supported server-side claim-provisioning path (Identity Platform blocking functions, or a controlled Admin SDK function plus an existing-user backfill) only after confirming Firebase project ownership, billing/plan eligibility, and deployment authority. Force-refresh tokens after asynchronous claim assignment. Document issuer, audience, token refresh behavior, key rotation, logout/revocation expectations, and claim mapping. Never accept a client-supplied role.
4. Design the initial schema and tenant model before applying DDL. Include explicit ownership, constraints, indexes, audit fields, and RLS policies. Do not infer permissions from client claims alone.
5. Add isolated staging integration tests for authenticated reads/writes, cross-tenant denial, anonymous denial, expired/invalid token denial, role escalation denial, and privileged operation audit.
6. Introduce a repository data-access abstraction and migrate one bounded, non-sensitive feature at a time. Preserve the Firestore deny-all rules until no Firestore dependency remains and removal is accepted.
7. Validate Flutter web preview on Cloudflare and separately validate iOS/Android builds. Capture commit SHA, CI run/job/step logs, artifacts, test results, and rollback evidence.
8. Complete security review, backup/restore rehearsal, performance checks, privacy review, and product acceptance before any production promotion.

## Explicitly not authorized

This ADR does not authorize:
- Production deployment, DNS or Worker route changes, or Cloudflare production configuration changes.
- Production Firebase project changes, authentication-provider changes, or account migration.
- Supabase schema changes, migrations, data writes, project recreation, paid upgrades, or secret rotation.
- Deleting Firestore data, removing Firestore code/dependencies, or migrating existing user records.
- Enabling wallets, payments, real-money wagering, cash-out, prize redemption, or other regulated functionality.
- Merging to `main` or bypassing CI, G02, security, acceptance, or release controls.

## Acceptance evidence required

- Verified Firebase staging project ID and platform app configuration.
- Successful Supabase database connection and complete schema/migration inventory.
- Verified Firebase JWT validation through Supabase and Worker boundaries.
- Reviewed schema, RLS policies, and automated positive/negative authorization tests.
- Backup and restore evidence, cost/region record, and operational owner.
- Green reproducible CI with retrievable logs and artifacts; G02 must be independently verified.
- Preview/device QA and an explicit, separate release authorization.

## Consequences

This preserves the existing Firebase sign-in experience while establishing one relational application data authority. It avoids identity fragmentation and competing transactional databases. It also means implementation is deliberately staged: the architecture is accepted, but Supabase remains **NOT ACCEPTED FOR APPLICATION WRITES** until database access, schema, RLS, backups, and integration tests are verified.

## References

- Supabase Firebase third-party authentication: https://supabase.com/docs/guides/auth/third-party/firebase-auth
- Canonical Flutter repository: https://github.com/thelingolegacy-blip/TheLingoLegacy
- Current Flutter Firebase session gate: `lib/auth/firebase_entry.dart`
- Current Firestore deny-all rules: `firestore.rules`


## Verified Supabase Third-Party Auth prerequisites (2026-12-12)

The current Supabase Firebase Auth guide confirms that hosted Supabase supports Firebase Auth as a standalone third-party identity provider. The Supabase project must register the Firebase Project ID as a Third-Party Auth integration, and Firebase ID tokens must include the server-assigned custom claim `role: 'authenticated'` so the Data API uses the Postgres `authenticated` role. The Flutter client supplies the Firebase ID token through the Supabase client's `accessToken` callback; the client does not use a Supabase service-role key. Newly assigned asynchronous claims require a forced ID-token refresh, and existing users need a controlled Admin SDK claim backfill. Hosted Supabase rejects Firebase tokens from unregistered Firebase projects; ordinary table-level RLS is still mandatory.

Official references:
- https://supabase.com/docs/guides/auth/third-party/firebase-auth
- https://supabase.com/docs/guides/database/postgres/row-level-security

**Free-first constraint:** Firebase Cloud Functions deployment requires the Blaze billing plan; Firebase Authentication blocking functions additionally require Firebase Authentication with Identity Platform. Those are not assumed available under a Spark-only/no-billing requirement. Do not deploy functions, enable Identity Platform, link a billing account, or backfill claims until the Firebase project plan and cost/authority are confirmed. A non-Cloud-Functions claim provisioning path would require a separately reviewed trusted Admin SDK design and credential custody.

The connected Supabase organization currently reports the Free plan. Supabase's current platform documentation (updated Sep 22, 2026) says Free projects may pause after seven days of low activity and can be restored for up to one year. Free Plan projects do not include automatic backups or PITR, and backups are not available for download from the Free Plan. This is not a promise of continuous availability; do not use synthetic keepalive traffic as a substitute for an approved availability/cost decision. See https://supabase.com/docs/guides/platform/free-project-pausing and https://supabase.com/docs/guides/deployment/going-into-prod.
