# LINGOforge Worker Security Contract v1.0

**Status:** IMPLEMENTATION CONTRACT — NOT EXECUTED / NOT ACCEPTED  
**Canonical repository:** thelingolegacy-blip/TheLingoLegacy  
**Change vehicle:** existing Client Spine PR #851  
**Control-plane authority:** LINGOforge  
**Environment:** synthetic fixtures until a separately approved non-production environment exists  
**Gate posture:** G02 HOLD; G03/G04/G05 LOCKED; production BLOCKED

This contract defines the minimum security behavior for a future LINGOforge Edge Worker implementation. It is not a claim that the Worker, database, R2 bucket, identity provider, runner pool, or test environment currently exists or is connected.

## 1. Repository and implementation boundary

At the time this contract was authored, PR #851 contains the Client Spine CLI/evidence/pipeline package and governance documentation. It does not contain the proposed `backend/` directory, Worker entrypoint, Wrangler configuration, D1 migrations, or the named `runner_admissions`, `submissions`, and `governance_audit_log` tables. Repository code search also returned no matches for the proposed routes/tables/headers.

Therefore:
- Do not modify the unrelated `cloudflare/flagship-root/worker.js` or public-site Workers to pretend they are the LINGOforge backend.
- Do not create production bindings, choose a Cloudflare account/database/bucket, or infer resource IDs from sample names.
- Implementation must begin only after the canonical backend package location, ownership, runtime, resource registry, and staging identities are approved and recorded.
- The supplied sample backend and test suite remain design input, not executable source.

## 2. Identity and tenant isolation

### 2.1 Authentication

- Every non-public route must require a valid server-verified identity token or authenticated service identity.
- Validate issuer, audience, signature against trusted keys, expiry, not-before, token purpose, and required subject. Reject missing, malformed, expired, revoked, wrong-audience, and wrong-issuer credentials.
- Never treat `X-Tenant-ID`, `X-User-ID`, query parameters, request JSON, or caller-selected hostnames as proof of identity or tenant membership.
- If a tenant header is accepted for routing compatibility, compare it with the tenant resolved from verified claims and reject any mismatch; authorization always uses the verified tenant.
- Never log bearer tokens, cookies, secrets, full identity assertions, or unnecessary personal data.

### 2.2 Authorization

- Resolve principal, tenant, roles, scopes, and status server-side from verified claims plus authoritative membership/policy data.
- Default deny. Unknown role, missing membership, stale policy, dependency failure, and ambiguous authorization all deny.
- Separate customer, service-worker, operator, reviewer, approver, and release-executor identities.
- Operator queue and audit endpoints require an operator role plus explicit scope. Customer and ordinary service identities cannot enumerate cross-tenant queues.
- Release authorization is not an operator role. It requires a separate approval record and cannot be inferred from a request header, environment variable, CLI flag, or generic admin claim.
- Enforce tenant scope in every read, write, list, count, audit lookup, object lookup, and mutation. Apply scope in the database query itself, not only after fetching rows.

### 2.3 Required authorization outcomes

| Request condition | Required outcome |
|---|---|
| Missing/invalid identity on protected route | 401 |
| Valid identity, insufficient role/scope | 403 |
| Verified tenant mismatch | 403; no data access |
| Unknown tenant or inactive membership | deny; no fallback tenant |
| Authorization service unavailable | fail closed; no protected data access |
| Anonymous request to operator queue | 401 |
| Authenticated non-operator to operator queue | 403 |
| Operator from tenant A requesting tenant B records | 403 or tenant-scoped empty result per API contract; never disclose B data |

## 3. Request and input controls

- Accept only documented HTTP methods and media types. Reject unsupported methods with 405 and an `Allow` header.
- Parse JSON with strict byte limits before decoding; reject malformed JSON, invalid UTF-8, duplicate keys where parser policy permits detection, unknown fields when schema is closed, and invalid field types.
- Validate every request against a versioned schema. Apply normalization before canonical hashing.
- Set route-specific body-size limits, field-length limits, collection limits, pagination caps, and rate limits.
- Use server-generated identifiers. Treat caller-supplied identifiers as untrusted selectors and authorize every referenced resource.
- Require idempotency keys for retryable create/admit operations. Scope idempotency keys by authenticated principal and tenant; persist request digest and result atomically.
- Use parameterized database statements. Never concatenate user-controlled values into SQL, shell commands, JSON, paths, log formats, or provider commands.
- Return stable, non-sensitive error envelopes. Do not expose stack traces, SQL, provider tokens, tenant existence, internal paths, or infrastructure metadata.

## 4. CORS and browser boundary

