# LINGO LEGACY — Master Admin Completion Register

**Prepared:** 2026-11-29  
**Workstream:** LINGOlegacy_MASTER / Admin Realm  
**Source of truth:** `thelingolegacy-blip/TheLingoLegacy`  
**Current baseline:** `7bee6042d3557d0cda299eec3275f7a83e406331`  
**Disposition:** ADMIN FOUNDATION IN PROGRESS — NOT ACCEPTED  
**Production:** PROTECTED HOLD  
**Release gates:** G02 FAIL / UNVERIFIED; G03–G11 BLOCKED

## 1. Purpose and acceptance rule

This register is the authoritative checklist for closing the Admin Realm across the portfolio. A visible screen, a repository commit, a connected provider account, or a passing unit test is not by itself proof of a working administrative control.

A requirement is accepted only when the source change, environment, execution evidence, independent verification, owner acceptance, and authorization are all traceable. No task in this register authorizes production deployment, DNS/route mutation, secret rotation, data migration/deletion, billing activation, or release-hold removal.

## 2. Current implementation baseline

- The existing Core Admin Command Center is preserved.
- Admin Realm prototype was merged through PR #687. It contains overview, users/identity, content/media, finance oversight, infrastructure, security/access, audit trail, and system settings surfaces.
- Prototype sign-in (`admin@demo` / `demo-only`) is simulated browser-session state only. It is not real authentication, not a security boundary, and must never authorize real operations.
- Core contains Firebase ID-token signature/claim verification. That verifier proves identity only; it does not establish roles, tenant membership, or permission.
- Core contains pure SAAAE policy evaluation, server authorization orchestration, approval verification, audit envelopes, idempotency primitives, and a Firestore Admin SDK adapter factory.
- Cloudflare Access application `LINGO SAAAE Staging Privileged Executor` exists at `saaae-staging.thelingolegacy.com`. Live account inventory shows one configured Cloudflare identity-provider reference (`965d6870-9d86-4c37-8a4c-57fc38d01d1c`) with `restrict_to_account_members: true`, automatic redirect enabled, and SCIM provisioning disabled; the application has **zero attached policies**. This verifies the provider object/configuration shape, not a human test roster or end-to-end login. It is not an effective privileged access boundary until a narrowly scoped allow policy is configured and independently tested.
- The designated non-production Firebase project ID recorded from prior owner direction is `lingo-legacy-staging`. This is the approved target designation for staging work, but project existence, ownership, billing state, region, Auth tenant, Firestore database and IAM have not been independently verified. Live repository configuration currently has an empty `.firebaserc` (`projects: {}`) and an empty root `firebase.json`; no deploy target is configured. Keep `lingo-legacy-production` excluded.
- PR #688 (SAAAE adapter hardening and this register) is merged to `main` as commit `7bee6042d3557d0cda299eec3275f7a83e406331`. Its associated GitHub Actions run `46321797975` (`Crimson Smoke UI — static validation`) ended `startup_failure`; the jobs endpoint returned zero jobs. No test steps or artifacts were produced, and no test pass is claimed. G02 remains FAIL / UNVERIFIED.

## 3. Admin requirement matrix

