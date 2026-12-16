# LINGOforge Client Spine v2.1 — Controlled Pipeline, Release and Recovery

**Disposition:** DESIGN / IMPLEMENTATION BASELINE — NOT ACCEPTED  
**Repository:** `thelingolegacy-blip/TheLingoLegacy`  
**Baseline commit:** `6ea9848f3d6141e6ffd698302d7c9ce6039d73da`  
**Control-plane mode:** `PROTECTED_BUILD_AND_RECOVERY`  
**Active hold:** G02  
**Production deployment:** BLOCKED  
**G02:** HOLD  
**G03–G05:** LOCKED

> This document is a governed implementation specification and reconciliation record. It does not claim that the separate `lingo-forge-client-spine` candidate exists in this repository, that any proposed implementation has executed, that any gate has passed, or that production is authorized.

## 1. Purpose and authority

This specification defines one coherent Client Spine lifecycle for local verification, evidence generation, independent verification, isolated builds, release requests, controlled deployment, incident containment, Worker rollback, and separately authorized D1 recovery.

The canonical LINGOforge control plane and its existing `.forge/manifest.yaml` remain authoritative. This document adds no competing manifest, gate hierarchy, runner registry, release authority, or payment-control system.

Authority order:

1. Canonical LINGOforge control-plane manifest and approved policy.
2. Approved repository and product contracts, schemas, environment registry, and resource inventory.
3. LINGOforge admission, execution, evidence, approval, and release records.
4. GitHub source-control records: repository, branch, commit, PR, review, and source diff.
5. Provider observations for the exact named account, environment, resource, and deployed version.
6. Human-readable dashboards and reports, which are views only and never override underlying records.

**Execution authority:** LINGOforge is the canonical build, engineering, automation, testing, orchestration, and release platform. GitHub remains source control. GitHub-hosted runners are not trusted G02/G03 execution evidence. AppDeploy is excluded. A local shell, developer workstation, Wrangler command, workflow definition, or CI status label cannot substitute for an admitted LINGOforge worker and inspectable execution record.

## 2. Non-negotiable invariants

- Fail closed when a required control, identity, policy, binding, record, or provider response is absent, malformed, stale, ambiguous, or unverifiable.
- Never mutate production during verification, candidate generation, or build.
- Never deploy before exact candidate identity, target environment, policy decision, and release authorization have been independently verified.
- Never rebuild a different artifact for promotion and describe it as the tested candidate.
- Never treat SHA-256 checksums as a digital signature. Checksums provide integrity comparison, not signer identity or authorization.
- Never allow evidence generation to overwrite or legitimize evidence under verification.
- Never let a script downgrade a failed, skipped, missing, or unknown required stage to success.
- Never let local Wrangler configuration, local environment variables, or manifest edits establish remote G05 enforcement.
- Never couple Worker rollback and D1 time-travel restoration into one automatic transaction.
- Never rewrite, replace, weaken, or infer a change to canonical gate state or production hold.
- Never restore canceled work.
- Never expose secrets, raw credentials, private keys, unnecessary PII, or production data in logs, test fixtures, or evidence.
- No agent or implementer may independently accept its own high-risk work or authorize its own release.

## 3. Canonical repository and candidate boundary

The inspected canonical Core repository is `thelingolegacy-blip/TheLingoLegacy`, default branch `main`. Its current manifest identifies `ForgeControlPlane`, mode `PROTECTED_BUILD_AND_RECOVERY`, active hold `G02`, production deployments `BLOCKED`, G02 `HOLD`, and G03/G04/G05 `LOCKED`.

The supplied `init-lingo-spine.sh` generates a separate directory named `lingo-forge-client-spine`. The supplied scripts were not found at the root paths of the canonical Core repository during this review. They must therefore remain an unaccepted external candidate until their actual source location, owner, revision, and custody are established.

Do not copy the candidate wholesale into Core. First reconcile ownership, license, source history, dependencies, secrets, product scope, and deployment boundaries. If a dedicated repository is later approved, its identity and relationship to Core, Web, Enterprise, and product repositories must be recorded in the canonical repository registry.

## 4. Lifecycle and state machine

Required lifecycle:

