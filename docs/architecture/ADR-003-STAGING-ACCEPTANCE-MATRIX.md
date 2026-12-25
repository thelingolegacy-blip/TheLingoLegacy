# ADR-003 — Staging acceptance matrix

**Status:** Prepared; execution blocked by provider access and CI startup.  
**Environment:** Staging only. No production authorization is implied.  
**Parent decision:** [ADR-003 — Firebase Authentication with Supabase PostgreSQL](ADR-003-FIREBASE-AUTH-SUPABASE-POSTGRES.md)

## 1. Preconditions — all must pass before application integration

| Gate | Evidence required | Current disposition |
|---|---|---|
| Firebase project identity | Firebase Console project ID, owner/authorized admin, app registrations for Web/Android/iOS | BLOCKED — source references `lingo-legacy-staging`; ownership and app registrations not independently verified |
| Firebase client configuration | Correct staging app IDs and API configuration delivered through approved environment configuration | BLOCKED — compile-time values are not present in repository |
| Firebase custom claims | Server-side function or blocking function, claim test, existing-user backfill plan, token refresh behavior | NOT IMPLEMENTED |
| Supabase project identity | Project ID, organization/owner, region, plan/cost and environment classification | PARTIAL — project API identifies `zoksxavxmgnkrthselek`, `us-west-2`; database access is not verified |
| Supabase database inspection | Read-only connection and complete schema/migration/extension/role/grant inventory | BLOCKED — database authentication errors; do not infer empty schema |
| Supabase third-party auth | Firebase provider integration configured for the verified project ID | NOT VERIFIED |
| Backup and restore | Backup policy, retention, restore rehearsal, measured RPO/RTO and owner | NOT VERIFIED |
| CI execution | Green reproducible run with nonzero jobs, logs, artifacts and exact commit SHA | BLOCKED — latest PR workflows ended `startup_failure`, zero jobs |
| G02 | Exact runner identity, nonzero runner ID, completed sentinel steps, logs and artifact | FAIL / UNVERIFIED |

## 2. Required application contract

- Firebase Authentication remains the only identity provider.
- Supabase PostgreSQL is the only intended primary application database for new/migrated records after acceptance.
- Flutter obtains the current Firebase ID token and supplies it to the Supabase client's `accessToken` callback. Missing user/session returns null.
- Firebase ID tokens must contain the server-provisioned `role: authenticated` custom claim. Never accept a client-provided role.
- Use only the Supabase publishable key in Flutter. Service-role/secret keys remain server-side and are never bundled in app assets, source maps, logs or CI artifacts.
- No Supabase Auth sign-up, password store, or second identity registry.
- No Firestore writes. Existing Firestore deny-all rules remain until a separately accepted removal plan.
- No dual-primary writes, shadow writes to production, or automatic migration of user data.

## 3. Security and behavior test matrix

| ID | Scenario | Expected result |
|---|---|---|
| AUTH-01 | No Firebase user; request reaches Supabase | No token supplied; request is treated as anonymous and private data is denied |
| AUTH-02 | Valid Firebase user with server-issued authenticated role | Supabase validates the Firebase JWT and assigns the authenticated Postgres role |
| AUTH-03 | Firebase token has no role claim | Request does not gain authenticated access; private data denied |
| AUTH-04 | Invalid signature, wrong issuer/audience/project, malformed or expired token | Request rejected; no data returned or mutated |
| AUTH-05 | Token refresh after asynchronous claim provisioning | Refreshed token includes claim; prior token is not assumed updated |
| AUTH-06 | Firebase sign-out | Client access-token callback returns null; no subsequent private operation is authorized |
| RLS-01 | User A reads User B's private row | Denied / zero rows |
| RLS-02 | Tenant A member reads Tenant B record | Denied / zero rows |
| RLS-03 | Authenticated user attempts to change owner or tenant on update | Rejected by both USING and WITH CHECK policy predicates |
| RLS-04 | Anonymous client calls exposed table/API | Denied |
| RLS-05 | User edits client metadata or submits admin/role/tenant identifiers | No privilege change; authorization comes from server-owned membership/claims |
| API-01 | Cloudflare Worker receives valid Firebase JWT | Validates issuer, audience, signature, expiry and intended project before acting |
| API-02 | Worker receives invalid/expired JWT or unauthorized tenant | Rejects request; no privileged operation |
| API-03 | Privileged server operation | Least-privilege credential, authorization check, idempotency key, audit event and explicit allowlist |
| DATA-01 | Repository operation fails or times out | No silent fallback to Firestore and no duplicate write |
| DATA-02 | Retry after uncertain response | Idempotency prevents duplicate authoritative records |
| OBS-01 | Security-sensitive access denied or privileged operation executed | Structured audit event excludes secrets and sensitive token contents |

Every test must record the exact commit, environment, test identity/tenant fixture, request class, expected and actual result, log/artifact reference, and reviewer.

## 4. Schema and RLS review requirements

Before any DDL:
- Define canonical user and tenant identifiers and the trusted membership relationship.
- Define ownership, foreign keys, unique constraints, check constraints, indexes and deletion/retention behavior.
- Define which schemas are exposed through the Data API and grant only required table privileges.
- Enable RLS on every exposed application table before granting access.
- Use `TO authenticated` plus explicit ownership/membership predicates; role alone is not authorization.
- For UPDATE, provide both `USING` and `WITH CHECK` conditions to prevent owner/tenant reassignment.
- Review views for RLS bypass; on PostgreSQL 15+, prefer `security_invoker = true` when appropriate.
- Avoid SECURITY DEFINER unless a documented threat model requires it; isolate and restrict any such function.
- Run Supabase advisors and review all findings before acceptance.
- Record migration checksum, backup point, rollback plan and post-migration verification query.

## 5. Rollout sequence

1. Restore authorized, read-only database access and complete the inventory.
2. Verify Firebase project and platform app registrations.
3. Configure the Firebase third-party provider in Supabase and validate the issuer/JWKS/claim contract.
4. Implement and test server-side role claim provisioning in staging; plan existing-user backfill.
5. Approve schema, tenant model, RLS and migration plan.
6. Add pinned Flutter SDK dependency and lockfile; implement repository adapter with Firebase token callback.
7. Run the full positive/negative security matrix and CI on the exact branch head.
8. Migrate one non-sensitive feature only after all preceding evidence passes.
9. Complete staging browser/device QA, restore rehearsal, privacy/security review and product acceptance.
10. Submit a separate production change request. No auto-promotion.

## 6. Explicit stop conditions

Stop and retain offline preview if:
- project ID, issuer, audience or app registration is ambiguous;
- database credentials fail or schema inventory is incomplete;
- role claims cannot be provisioned securely;
- any cross-user/cross-tenant/anonymous test passes unexpectedly;
- service-role or secret key appears in client output;
- CI does not produce verifiable jobs/logs/artifacts;
- rollback/restore cannot be demonstrated;
- any required approval is missing.

**No production deployment, DNS/Worker mutation, Firebase production change, Supabase production DDL/data write, payment activation, merge to main or release is authorized by this matrix.**
