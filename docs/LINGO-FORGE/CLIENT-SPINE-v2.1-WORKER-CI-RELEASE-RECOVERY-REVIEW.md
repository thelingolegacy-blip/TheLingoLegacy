# LINGOforge Client Spine — Worker Test, CI and Recovery Proposal Review

**Disposition:** REVIEWED / NOT ACCEPTED / NO EXECUTION  
**Applies to:** proposed Vitest + Miniflare suite, GitHub Actions workflow, promotion script and rollback script supplied for Client Spine v2.0.0  
**Canonical authority:** existing LINGOforge control plane and PR #851  
**Current hold:** G02 HOLD; G03–G05 LOCKED; production BLOCKED

This review records source-level findings only. The proposed files were not present at the supplied paths in the PR #851 branch at review time. No workflow, test, Wrangler command, promotion, rollback, secret update, Worker deployment, D1 migration, bookmark, or restore was executed.

## 1. Decision

Retain Vitest + Miniflare as a candidate local/isolated Worker test harness after the defects below are corrected. Do not accept the supplied workflow as a trusted execution foundation. GitHub Actions may, if separately approved, provide source-control diagnostics only and must label its results LOCAL_UNTRUSTED or GITHUB_HOSTED_UNTRUSTED; it cannot satisfy G02/G03 or substitute for admitted LINGOforge workers.

Do not add or execute the supplied promotion or rollback scripts. They contain unsafe authorization, state-source, rollback, evidence, and D1 recovery assumptions. Replace them with non-mutating request/plan interfaces first, then LINGOforge-controlled executor adapters after the control plane, provider identity, and independent authorization contracts exist.

## 2. Vitest + Miniflare findings

| ID | Severity | Finding | Required correction |
|---|---|---|---|
| VT-01 | High | __dirname is used in an ESM-style TypeScript config without defining it. | Derive the config directory from fileURLToPath(import.meta.url) and resolve all paths from that stable location. |
| VT-02 | High | TEST_MIGRATIONS is an untyped custom binding and setup assumes migration application always succeeds. | Add explicit test binding types, validate the migration list, fail setup on migration errors, and prove schema version after application. |
| VT-03 | Critical | Health test treats status OPERATIONAL as acceptable based on a D1 count alone. | Separate liveness from readiness; verify D1 query, R2 binding, required configuration, auth dependency and telemetry. Missing dependencies must be BLOCKED/unready, never operational. |
| VT-04 | Critical | Queue test asserts anonymous /api/ops/queue access returns 200, institutionalizing the disclosed authorization vulnerability. | Require authenticated operator identity and role; assert anonymous, wrong-role, expired, revoked and cross-tenant requests are denied. |
| VT-05 | High | Admission capacity test is sequential and cannot detect concurrent oversubscription. | Add concurrent barrier-based requests at capacity and assert atomic admission never exceeds global/tenant limits. Test idempotency and admission expiry/release. |
| VT-06 | Critical | Tests trust X-Tenant-ID as caller identity. | Derive tenant from verified server-side claims and test spoofed/mismatched tenant headers, cross-tenant reads and writes, IDOR and tenant-scoped audit queries. |
| VT-07 | High | Submission test checks only a successful happy path and a 64-hex digest. | Independently recompute digest from canonical payload bytes; test malformed JSON, schema violations, oversized bodies, wrong content type, duplicate idempotency key, abuse limits and DB partial failure. |
| VT-08 | High | Payment test checks 423 and one audit row but not default-deny behavior when lock configuration is missing, malformed or audit storage fails. | Prove all payment/settlement routes remain denied on absent/invalid state. Audit failure must not accidentally open the route; distinguish denied response from verified durable audit. |
| VT-09 | High | R2 test verifies only a four-byte object is returned; it does not verify auth, tenant/asset policy, digest, content-type safety or cache behavior. | Add authenticated access policy, object allowlist, metadata/content validation, independently recomputed checksum, range/cache tests and cross-tenant denial. |
| VT-10 | Medium | Tests do not isolate database state by test worker or prove cleanup after failed tests. | Use deterministic unique fixtures and robust setup/teardown; avoid cross-file races and ensure R2 objects are removed. |
| VT-11 | High | SELF.fetch and direct worker.fetch are mixed without a documented reason. | Standardize request paths; use direct invocation only where execution-context behavior is specifically under test. |
| VT-12 | High | No negative tests cover CORS, OPTIONS, methods, route traversal, error shape, rate limiting or request-size limits. | Add contract and abuse tests for all externally reachable routes and methods. |