`PRESERVED → CANDIDATE → BUILT → EVIDENCE_GENERATED → INDEPENDENTLY_VERIFIED → ACCEPTED → RELEASE_AUTHORIZED → DEPLOYED → POSTCHECKED → CLOSED`

Any state may transition to `BLOCKED`, `FAILED`, `UNKNOWN`, or `QUARANTINED`. No state transition may skip a predecessor.

| State | Minimum entry proof | Permitted effect |
|---|---|---|
| PRESERVED | source revision, clean snapshot, custody record | read-only inspection |
| CANDIDATE | scoped requirements, target matrix, dependency lock | candidate metadata only |
| BUILT | admitted worker, pinned image/toolchain, build logs and output digests | non-production artifacts |
| EVIDENCE_GENERATED | immutable candidate ID and evidence manifest | append evidence |
| INDEPENDENTLY_VERIFIED | digest, provenance, schema, identity and policy checks | verification decision |
| ACCEPTED | independent QA/security acceptance for exact artifact set | accept that exact candidate only |
| RELEASE_AUTHORIZED | human approval with target, artifact set, expiry and change window | allow one scoped promotion |
| DEPLOYED | executor receipt and provider version/resource identity | deploy to authorized environment |
| POSTCHECKED | serving-version confirmation, probes and security checks | close or incident |
| CLOSED | evidence retention, monitoring handoff and review record | administrative closeout |

A commit change, artifact change, dependency change, environment change, policy change, or material configuration change invalidates affected evidence and requires re-verification.

## 5. Stage architecture and script contracts

### 5.1 Evidence generation

Canonical entry point: `scripts/generate-evidence-bundle.mjs`.

Responsibilities:
- Read only an explicitly declared artifact inventory.
- Reject absolute paths, traversal, symlinks, devices, sockets, directories where a file is required, duplicate paths, and paths outside approved repository roots.
- Resolve and record canonical repository-relative paths.
- Compute SHA-256 over exact file bytes.
- Record source repository ID/name, commit SHA, tree identity where available, candidate ID, artifact media type, byte size, and generation timestamp.
- Write a new immutable evidence record to a unique candidate-specific destination; never overwrite the record being verified.
- Label the output `UNSIGNED_CHECKSUM_MANIFEST`, not signed evidence.
- Do not assert execution, provenance, acceptance, or release status.

### 5.2 Independent evidence verification

Canonical entry point: `scripts/verify-evidence-bundle.mjs`.

Responsibilities:
- Operate read-only on a frozen evidence manifest and exact artifact set.
- Validate strict schema, required fields, digest format, byte size, path containment, duplicate detection, candidate identity, repository identity, commit identity, and artifact existence.
- Recompute each digest independently from the bytes at the resolved path.
- Compare actual digest and size with the manifest; fail on any mismatch.
- Validate provenance against an authenticated LINGOforge execution record. A local manifest cannot self-assert worker identity or trusted execution.
- Verify any digital signature only when a protected signing identity, certificate/key identifier, signature bytes, trust chain, revocation/validity policy, and verifier are present. Otherwise report `UNSIGNED`.
- Emit a separate immutable verification report; never rewrite source evidence.
- Return nonzero for missing, malformed, unverifiable, or mismatched evidence.

### 5.3 Governance validation

Canonical entry point: `scripts/validate-lingoforge-ci.mjs`.

Responsibilities:
- Load the existing canonical manifest and referenced schemas through the approved parser.
- Validate the manifest API version, kind, metadata, gate states, active hold, department registry, environment registry, execution policy, and artifact schema references.
- Reject unknown or duplicate department IDs, undeclared evidence types, unsafe environment aliases, unapproved deployment targets, and attempts to weaken canonical controls.
- Verify gate prerequisites from evidence records, not source-code substring searches or booleans.
- Never rewrite the manifest or update gate status.
- Report each check as `PASS`, `FAIL`, `BLOCKED`, `SKIPPED`, or `UNKNOWN` with evidence references.

### 5.4 Non-mutating pipeline verification

Canonical entry point: `scripts/verify-forge-pipeline.sh`.