- CORS allowlist must be explicit per environment and contain only approved exact origins.
- No wildcard origin when credentials are allowed. Never reflect arbitrary Origin.
- Validate preflight method and requested headers against route policy. Add `Vary: Origin` where responses vary by origin.
- CORS is not authentication. Non-browser clients must still pass authentication and authorization.
- Reject ambiguous paths, encoded slash/backslash, dot segments, invalid percent encodings, control characters, and unexpected double-encoding before route authorization.

## 5. Runner admission and capacity

- Admission must be an atomic operation at the authoritative coordination layer. A read-count-then-insert sequence is prohibited.
- Enforce global, tenant, worker-class, and policy-specific capacity limits in one atomic transaction/conditional write or a correctly fenced lease mechanism.
- Admission record includes server-generated admission ID, principal/service identity, tenant, worker class, policy version, idempotency key, creation/expiry, state, and immutable audit correlation ID.
- Expired leases must not count as active; lease renewal and release must be authenticated, tenant-scoped, idempotent, and fenced against stale workers.
- Revoke credentials and stop/contain a worker on policy failure, identity revocation, lease expiry, or incident.
- Capacity saturation returns 429 with a stable retry hint where safe. Storage/policy dependency failure returns fail-closed 503/423 per route contract, never an optimistic admission.
- Concurrency invariant: for every capacity scope, active non-expired admissions must never exceed its configured maximum, including simultaneous requests, retries, worker restarts, and partial failures.

## 6. Submission integrity and audit

- Validate submission schema and tenant/principal authorization before persistence.
- Canonicalize the accepted payload deterministically, version the canonicalization algorithm, and calculate SHA-256 over the exact canonical byte sequence.
- Persist submission, digest, and corresponding audit event in one database transaction or a durable outbox pattern with reconciliation; do not report durable audit success if it was not committed.
- Audit event includes actor/service identity, tenant, action, gate code, target ID, payload digest, policy version, timestamp, correlation ID, and outcome. Minimize retained personal data.
- Audit records are append-only to application identities. No ordinary Worker endpoint may update/delete historical audit rows.
- A SHA-256 digest proves byte equality only. It is not a signature, actor identity, trusted execution attestation, or approval.
- Independently recompute digests during verification. Reject malformed or mismatched digests.

## 7. Payment and G05 default-deny contract

- All payment, settlement, transfer, cash-out, redemption, and other value-moving routes remain disabled while G05 is locked or unresolved.
- The effective lock must be read from one canonical server-controlled policy source, not a caller header, build-time default, or unverified secret convention.
- Missing, malformed, stale, unavailable, or contradictory lock state means LOCKED.
- Route middleware must enforce the lock before creating intents, writing ledger entries, calling providers, or mutating balances.
- A denied request returns 423 and creates no financial side effect.
- Durable audit evidence for the denial is attempted through a fail-closed audit path. If audit storage is unavailable, the payment route remains denied and the system raises a separate audit-integrity incident; it must never fail open to preserve availability.
- G05 unlock is outside this Worker contract. It requires a separately scoped, attributable, expiring human approval tied to exact release candidate, artifact digests, environment, account/resource, policy version, and requested action, followed by independent verification and remote readback. No script flag or environment variable can unlock G05.

## 8. R2 media access

- Treat object keys, tenant prefixes, metadata, content type, cache directives, and object existence as untrusted inputs.
- Public media must be explicitly allowlisted by asset policy; private media requires authenticated tenant-scoped authorization.
- Never accept a raw bucket name, arbitrary object URL, or tenant prefix from the caller.
- Normalize and validate object keys; reject traversal, encoded separators, control characters, ambiguous encodings, and keys outside the authorized namespace.
- Verify object metadata and expected content type. Apply safe content-disposition and cache policy; do not serve active content from an untrusted origin.
- Where an asset digest is recorded, independently recompute or verify trusted object metadata against the canonical digest before treating the object as verified.
- Missing object returns 404 without leaking whether an unauthorized tenant's object exists.
- R2 outage or integrity uncertainty must be reported as dependency unavailable/unverified, not as healthy or G03 PASS.

## 9. Health and readiness semantics

- Liveness answers only whether the Worker process can answer.
- Readiness reports whether required dependencies and configuration are available for the requested service class.
- `OPERATIONAL` is prohibited unless all mandatory dependencies for that declared service class have been checked successfully and the response is bound to the actual environment/resource/version.
- Health output must not expose secrets, tenant data, bucket keys, database connection details, or internal tokens.
- Report separate dependency states and a correlation/version identifier. A D1 row count or successful HTTP response alone is not readiness.
- Missing D1/R2 bindings, failed dependency probes, invalid policy, unavailable identity keys, or unverified deployment identity must return not-ready/blocked.
- Health telemetry never independently proves G02 PASS; trusted worker execution and independent evidence remain required.

## 10. Mandatory acceptance test groups