A test that expects an insecure behavior to succeed is a regression, not evidence.

## 3. GitHub Actions workflow findings

1. runs-on ubuntu-latest makes GitHub-hosted execution the test runner. This conflicts with canonical LINGOforge execution authority and cannot produce trusted G02/G03 evidence.
2. If retained for source diagnostics, every job and artifact must carry an explicit untrusted trust class; it must not update gate state, release status, or acceptance records.
3. actions/checkout@v4, actions/setup-node@v4, and subosito/flutter-action@v2 are mutable major-version tags. Pin actions to reviewed full commit SHAs and record resolved toolchain.
4. The workflow runs node scripts/validate-lingoforge-ci.mjs from repository root, but no proof is provided that this path exists in the canonical branch or validates the canonical manifest semantically.
5. The workflow installs backend dependencies but the supplied backend package.json and lockfile are not included. npm ci must not run without a committed, reconciled lockfile and approved dependency policy.
6. wrangler deploy --dry-run is not gate acceptance and may load deployment configuration; treat it as a build diagnostic only, with no account credentials or provider mutation permissions.
7. Flutter analysis is not Flutter test/build evidence. Add explicit unit/widget tests and declared platform builds in admitted LINGOforge workers.
8. The workflow omits explicit permissions minimization, concurrency policy, timeout, artifact retention, dependency provenance, secret scanning, SBOM and failure classification.

**Disposition:** no trusted CI workflow is accepted from this proposal. If a diagnostic workflow is later added, name and document it as source-control diagnostics only, with read-only permissions and no release/deploy secrets.

## 4. Release promotion script — blocking defects

| ID | Severity | Finding | Required correction |
|---|---|---|---|
| RP-01 | Critical | HUMAN_AUTHORIZE=true is a caller-controlled environment variable, not authenticated human authorization. | Require independently verifiable LINGOforge approval bound to exact candidate, artifact digests, account, environment, target, scope, expiry, nonce and approver identity. |
| RP-02 | Critical | Script may set G05_PAYMENTS_LOCKED=false and deploy without checking canonical G05 lock state or approved release policy. | Keep G05 locked. A script flag must never unlock it. Unlock requires distinct policy-approved authorization and remote readback. |
| RP-03 | Critical | wrangler versions deploy at 100% is a production traffic mutation, but target account/environment and exact tested artifact are not independently bound. | Route promotion through LINGOforge executor after independent authorization and candidate digest verification. |
| RP-04 | High | D1 bookmark output is parsed using assumed JSON fields and command availability/semantics are not verified for pinned Wrangler. | Pin Wrangler, use documented provider APIs/commands, validate account/database ID and environment, and store exact provider receipt. |
| RP-05 | Critical | Health probe checks only status and lock boolean; response is not authenticated or bound to promoted Worker version. | Verify provider account/resource/version identity, authenticated readiness, serving version, dependencies, and effective remote lock state. |
| RP-06 | Critical | Receipt unconditionally lists G01–G05 as gates_verified despite running only static validation and one shallow health probe. | Record each stage actual state separately; never manufacture gate PASS entries. Missing reviews/evidence remain BLOCKED/UNVERIFIED. |
| RP-07 | High | Receipt uses shell interpolation without schema validation or exclusive immutable creation. | Use structured serialization, strict schema validation, unique exclusive output, sanitized fields and independent digest verification. |
| RP-08 | High | Receipt SHA-256 is called a signed promotion receipt although it is only an unsigned checksum. | Label unsigned until protected signing service signs exact canonical receipt and independent verifier checks trust. |
| RP-09 | High | No verification binds pre-release D1 bookmark to exact database ID, account, environment, schema and backup retention. | Capture provider-verified resource identity and recovery metadata; no promotion until evidence is complete. |
| RP-10 | Critical | Local script executes provider mutations directly, bypassing LINGOforge orchestration/admission. | Replace with request-only command; actual execution belongs to admitted LINGOforge release executor. |