Required stages:
1. Validate argument grammar and approved repository-relative paths.
2. Validate canonical configuration and schemas.
3. Verify existing evidence without generating or modifying it.
4. Validate provenance and execution records.
5. Run permitted local static checks, explicitly labeled `LOCAL_UNTRUSTED`.
6. Optionally run a runtime probe, separately labeled `RUNTIME_OBSERVATION`, never as G02 acceptance.
7. Emit one structured result covering every stage.
8. Exit nonzero if any required stage is failed, blocked, skipped, or unknown.

Required JSON result fields:
- `schema_version`, `run_id`, `candidate_id`, `repository`, `commit_sha`, `started_at`, `finished_at`;
- `mode`, `trust_class`, `environment`, `overall_status`, `exit_code`;
- `stages[]` with `stage_id`, `status`, `started_at`, `finished_at`, `duration_ms`, `exit_code`, `command_id`, `evidence_refs[]`, and sanitized `diagnostics[]`;
- `evidence_refs[]` with immutable object IDs, digests, sizes and retention class;
- `limitations[]` and `blocked_reasons[]`.

Stdout may be structured JSON in JSON mode; stderr must preserve sanitized diagnostic detail. No output mode may suppress the evidence required to explain a failure.

### 5.5 Build-only workflow

Canonical entry point: `scripts/build-client-spine.sh`.

- Resolve exact source revision, lockfiles, SDKs, compiler versions, container image digest, build flags and environment.
- Admit work only through LINGOforge worker policy.
- Build Worker, Flutter Web, iOS, Android, and any additional declared target independently.
- Run unit, contract, integration, static security, dependency, secret, accessibility, and platform-specific checks where applicable.
- Use synthetic or approved masked data and non-production credentials only.
- Record each target as `PASS`, `FAIL`, `BLOCKED`, or `NOT_APPLICABLE` with rationale.
- Package outputs once and compute digests; no deployment side effect.
- Never silently assume Flutter output directories, Pages project names, Worker names, account IDs, or environment selection.

### 5.6 Release request and executor

Entry points:
- `scripts/request-forge-release.sh`
- `scripts/deploy-client-spine.sh` (compatibility entry point only; no direct provider deployment).

The request must bind an exact immutable candidate to:
- repository ID/name and commit SHA;
- artifact IDs, byte sizes, digests, SBOM and provenance;
- accepted test/security/accessibility evidence;
- named provider account, environment, project, Worker, Pages project, database and resource identifiers;
- explicit target allowlist and denied targets;
- migration plan and backup reference, if applicable;
- rollback target and compatibility proof;
- human approver identity, approval reference, scope, expiry, change window and one-time request nonce.

The executor must independently retrieve the authorization and candidate record from LINGOforge, verify policy and target identity, then perform only the approved action. A local flag, shell confirmation, GitHub label, PR merge, or workers.dev URL is not authorization. Production remains blocked while the canonical hold is active.

### 5.7 Post-deployment verification

Required observations:
- provider account and environment identity;
- deployed Worker script/resource ID and exact version/deployment ID;
- Pages project, deployment ID and immutable asset digest;
- actual serving version, not merely uploaded version or URL;
- route and origin mapping;
- health, dependency, API contract, authorization, privacy, payment-lock and audit-continuity probes;
- synthetic transaction or non-mutating test that cannot create real charges or customer side effects;
- error, latency, availability and rollback-watch window.

A missing URL, skipped probe, unavailable provider response, or unknown serving version cannot be interpreted as success.

## 6. Recovery architecture

Recovery is three separate operations, with separate authorization and evidence.

### 6.1 Incident preservation

Before changing anything:
- declare incident ID and severity;
- identify incident commander and operator;
- capture exact provider account, environment, resource ID, current serving version and deployment history;
- preserve logs, traces, metrics, configuration snapshots, audit records and relevant artifact digests;
- preserve timestamps and chain of custody;
- redact secrets and unnecessary personal data;
- record last-known-good candidate and compatibility constraints.

### 6.2 Emergency lock engagement

Entry point: `scripts/engage-emergency-lock.sh`.