| Domain | Required deliverable | Current disposition | Acceptance evidence |
|---|---|---|---|
| Command Center | Unified navigation, portfolio status, module registry | Prototype merged | Browser/device QA, accessibility, route verification |
| Identity | Real IdP login, token verification, expiry/revocation, session invalidation, step-up for high risk | Partially implemented primitives; not integrated | Staging identity tests, invalid/expired/revoked token tests |
| RBAC | Server-resolved roles, permission catalogue, least privilege | Policy evaluator exists; no trusted role directory wired | Role matrix, positive/negative API tests |
| ABAC | Tenant, product, resource, environment, ownership and risk constraints | Pure evaluator exists; trusted context adapter absent | Cross-tenant/domain/resource denial tests |
| SAAAE PEP/PDP | Every privileged API checks identity, current policy and durable audit | Authorization orchestrator exists; no Admin API integration | End-to-end request trace for allow, deny, indeterminate |
| Cloudflare Access | Protected staging hostname, identity provider, explicit allow policy, device/session posture as applicable | App exists; zero policies observed | Policy export, test identities, deny-by-default proof |
| Approval workflow | Request, independent human approve/reject/revoke, exact payload binding, signature/key custody, expiry and one-time consume | Consumer primitive exists; trusted issuer/key custody absent | Signed test vectors, separation-of-duties and replay tests |
| Durable approval store | Atomic approval status and globally unique nonce consumption | Adapter hardened with nonce marker; not connected to a verified project | Emulator/concurrency tests, IAM evidence |
| Audit | Auth, denials, reads/exports, approvals, changes, outcomes, correlation IDs | Hash-chain primitive and Firestore adapter exist; global partition only | Append/verify tests, retention/restore and signed independent checkpoint |
| Audit isolation | Append-only writer, read-only auditor, independent checkpoint custody | Not configured | IAM policy evidence and independent restore/checkpoint verification |
| Idempotency | Scoped durable claims, digest conflict, replay, recovery/reconciliation | Firestore adapter primitive exists; not wired to Admin operations | Concurrent claim, replay, crash/reconcile tests |
| Users | Invite, suspend, deactivate, role change, tenant membership, session revoke | UI only | Provider-backed staging CRUD, audit and approval evidence |
| Content | Draft/review, asset rights, schedule, publish/unpublish, version/rollback | UI only | Staging workflow, rights/approval enforcement, audit events |
| Finance | Read-only reconciliation, ledgers, provider state, dual control for adjustments | UI only; no live bank/payment source in this service | Reconciled source records, separation-of-duties and no client balance writes |
| Commerce | Orders, refunds, disputes, payout approvals, provider webhooks | Not integrated | Provider sandbox contract tests, signed webhook tests, ledger reconciliation |
| Infrastructure | GitHub, Cloudflare, Firebase inventory and approved runbooks | Read-only inventory partially checked | Reconciled resource IDs, least-privilege scopes, change evidence |
| Releases | Build provenance, CI evidence, staged promotion, rollback, release authority | Blocked by G02/CI | Passing workflow jobs/artifacts and independent acceptance |
| Settings | Versioned config, change preview, approval, rollback | UI only | Staging config store and audited rollback tests |
| Audit reporting | Search, export, retention, legal hold, access review | Not integrated | Redaction tests, export log, retention/restore evidence |
| Notifications | Security alerts, approval requests, policy failure, anomaly escalation | Not integrated | Delivery/retry/suppression tests, no sensitive data leakage |
| Portfolio tenancy | Entity registry, tenant/product scoping and delegated operator access | No verified trusted directory | Canonical registry, membership and isolation tests |
| Accessibility | Keyboard, screen reader, focus, contrast, responsive behavior | Not tested | WCAG-oriented automated and manual evidence |
| Documentation | Admin handbook, role catalogue, incident runbooks, provider map | Partial source docs | Versioned runbooks and owner sign-off |
| Operations | Monitoring, alerting, backups, recovery, support ownership | Not verified | Operational readiness review and recovery exercise |

## 4. Required privileged role model

The following is the target separation model; it is not a statement that these roles are already provisioned.

- **Portfolio Owner:** policy owner and business authority; cannot self-approve an action they request.
- **Security Administrator:** manages identity integrations, policy versions, access reviews and security response; cannot bypass audit or approve their own high-impact request.
- **Platform Administrator:** manages approved platform configuration and integrations; no implicit finance or content rights.
- **Finance Administrator:** read/reconcile financial records; sensitive adjustments require separate approval.
- **Content Administrator:** manages editorial workflow; publication requires rights clearance and approval.
- **Operations Administrator:** monitors operations and prepares change requests; production promotion remains separately gated.
- **Independent Approver:** eligible human reviewer, distinct from requester, with scoped approval authority.
- **Auditor:** read-only, independently scoped access to evidence and audit exports.
- **Service/Agent Principal:** non-human identity with narrow explicit scopes; never self-approves human-required actions.

Roles must be assigned from trusted server-side records, not from client payloads, UI state, token custom claims without current membership verification, or agent instructions.

## 5. Mandatory protected-operation sequence