## 5. Rollback script — blocking defects

| ID | Severity | Finding | Required correction |
|---|---|---|---|
| RB-01 | Critical | wrangler secret put G05_PAYMENTS_LOCKED errors are swallowed with || true; script proceeds even if lock was not applied. | Never suppress lock errors. Confirm effective remote lock with authenticated readback and safe denial probe before rollback. |
| RB-02 | Critical | Sample Worker reads env.G05_PAYMENTS_LOCKED as a variable; setting a Worker secret with same name is not proof that runtime binding or effective lock source changes. | Define one canonical remote control mechanism and test exact deployed binding/control behavior. |
| RB-03 | Critical | Rolling back to an older Worker may remove or bypass emergency lock. | Verify target-version compatibility with independently engaged lock; reject rollback if target can weaken it. |
| RB-04 | Critical | wrangler rollback command semantics/version and target identity are assumed; no provider/account/environment/resource preflight exists. | Use pinned supported API semantics through LINGOforge; verify exact Worker and target version before execution. |
| RB-05 | Critical | D1 restore is bundled into rollback and can destroy newer data without separate approval or impact/replay plan. | Worker rollback and D1 recovery must be separate workflows with distinct authorization, incident ticket, target validation, rehearsal and evidence. |
| RB-06 | Critical | SQL is assembled by interpolating TARGET_VERSION_ID, timestamp and other values into --command, allowing quote/injection and malformed-record risks. | Use parameterized approved audit writer API; never build SQL from shell strings. |
| RB-07 | High | Incident reason is interpolated into JSON without escaping; quotes, backslashes or control characters can corrupt receipt. | Use JSON serializer and strict schema validation. |
| RB-08 | High | Rollback evidence hash is unsigned and D1 audit write occurs after restore, where it may fail or refer to changed schema. | Persist immutable incident evidence before mutation through governance evidence service; append provider receipts independently after. |
| RB-09 | Critical | Health verification repeats shallow OPERATIONAL check and does not verify actual serving version or lock behavior. | Verify serving version, resource identity, readiness, route behavior and effective lock independently. |
| RB-10 | High | No explicit stop/escalation state exists for partial completion, ambiguous provider responses or failed postchecks. | Model each operation separately with PASS, FAIL, UNVERIFIED, BLOCKED and UNKNOWN; stop on ambiguity and preserve evidence. |

## 6. Required safe implementation order

1. Preserve this review and original proposal as unaccepted candidate material.
2. Correct Worker security contract first: identity, tenant scope, operator RBAC, validation, rate limits, CORS, R2 access and default-deny payment behavior.
3. Implement Vitest + Miniflare tests that assert corrected security contract, including negative and concurrency cases.
4. Keep GitHub Actions out of trusted execution. If diagnostic automation is desired, add it only as explicitly untrusted and read-only.
5. Implement request-only release and recovery plan generation; no provider mutation.
6. Define LINGOforge executor interfaces and authenticated provider identity/approval contracts.
7. Implement separate Worker rollback and D1 recovery adapters, each with independent authorization and rehearsals.
8. Execute complete suite in admitted LINGOforge workers using pinned images/toolchains and capture immutable evidence.
9. Obtain independent security/QA acceptance. Keep G02–G05 and production hold unchanged until canonical authority records otherwise.

## 7. Current status

- Proposal source review: COMPLETE.
- Proposed Vitest/Miniflare suite: NOT ACCEPTED; not executed.
- Proposed GitHub Actions workflow: NOT ACCEPTED as trusted execution.
- Proposed promotion script: BLOCKED; do not execute.
- Proposed rollback script: BLOCKED; do not execute.
- Cloudflare Worker/D1/R2 changes: NONE.
- Secrets or payment controls: NONE.
- LINGOforge worker execution: NOT PERFORMED.
- G01: BASELINE REVIEW REQUIRED.
- G02: HOLD.
- G03/G04/G05: LOCKED.
- Production: NOT AUTHORIZED.
- Canceled work: remains canceled.