- Use only the authorized LINGOforge execution path and approved remote control API.
- Confirm target account, environment, Worker/resource identity and current serving version before mutation.
- Require explicit human emergency-control approval and an incident ID.
- Engage the remote payment/settlement deny control using the approved mechanism.
- Independently read back the effective serving control and test a safe denied request.
- Record control version, actor, provider receipt, timestamp, probe and audit event.
- If remote state cannot be confirmed, report `LOCK_STATE_UNKNOWN`; do not claim locked and do not proceed with application rollback.
- Never write local Wrangler variables or the canonical manifest as a substitute for remote enforcement.

### 6.3 Worker rollback

Entry point: `scripts/rollback-client-spine.sh`.

- Require a distinct rollback authorization bound to exact account, environment, Worker/resource ID, target version, incident ID and expiry.
- Verify target version exists and is recoverable.
- Verify compatibility with the independently confirmed emergency lock and current D1 schema.
- Confirm that the rollback will not remove, bypass, or downgrade emergency controls.
- Execute only through the LINGOforge recovery executor.
- Treat a failed or ambiguous rollback as `FAILED` or `UNKNOWN`; stop and escalate.
- Verify the actual serving version and application health afterward.
- Do not restore D1 implicitly and do not regenerate or overwrite pre-incident evidence.

### 6.4 D1 recovery

Entry point: `scripts/recover-d1.sh`.

D1 restoration is not part of Worker rollback. It requires:
- separate human authorization and recovery ticket;
- exact Cloudflare account, database ID, database name, environment and binding;
- validated RFC 3339 timestamp and provider-supported recovery window;
- backup/snapshot existence, age, integrity, retention and restore feasibility;
- impact analysis, data-loss window, replay/reconciliation plan and dependent-service compatibility;
- approved maintenance window and operator;
- explicit confirmation of the exact target and restore point;
- isolated rehearsal where available;
- pre-restore snapshot or other provider-supported recovery checkpoint;
- execution receipt, post-restore integrity checks and application compatibility tests.

If any prerequisite is missing, D1 remains unchanged. A dry run may validate syntax and read-only target metadata but must not claim restore feasibility unless the provider confirms it.

## 7. Worker application security contract

The supplied Worker prototype is not production-ready. Required application controls:

### Identity and authorization
- Authenticate all operator and privileged routes server-side.
- Use LINGO ID/SAAAE policy where approved; do not invent a parallel admin token.
- Enforce role, tenant, product and environment scope on every privileged request.
- Deny by default; reject absent, expired, invalid, revoked and wrong-audience credentials.
- Apply CSRF/origin protections where browser cookie sessions are used.
- Never return the operator queue or audit feed to anonymous callers.

### Tenant isolation and data access
- Resolve tenant identity from authenticated server-side claims, never a client-supplied tenant field.
- Scope every database read, update, export and audit query by tenant/product/environment.
- Test cross-tenant read/write denial and IDOR cases.
- Apply least-privilege database bindings and resource access.

### Payment and settlement controls
- Default-deny all payment, checkout, wallet, payout, settlement and cash-equivalent routes unless a separate approved control says otherwise.
- Missing or invalid emergency-lock state must deny, not permit.
- Keep demo credits non-redeemable and non-cashout.
- No live payment provider or financial credential in the starter scaffold.
- A 423 response is not by itself proof of an effective remote control; verify the deployed behavior and its control source.

### Input, output and abuse controls
- Validate content type, JSON schema, size, field lengths, allowed enums, normalization and rate limits.
- Use parameterized queries and safe output encoding.
- Add request IDs, idempotency keys, replay defense, abuse throttling and bounded retries.
- Reject malformed input with stable error contracts and no internal details.
- Restrict CORS to an explicit environment-specific origin allowlist; do not use wildcard CORS with credentials.

### Privacy and audit
- Minimize customer PII; never expose contact fields in general queue responses.
- Define purpose, retention, access, export, deletion and legal-hold behavior.
- Use append-only or tamper-evident audit records with actor, action, target, timestamp, correlation ID and outcome.
- A plain SHA-256 field is an integrity digest, not proof of tamper resistance, actor identity, or non-repudiation.
- Avoid storing raw customer contact as an audit actor identifier; use a stable internal principal ID and appropriate redaction.