The eventual Vitest + Miniflare suite must implement at least these groups. These are acceptance requirements, not evidence that tests currently exist or pass.

| Group | Required cases | Expected invariant |
|---|---|---|
| AUTH-01 | Missing, malformed, expired, wrong issuer/audience, revoked token | Protected routes deny |
| AUTH-02 | Customer, service, operator, reviewer, approver role matrix | Least privilege; explicit scopes |
| TENANT-01 | Spoofed X-Tenant-ID and mismatched claims | No cross-tenant access |
| TENANT-02 | List/detail/count/audit/object IDOR attempts | Query-level tenant isolation |
| OPS-01 | Anonymous and non-operator queue requests | 401/403; no records returned |
| INPUT-01 | Invalid JSON, oversized body, wrong content type, schema/type/length errors | Rejected before persistence |
| INPUT-02 | Duplicate idempotency key, same and different payload digest | Deterministic replay; conflicts rejected |
| ADMIT-01 | Parallel requests at N-1, N, N+1 and global/tenant limits | Active count never exceeds limit |
| ADMIT-02 | Expired lease, renew/release replay, stale fencing token | Stale worker cannot retain capacity |
| DB-01 | D1 unavailable, transaction abort, partial/outbox failure | No false success; recoverable consistency |
| AUDIT-01 | Audit write failure, tampered row, altered digest | Action remains safe; integrity incident surfaced |
| PAY-01 | G05 true, missing, malformed, stale, unavailable, contradictory | Every value-moving route remains locked |
| PAY-02 | All payment route aliases/methods and provider failure | No side effects while locked |
| R2-01 | Public allowlist, private authorized/unauthorized, traversal, content type | Only permitted objects served |
| R2-02 | Missing object, bucket outage, corrupt metadata/digest | 404 or dependency failure; never false PASS |
| CORS-01 | Approved origin, hostile origin, credentials, OPTIONS, requested headers | Exact allowlist; no origin reflection |
| ROUTE-01 | Wrong methods, encoded slash, dot segments, double encoding | Stable rejection before routing |
| LIMIT-01 | Rate, pagination, request size and burst limits | Resource usage bounded |
| HEALTH-01 | D1/R2/auth/policy unavailable and version mismatch | Not-ready/blocked, never OPERATIONAL |
| OBS-01 | Correlation propagation, redaction, audit traceability | No secrets in logs; events correlated |

### 10.1 Concurrency test requirements

- Use a barrier so all admission attempts begin together.
- Run repeated trials with more requests than capacity, not only one sequential loop.
- Assert database state after all responses settle; count only valid, unexpired, non-revoked leases.
- Inject storage latency and transaction conflicts.
- Test retry and idempotency replay while the capacity boundary is saturated.
- Record seed, concurrency, configured limits, test image and runtime versions in the test report.
- A passing local/Miniflare concurrency test is necessary but not sufficient for distributed production admission; the actual coordination primitive requires a separately admitted integration test.

## 11. Test harness prerequisites

Before adding `backend/vitest.config.ts` or running `npm ci`, the repository must contain and review:
- canonical backend package directory and Worker entrypoint;
- pinned Node, Wrangler, Vitest, `@cloudflare/vitest-pool-workers`, and compatible workerd versions;
- committed lockfile and dependency provenance;
- Wrangler config with synthetic test bindings and no production account identifiers/secrets;
- reviewed D1 migration set and migration version table;
- test-only D1/R2 bindings, deterministic fixtures and teardown;
- typed environment declarations for `DB`, `MEDIA_BUCKET`, migration fixtures and auth verifier;
- a test identity issuer/key fixture that cannot be trusted in staging or production;
- tests that prove the actual route middleware and database query paths are exercised.

The test setup must fail if a required binding, migration, fixture, or schema version is absent. Never silently skip a security suite.

## 12. Status and release boundary

- Worker security contract: DEFINED / IMPLEMENTATION NOT PRESENT.
- Backend package and Worker entrypoint: NOT FOUND in the reviewed PR branch.
- D1/R2 resource identity and bindings: NOT VERIFIED.
- Vitest/Miniflare acceptance suite: NOT IMPLEMENTED / NOT RUN.
- LINGOforge admitted-worker execution: NOT PERFORMED.
- Independent security acceptance: NOT PERFORMED.
- G01: BASELINE REVIEW REQUIRED.
- G02: HOLD.
- G03/G04/G05: LOCKED.
- Production: NOT AUTHORIZED.

No Worker code, Wrangler configuration, D1 migration, R2 bucket, secret, payment control, route, or deployment is changed by this contract. The next code implementation must be made in the approved canonical backend package after its location and resource bindings are established; it must not be fabricated by adapting the unrelated flagship website Worker.