1. Authenticate the principal and verify token/session.
2. Resolve the principal, membership, tenant, product/domain, resource ownership and delegation from trusted records.
3. Load the current policy version and evaluate default-deny RBAC/ABAC.
4. Persist the authorization decision to the durable audit service; failure means no allow.
5. Normalize the exact operation payload and compute its canonical digest.
6. Determine approval requirement from server-side risk policy.
7. Verify the human approval signature against independently pinned key configuration, revalidate approver authority and separation of duties, and atomically consume approval plus nonce.
8. Revalidate authorization immediately before execution.
9. Claim the scoped idempotency key durably.
10. Persist audit intent before any protected side effect.
11. Execute through a trusted server-side adapter and verify the authoritative postcondition.
12. Persist outcome and complete the idempotency claim; uncertain outcomes enter reconciliation and are never blindly retried.

## 6. Staging-only completion sequence

1. Identify and verify a dedicated non-production Firebase project. The production project is prohibited for this work.
2. Confirm the project owner, billing state, region, Auth tenant, Firestore database, and data classification before provisioning.
3. Configure a dedicated staging identity provider and trusted membership/role directory.
4. Configure the Cloudflare Access identity provider and a deny-by-default policy with a narrowly scoped test allowlist supplied by the authorized owner. Do not invent email addresses or allow all users.
5. Create least-privilege service identities for approval consumption, audit writing, idempotency and operation adapters. Document Admin SDK IAM because Firestore Rules do not constrain Admin SDK calls.
6. Establish approval issuance and signing-key custody outside the repository and ordinary application database credentials.
7. Partition audit streams by trusted tenant/product/environment; create signed checkpoints with keys held outside the event store; verify restore and tamper detection independently.
8. Integrate the Admin API through server-side enforcement points. Keep the prototype demo credentials disconnected.
9. Run unit, emulator, integration, concurrency, abuse, accessibility, browser/device and recovery tests.
10. Obtain independent security review and business owner acceptance before any separately authorized promotion request.

## 7. Known blockers requiring owner/provider input

These are hard dependencies, not tasks an agent may safely guess:

- The verified non-production Firebase project ID and owner.
- Authorized staging identity-provider configuration and test identities.
- The exact human approver roster and independent separation-of-duties assignments.
- Approved signing-key custody provider, key owners, rotation and emergency revocation procedure.
- Audit retention, legal-hold, jurisdiction and independent checkpoint destination.
- Least-privilege IAM grants and verified deployment/runtime bindings.
- Provider-backed finance/commerce account scopes and explicit read/write boundaries.
- A working GitHub Actions/G02 execution path for reproducible tests and independent acceptance.
- Explicit production promotion authorization after all staging gates pass.

## 8. Security hardening included in this workstream

The current hardening change adds two Firestore transaction safeguards:

- Audit event IDs receive a deterministic marker in the same transaction as the sequence event and chain-head update. Duplicate event IDs are rejected.
- Approval consumption creates a deterministic hash-derived nonce marker in the same transaction as the approved-to-consumed transition. A nonce already used by a different approval ID is rejected.

The fake-Firestore test suite has been updated to cover duplicate audit-event rejection and cross-approval nonce replay. The changes are merged, but tests have not been executed: associated workflow run `46321797975` failed at startup and produced zero jobs. The current adapter still uses one global audit chain head and does not provide independently signed checkpoints.

## 9. Definition of complete

Admin is **COMPLETE** only when every required row is accepted with evidence, all privileged API paths enforce SAAAE server-side, staging IAM and identity are verified, all mandatory tests pass, an independent reviewer signs off, and the business owner authorizes the resulting release state.

Until then, the truthful status is **ADMIN FOUNDATION IN PROGRESS — NOT ACCEPTED**. Prototype-only UI and demo credentials are not production controls.

## 10. Explicit non-actions

This work does not merge or deploy a privileged runtime, add Cloudflare Access allow policies, create or select a Firebase project, grant IAM, generate or rotate secrets, configure billing, migrate/delete data, move money, publish content, change production routes/DNS, lift PROTECTED HOLD, or mark G02/G03–G11 as passed.