### Reliability
- Add D1/R2 timeouts, bounded retries, idempotent writes, concurrency controls and transaction semantics appropriate to the provider.
- Validate database result shapes and handle partial failures explicitly.
- Add health/readiness separation: process liveness does not imply database, object storage, authorization or payment-control readiness.
- Establish backup, restore and migration rehearsal evidence before any data promotion.

## 8. Flutter client contract

- Correct Dart type declarations and compile errors before any acceptance claim.
- Use environment-specific API configuration; no hard-coded placeholder workers.dev URL presented as deployable configuration.
- Do not ship admin credentials or privileged tokens in the client.
- Protect operator routes with authenticated role checks; hiding a route is not authorization.
- Handle HTTP status, malformed JSON, timeouts, retry and duplicate submission states safely.
- Do not label a submission as confirmed until server-side state confirms it.
- Use accessible labels, keyboard and screen-reader support, responsive layouts, contrast, focus order and error announcements.
- Avoid displaying raw PII or full hashes unnecessarily.
- Verify web, iOS and Android builds with pinned Flutter/Dart versions and platform-specific signing handled by protected LINGOforge secrets.
- Firebase remains disconnected until an approved non-production project, identity, rules, indexes and integration contract are verified.

## 9. Data, migrations, storage and dependencies

- Preserve product-owned database boundaries and canonical migration history.
- Require forward migration tests, backward compatibility analysis, dry-run evidence, backup/restore rehearsal and integrity checks.
- No automatic D1 restore from deploy or rollback scripts.
- R2 buckets require explicit account, bucket, environment, object-prefix, encryption, access and lifecycle policy.
- Prevent public bucket access unless an explicit reviewed public-asset allowlist requires it.
- Pin dependency lockfiles and build images; generate SBOM and provenance from actual admitted builds.
- Scan dependencies, secrets, containers and infrastructure configuration.
- Record provider account/resource identity without exposing secret values.

## 10. Fifteen-department ownership and acceptance crosswalk

The existing 15-department registry remains intact. The eight evidence-producing execution departments remain the existing canonical execution units; the remaining departments provide product direction, oversight, independent review, operations, documentation, creative and financial controls. No new department is created.

| ID | Department | Client Spine responsibility | Required acceptance contribution |
|---|---|---|---|
| LF-01 | Executive Governance & Portfolio Office | scope, priority, risk, funding and human authorization | decision, risk acceptance and approval records |
| LF-02 | Product Strategy & Experience Design | product brief, journeys, requirements and accessibility | PRD, UX acceptance and accessibility criteria |
| LF-03 | Core Platform & Developer Experience | shared contracts, repo integration, CLI and compatibility | platform conformance and migration review |
| LF-04 | Web Applications & Experience | Pages, routing, browser security and web UI | browser, route, accessibility and preview evidence |
| LF-05 | Mobile Applications | Flutter, iOS, Android, signing and device behavior | Flutter analysis/tests, device matrix and store-readiness evidence |
| LF-06 | Games & Interactive Experiences | game-specific client integration where applicable | game build and headless/gameplay evidence; otherwise N/A with rationale |
| LF-07 | AI, Agents & Automation | orchestration, safe tool policies and evaluation | agent trace, injection, tool-scope and eval evidence; otherwise N/A with rationale |
| LF-08 | Backend, APIs & Data | Worker/API, D1, R2, migrations, idempotency and data contracts | OpenAPI diff, API tests, migration rehearsal and data-integrity evidence |
| LF-09 | Infrastructure, Cloud & CI/CD | LINGOforge workers, pinned runtimes, storage and execution | worker admission, image digest, execution logs, SBOM and provenance |
| LF-10 | Security, Identity, Privacy & Trust | SAAAE, authentication, authorization, privacy and threat model | independent security assessment and control test evidence |
| LF-11 | Quality Engineering & Independent Acceptance | test strategy, failure injection and independent verification | test results, defects, acceptance decision by non-implementer |
| LF-12 | Release, Reliability & Operations | release packet, observability, incident and rollback | release readiness, postchecks, SLO and recovery evidence |
| LF-13 | Documentation, Enablement & Developer Relations | canonical docs, onboarding, runbooks and training | reviewed docs, operator instructions and version consistency |
| LF-14 | Creative Production & Media Pipeline | approved product assets and client media pipeline | source/output inventory, licensing, asset digests and QA; otherwise N/A |
| LF-15 | Finance, Procurement & Vendor Controls | provider cost, vendor, billing and procurement controls | cost estimate, vendor approval and spend authorization; no paid provisioning implied |

Department assignment is role-based. Individual people or agents must not be fabricated. Each department must have a named accountable lead and deputy in the actual registry before operational admission. Missing identity/availability/scope is a blocker, not an assumed assignment.

## 11. Evidence and data-field contract

Every evidence object must carry, at minimum:

| Field | Type | Rule |
|---|---|---|
| `schema_version` | string | exact supported schema |
| `evidence_id` | string | globally unique immutable ID |
| `work_item_id` | string | canonical work item |
| `candidate_id` | string | immutable candidate identity |
| `department_id` | enum | one of LF-01 through LF-15 |
| `owner_role` | string | canonical role, not invented person |
| `repository_id` / `repository` | string | exact source repository |
| `commit_sha` | 40-hex string | exact source revision |
| `tree_sha` | string | source tree identity where available |
| `environment_id` | string | registered environment identity |
| `execution_id` | string | LINGOforge execution record |
| `worker_id` | string | admitted worker identity |
| `runtime_image_digest` | string | immutable image digest |
| `toolchain` | object | exact versions and lockfile digests |
| `started_at` / `finished_at` | date-time | UTC timestamps |
| `command` | string | exact invoked command or action ID |
| `exit_code` | integer | actual process result |
| `status` | enum | PASS/FAIL/BLOCKED/SKIPPED/UNKNOWN |
| `artifacts[]` | array | object ID, path, media type, bytes, SHA-256 |
| `provenance_ref` | string | independently retrievable provenance |
| `reviewer_identity` | string | authenticated independent reviewer |
| `decision` | enum | ACCEPT/REJECT/DEFER/NOT_REVIEWED |
| `approval_ref` | string | scoped human authorization or null |
| `retention_class` | string | policy-defined retention |
| `limitations[]` | array | explicit missing coverage and assumptions |

A field may be null only when the schema explicitly allows it and a reason is recorded. Missing required data must not be filled with fabricated defaults. All references must resolve to immutable, retained records.

## 12. Failure-injection and acceptance matrix

The complete machine-readable matrix is maintained in `CLIENT-SPINE-v2.1-ACCEPTANCE-MATRIX.json`. Required negative tests include:
- modified artifact after generation;
- malformed digest, wrong byte size, missing artifact and duplicate path;
- absolute path, traversal, symlink and path race;
- mismatched repository, commit, candidate, environment, worker or image;
- absent, invalid, revoked or expired signature/identity;
- absent LINGOforge execution provenance;
- nonzero command exit masked by JSON mode;
- required stage skipped or unknown;
- wrong provider account or environment;
- unauthorized release, expired approval, replayed nonce and artifact-set mismatch;
- Flutter build failure before any deployment request;
- missing serving-version confirmation or failed post-deployment probe;
- absent G05 control, remote lock readback failure and payment-deny probe failure;
- unavailable rollback target, incompatible schema or failed Worker rollback;
- malformed/out-of-window D1 timestamp, wrong database ID, absent backup and missing approval;
- cross-tenant access, unauthenticated operator route, CORS origin mismatch, PII leakage and idempotency replay;
- failed migration, failed restore rehearsal and audit discontinuity.

Every negative test must assert both the expected nonzero/blocked result and the absence of forbidden side effects. Test execution evidence must come from an admitted LINGOforge worker. Authored tests and static inspection are not executed-test evidence.

## 13. Package command contract

Root package metadata must be merged, never replaced. Preserve existing scripts, dependencies, workspaces, metadata, engines, package-manager declarations and lockfiles.

Proposed command responsibilities:
- `verify:pipeline`: non-mutating validation and independent verification only.
- `evidence:generate`: create a new unsigned checksum manifest.
- `evidence:verify`: independent digest/provenance verification.
- `build:spine`: build/test without deployment.
- `release:request`: submit exact candidate to LINGOforge.
- `deploy:spine`: compatibility wrapper that can only invoke the authorized Forge executor.
- `rollback:spine`: authorized, scoped Worker recovery only.
- `recover:d1`: separately authorized D1 recovery.

Do not add a command until its target file exists, its schema is validated, and its behavior has tests. Deployment and recovery commands must be unavailable or return a hard blocked result while canonical policy denies the operation. A package script is an entry point, not authority.

## 14. Required deliverables

1. Source custody and candidate inventory.
2. Canonical manifest/schema compatibility report.
3. Evidence generation and independent verification implementation.
4. Non-mutating pipeline implementation and complete JSON schema.
5. LINGOforge worker admission and pinned runtime contract.
6. Build-only Worker/Flutter target matrix.
7. Release request API/contract and authorization policy.
8. Controlled executor interface with idempotent operation records.
9. Remote emergency lock adapter and independent readback.
10. Scoped Worker rollback adapter and compatibility verifier.
11. Separate D1 recovery workflow, approval schema and rehearsal.
12. Worker authentication, tenant isolation, privacy and payment-control remediation.
13. Flutter compile, authorization, accessibility and platform remediation.
14. SBOM, provenance, artifact retention and audit continuity.
15. Fifteen-department RACI, named-role admission and evidence crosswalk.
16. Failure-injection suite with side-effect assertions.
17. Independent security and QA reviews.
18. Operator runbooks, incident communication, recovery and closeout.
19. Evidence-backed acceptance report for each gate.
20. Explicit blocked/unknown list for all external provider, host, identity and human prerequisites.

## 15. Gate mapping and current disposition

| Gate | Client Spine evidence required | Current disposition |
|---|---|---|
| G01 | canonical manifest/schema, repository identity, dependencies, tenant/route/config validation | BASELINE REVIEW REQUIRED |
| G02 | admitted worker provenance, immutable artifacts, independently verified digests and evidence acceptance | HOLD |
| G03 | isolated LINGOforge execution, pinned runtime, full integration and inspectable records | LOCKED |
| G04 | security/compliance, controlled build, independent acceptance, release packet and verified target | LOCKED |
| G05 | separate human production authorization and independently verified remote payment/settlement control | LOCKED |

No gate status is changed by this specification. A local pass is not gate acceptance. A provider deployment is not release authorization. A configured variable is not proof of remote payment lock.

## 16. Definition of done

The Client Spine may be proposed for acceptance only when:
- all deliverables in Section 14 exist and map to an owner and evidence record;
- all 15 departments have accountable role, deputy, charter, inputs, outputs, service measures, security boundary and acceptance contribution;
- all eight execution departments produce required evidence or an approved not-applicable decision;
- all required schemas validate and every mandatory field resolves;
- source, dependency and artifact identity are pinned;
- LINGOforge worker admission and execution provenance are independently verifiable;
- positive and negative tests execute on the admitted platform and pass;
- no forbidden side effects occur in failure-injection tests;
- security and QA acceptance are independent from implementation;
- recovery is rehearsed separately for Worker and D1 in non-production;
- docs, package commands and actual source behavior match;
- residual risks, limitations and external prerequisites are explicit;
- canonical gate authority records the decision.

Even then, production release remains a separate G05 human authorization decision.

## 17. Immediate disposition and next actions

- Preserve the supplied v2.0 scaffolder and its generated source as unaccepted candidate material.
- Do not run the supplied init script against an existing canonical directory.
- Do not add the supplied package.json as a replacement for Core package metadata.
- Do not execute its deploy, rollback, D1 restore, lock-redeploy, or hosted-runner workflow.
- Reconcile the candidate's custody and source location.
- Implement the evidence pipeline first, then application security and build-only workflow, then controlled release and separate recovery adapters.
- Keep all production, payment, DNS, Worker route, Firebase, signing, billing and database mutation paths blocked unless a separately authorized non-production scope is established.
- Preserve canceled work as canceled.

**Review record:** source-level review and repository metadata inspection only. No Client Spine script was executed; no source repository files, provider resources, production systems, payment settings, Worker versions, D1 databases, secrets, runner registrations or deployment targets were modified by this specification.
