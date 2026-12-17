# G01–G10 Evidence Reconciliation Register

**Status:** DRAFT — evidence inventory and acceptance-gap register; not a gate-clearance certificate  
**Repository:** `thelingolegacy-blip/TheLingoLegacy`  
**Base:** `main` at `7b355e5250904ade1db3405a558f2c26e134289f`  
**Prepared:** 2026-12-16  
**Execution authority:** LINGOforge only. GitHub is source control and evidence index, not the canonical execution host. AppDeploy and GitHub-hosted runners are not substitutes for admitted LINGOforge execution.

## 1. Purpose and non-substitution rules

This register makes missing, incomplete, stale, untrusted, and conflicting evidence explicit. It distinguishes source inspection from runtime execution, runtime execution from trusted execution, and trusted execution from independent acceptance.

- No evidence is fabricated, backfilled, or promoted from a proposed template.
- A source file, merged PR, local test, screenshot, declared SHA-256, workflow definition, or diagnostic endpoint is not proof that a trusted execution occurred.
- A hash proves byte consistency only; it does not authenticate the producer, runner, execution, signature, or reviewer.
- A missing field is `MISSING`; an observed failure is `FAIL`; untrusted/local-only evidence is `UNTRUSTED`; conflicting or stale evidence is `INCOMPLETE`; only independently verified complete evidence may be `ACCEPTED`.
- Downstream gates do not inherit PASS from upstream gates. Any mandatory unmet predicate blocks promotion.
- This document does not modify the canonical Forge manifest, gate policy, Rego policy, production resources, DNS, routes, Workers, databases, payment systems, or release authorization.

## 2. Canonical policy and numbering reconciliation

The current canonical files define G01–G05 as:
- G01 Source and Dependency Integrity
- G02 CI Startup Recovery and Build Provenance
- G03 Cross-Department Integration and QA
- G04 Security and Compliance Audit
- G05 Production Release Authorization

The current `worker.js` also contains a legacy G00–G11 release-gate map. Its historical labels for G04/G05 differ from the current canonical policy, and it labels G06 Deployment, G07 Live Validation, G08 Synchronization, G09 Activation, G10 Post-Activation, and G11 Acceptance. Those legacy labels are evidence of an older sequence, not authority to override the current canonical G01–G05 definitions.

**Decision required:** Governance owner must reconcile the historical G06–G10 definitions against the currently authoritative G01–G05 policy and formally register G06–G10 before any of them can be evaluated as canonical gates. This register does not silently rewrite gate policy.

## 3. Observed source evidence

| Evidence ID | Source | Observation | Trust classification |
|---|---|---|---|
| SRC-001 | `.forge/manifest.yaml` on main | Protected build/recovery mode; G02 active hold; production deployments blocked; eight execution departments listed | Source-verified policy |
| SRC-002 | `.forge/governance/gates.yaml` on main | G01 baseline review required; G02 HOLD; G03–G05 LOCKED; deploy_allowed=false | Source-verified policy |
| SRC-003 | `.forge/governance/evidence-schema.json` on main | Defines required bundle identity, run, artifact, provenance, security and review fields | Source-verified schema |
| SRC-004 | `.forge/governance/policy.rego` on main | Fail-closed G02 policy requires three clean runs, canonical runner, instantiated job/steps, sentinel, logs, artifact, correlation, eight department attestations, security, signed provenance, independent acceptance and human authorization | Source-verified policy |
| SRC-005 | `worker.js` on main | Legacy G00–G11 map records G00/G01 PASS, G02 FAIL/UNVERIFIED, G03–G11 BLOCKED | Source-verified code declaration; not independent gate acceptance |
| SRC-006 | `infra/recovery/lingo-g02-control-agent.js` on main | Read-only diagnostic service; records historical runs with runner_id=0, blank runner name, empty steps and failure conclusions; host daemon NOT_VERIFIED | Source-verified diagnostic record; historical runtime claims require corroboration |
| SRC-007 | PR #796 | External Docker recovery scripts authored; full Docker build, full suite, and commit-status POST were not executed in the PR's recorded validation | PR record; implementation evidence only |
| SRC-008 | PR #861 | Two-site validator and tests authored; no admitted LINGOforge execution claimed; validator deliberately never clears G02 | PR record; source-only proposal |
| SRC-009 | PR #790 | CLI local TypeScript compile and 3 unit tests reported; Actions startup_failure with zero jobs/artifacts; runtime adapter NOT VERIFIED | PR record; local diagnostic only |

## 4. Gate-by-gate evidence ledger

### G01 — Source and Dependency Integrity
**Canonical status:** `BASELINE_REVIEW_REQUIRED`

Required evidence:
- Exact repository, branch/ref, commit SHA and protected-branch state.
- Complete first- and transitive-dependency inventory, package manager/toolchain versions and lockfiles.
- Reproducible dependency resolution and integrity verification.
- License, vulnerability and supply-chain review with dated outputs.
- Branch protection/ruleset and ownership review.
- Independent reviewer identity, decision and timestamp.

Current disposition: `INCOMPLETE`. Canonical policy exists, but this inspection did not establish a complete current dependency inventory, lockfile review, ruleset evidence, or independent G01 acceptance.

Evidence slots:
- `g01/source-identity.json`
- `g01/dependency-inventory.json`
- `g01/lockfile-verification.json`
- `g01/branch-policy-review.json`
- `g01/review.json`

### G02 — CI Startup Recovery and Build Provenance
**Canonical status:** `HOLD`

Required evidence is defined by `.forge/governance/gates.yaml` and `.forge/governance/policy.rego`, including three consecutive clean bootstrap runs; exact source/run/attempt correlation; admitted canonical `lingo-legacy-g02` runner with required labels and numeric runner ID; numeric job ID and instantiated steps; successful Sentinel; retrievable logs; downloadable readable artifact and independently computed SHA-256; all eight department bundles; zero critical/high findings; independently verified signed provenance; independent acceptance; and explicit G02-only human authorization.

Current disposition: `FAIL_UNVERIFIED / HOLD`. Historical diagnostic entries show runner_id=0, no runner name and no instantiated steps. PR #796's full Docker execution and status POST were not established. PR #861 expressly classifies local checks as diagnostic only.

Evidence slots:
- `g02/bootstrap-runs.json`
- `g02/runner-admission.json`
- `g02/job-and-sentinel.json`
- `g02/log-index.json`
- `g02/artifact-manifest.json`
- `g02/provenance-verification.json`
- `g02/department-evidence/` (core, web, mobile, games, ai, backend, cicd, governance)
- `g02/security-review.json`
- `g02/independent-acceptance.json`
- `g02/human-authorization.json`

### G03 — Cross-Department Integration and QA
**Canonical status:** `LOCKED`

Eligibility requires G02 accepted. Required evidence: versioned integration matrix across all eight execution departments, exact common commit/build identity, interface/contract results, end-to-end and regression reports, failure-path results, environment identity, reproducible logs/artifacts, defect disposition, and independent QA acceptance.

Current disposition: `BLOCKED` because G02 is not accepted and no complete integration matrix/independent QA acceptance was established.

Evidence slots:
- `g03/integration-matrix.json`
- `g03/contract-and-e2e-results/`
- `g03/regression-report.json`
- `g03/defect-disposition.json`
- `g03/independent-qa-acceptance.json`

### G04 — Security and Compliance Audit
**Canonical status:** `LOCKED`

Required evidence: approved threat model and data-flow inventory; identity/access and least-privilege review; secrets and configuration review; SAST/DAST/dependency/container/infrastructure scan outputs as applicable; vulnerability triage with zero unresolved critical/high findings; privacy/data-retention review; audit-log integrity; remediation retests; independent security/compliance acceptance.

Current disposition: `BLOCKED`. The canonical policy specifies the required categories, but this inspection did not establish a complete, current, independently accepted audit package.

Evidence slots:
- `g04/threat-model.json`
- `g04/data-flow-and-privacy-review.json`
- `g04/access-review.json`
- `g04/vulnerability-report.json`
- `g04/remediation-retests.json`
- `g04/independent-security-acceptance.json`

### G05 — Production Release Authorization
**Canonical status:** `LOCKED`

Required evidence: accepted G03 and G04; immutable release candidate identity; signed release manifest/SBOM/provenance; environment and change plan; deployment diff; backup and restore evidence; rollback rehearsal with measured recovery; monitoring/alert readiness; incident owner and stop conditions; explicit human authorization scoped to exact release SHA, environment, domains and permitted operations.

Current disposition: `BLOCKED`. No release packet, rollback proof, or qualifying authorization is established. General authorization to continue engineering work is not a substitute for the policy's release-specific approval.

Evidence slots:
- `g05/release-manifest.json`
- `g05/deployment-diff.json`
- `g05/backup-restore-proof.json`
- `g05/rollback-rehearsal.json`
- `g05/monitoring-readiness.json`
- `g05/human-release-authorization.json`

### G06 — Deployment (legacy label; canonical registration pending)
**Historical label source:** `worker.js`

Proposed evidence categories pending governance ratification: exact release artifact and SHA; target account/environment/resource IDs; approved deployment plan; preflight checks; deployment execution receipt from an admitted LINGOforge worker; provider deployment/version ID; configuration diff; health checks; rollback linkage; independent deployment verification.

Current disposition: `UNREGISTERED / BLOCKED`. Do not deploy or claim deployment acceptance based on this historical label.

### G07 — Live Validation (legacy label; canonical registration pending)
Proposed evidence categories pending ratification: externally observed DNS/TLS/HTTP behavior for each approved hostname; route ownership and precedence; synthetic/browser journeys; signup/auth and dashboard checks using test identities; accessibility and security headers; error/latency measurements; timestamped raw observations and independent reviewer decision.

Current disposition: `UNREGISTERED / BLOCKED`. Configuration presence is not live validation.

### G08 — Synchronization (legacy label; canonical registration pending)
Proposed evidence categories pending ratification: source-to-runtime version correlation; schema/migration state; event/queue delivery and idempotency checks; cross-service identity and data consistency; replay/reconciliation results; dead-letter handling; timestamped telemetry and independent acceptance.

Current disposition: `UNREGISTERED / BLOCKED`. A shared naming convention or declared binding is not proof of synchronization.

### G09 — Activation (legacy label; canonical registration pending)
Proposed evidence categories pending ratification: explicit activation scope; feature/worker/agent allowlist; authorization and environment approvals; readiness checks; staged enablement receipt; observed state transition; stop/disable controls; audit event and independent witness.

Current disposition: `UNREGISTERED / BLOCKED`. No activation may be inferred from source code or an enabled configuration flag.

### G10 — Post-Activation (legacy label; canonical registration pending)
Proposed evidence categories pending ratification: defined observation window; service-level indicators and thresholds; error/latency/availability and security telemetry; synthetic journey results; incident/rollback triggers; reconciliation of expected versus observed behavior; post-activation report; independent acceptance.

Current disposition: `UNREGISTERED / BLOCKED`. No post-activation monitoring period or acceptance is established.

## 5. Evidence trust classes

| Class | Meaning | Can satisfy a gate? |
|---|---|---|
| T0 — Assertion | Narrative, status label, checklist or uncorroborated screenshot | No |
| T1 — Source-verified | Exact source file/commit or policy read back from repository | Only source/config requirements |
| T2 — Local diagnostic | Local test output, local hash, local build or reconstructed workspace | No trusted execution gate |
| T3 — Provider-observed | Provider-generated run/job/runner/deployment IDs and retrievable logs/artifacts | Necessary, but not sufficient alone |
| T4 — Cryptographically verified | Signed attestation verified against trusted identity/issuer, subject SHA and builder identity | Necessary where provenance is required |
| T5 — Independently accepted | Independent reviewer verifies source, run, artifact, signature, controls and gate predicates | Required for acceptance |

A SHA-256 digest without a trusted producer is integrity evidence, not authenticity evidence. A GitHub Actions run with runner ID 0, no job steps, or startup failure cannot be treated as a successful LINGOforge execution. GitHub-hosted runner output cannot substitute for the admitted LINGOforge execution authority.

## 6. Required evidence envelope

Every evidence record must carry, where applicable:
- schema version and unique evidence ID;
- gate and requirement IDs;
- repository, exact 40-character commit SHA, branch/ref and source path;
- execution platform/host identity, admission record and trust class;
- workflow/task ID, run ID, attempt, numeric job/worker ID, timestamps and exit/conclusion;
- artifact name, immutable URI, byte size and SHA-256 recomputed after retrieval;
- signature/attestation, issuer, subject, builder identity and independent verification result;
- environment/resource identifiers with secrets redacted;
- reviewer identity distinct from implementer, decision, rationale and timestamp;
- explicit limitations, missing fields, expiry/freshness and supersession links.

Never store secrets, tokens, private keys, passwords, personal data, or raw sensitive production data in evidence bundles.

## 7. Universal fail-closed acceptance predicate

A gate may be accepted only when every mandatory requirement is:
1. present;
2. tied to the exact approved source and scope;
3. fresh and internally consistent;
4. produced by an admitted and trusted execution source where execution is required;
5. independently verifiable (including downloaded artifact re-hash and signature verification where applicable);
6. reviewed by an independent qualified reviewer;
7. explicitly accepted by the authorized owner.

Otherwise the disposition remains `MISSING`, `INCOMPLETE`, `UNTRUSTED`, `FAIL`, or `BLOCKED`; never coerce it to PASS.

## 8. Next controlled work

1. Governance owner ratifies the G01–G10 numbering and resolves the historical/current G04/G05 label conflict.
2. G01 owner supplies the complete source/dependency/lockfile/branch-policy package.
3. LINGOforge infrastructure owner supplies independently inspectable host admission and runner lifecycle evidence.
4. Execute G02 only on the admitted LINGOforge host; collect the canonical run/job/log/artifact/provenance records.
5. Obtain independent acceptance before enabling G03 eligibility.
6. Complete G03, G04 and G05 sequentially; do not bypass or infer acceptance.
7. Only after ratification, evaluate G06–G10 under their approved canonical definitions.

**Current overall disposition:** G01 REVIEW REQUIRED; G02 HOLD; G03–G05 LOCKED; G06–G10 UNREGISTERED/BLOCKED. Production remains BLOCKED.



## 9. PR #886 self-validation evidence (observed 2026-12-17 UTC)

The draft register's own pull-request commit, `74c493e9f47723d3b9cab2fc4940c17e6c285bc6`, was evaluated by the repository's GitHub Actions workflows. This is evidence about the PR validation attempt only; it is not LINGOforge execution evidence and does not satisfy G02.

| Workflow run | Workflow | Conclusion | Jobs observed | Artifacts |
|---|---|---|---:|---:|
| `49967831922` | LINGO Legacy CI Validation | `failure` | 3 | 0 |
| `49967831797` | Crimson Smoke UI — static validation | `failure` | 1 | 0 |
| `49967831789` | LINGO Forge - Bootstrap Baseline (Non-G02) | `failure` | 1 | 0 |

All five returned job records had `runner_id=0`, blank `runner_name`, and an empty `steps` array. All five jobs concluded `failure`. The commit had five check runs, all completed with `failure`; its commit-status collection was pending with zero status entries. Artifact queries for all three workflow runs returned empty arrays. The PR had no submitted reviews and no review threads at the time of inspection.

**Disposition:** `PR_VALIDATION_FAILED / UNTRUSTED_EXECUTION`. This is consistent with the existing runner-startup evidence gap. Do not rerun these GitHub-hosted workflows as a substitute for the admitted LINGOforge execution path. Do not infer that the documentation change caused the failures; the observations establish failure on this commit, not root cause. The workflow logs/annotations must be inspected through a trusted, permitted diagnostic path before assigning a specific cause.

Evidence IDs:
- `PR886-RUN-001`: run `49967831922`, three failed jobs, zero artifacts.
- `PR886-RUN-002`: run `49967831797`, one failed job, zero artifacts.
- `PR886-RUN-003`: run `49967831789`, one failed job, zero artifacts.
- `PR886-CHECKS-001`: five failed check runs for the PR head SHA.
- `PR886-REVIEWS-001`: zero submitted reviews; zero review threads at inspection.

This section records observed provider metadata only. It does not constitute root-cause analysis, an independent review, gate acceptance, or release authorization.



## 10. G01 preliminary source and dependency inventory (main snapshot)

**Inspected ref:** `main` at `7b355e5250904ade1db3405a558f2c26e134289f` (recursive Git tree; 1,560 entries; not truncated).

The source-tree scan identified six `package.json` manifests and two `pubspec.yaml` manifests:
- `package.json`
- `packages/forge-cli/package.json`
- `packages/lingo-cli/package.json`
- `ops/appdeploy-snapshots/hello-the-lingo-legacy/package.json`
- `studio-sites/games/oasis-platform/firebase-functions/package.json`
- `vsm/package.json`
- `pubspec.yaml`
- `studio-sites/games/oasis-platform/flutter/pubspec.yaml`

The same tree scan found no files matching the checked lockfile names: `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `bun.lock`/`bun.lockb`, `pubspec.lock`, `Cargo.lock`, `go.sum`, `poetry.lock`, `Pipfile.lock`, `composer.lock`, or `Gemfile.lock`. This is a bounded filename scan, not proof that no other dependency-resolution mechanism exists. Without authoritative lockfiles or equivalent immutable resolution records, a complete reproducible transitive-dependency inventory has not been established.

Manifest declarations also show differing runtime constraints: root Node engine `>=20`, VSM Node engine `>=22`, Firebase Functions Node engine `20`; root Dart SDK range `>=3.0.0 <4.0.0`, and the Oasis Flutter project range `>=3.4.0 <4.0.0`. These are observed declarations, not a compatibility test. They require an owner-approved toolchain matrix and reproducibility validation.

**Branch governance:** Repository ruleset `27403956` (“Lingo - protect main”) was provider-read and reports `enforcement=active`; its returned rules are deletion protection, non-fast-forward protection, and Copilot code review on push. The returned ruleset does not list required status checks or required human approval counts. The separate branch-protection endpoint returned HTTP 403 (“Resource not accessible by integration”), so classic branch-protection settings could not be independently inspected. Do not infer that unreturned settings are absent.

**G01 disposition remains `INCOMPLETE / REVIEW REQUIRED`.** Source identity and a bounded manifest inventory are now provider-observed, but the lockfile/equivalent resolution evidence, complete transitive inventory, license and vulnerability outputs, toolchain reproducibility, full branch-policy visibility, ownership review, and independent acceptance remain outstanding.

Evidence IDs:
- `G01-TREE-001`: complete recursive tree response for main SHA `7b355e5250904ade1db3405a558f2c26e134289f`; 1,560 entries; not truncated.
- `G01-MANIFEST-001`: six Node package manifests and two Dart pubspec manifests listed above.
- `G01-LOCKFILES-001`: no matches for the enumerated lockfile filenames in that tree snapshot.
- `G01-RULESET-001`: active ruleset `27403956`, exact returned rule set recorded above.
- `G01-BRANCH-PROTECTION-001`: classic branch-protection read unavailable to this integration (HTTP 403); unresolved, not a negative finding.

This inventory is preliminary source evidence only. No dependency install, vulnerability scan, license audit, toolchain build, or independent G01 review is claimed.



## 11. G02 workflow-control and execution-authority findings (main snapshot)

The following workflow source files were inspected at `main`:
- `.github/workflows/runner-self-hosted-g02.yml` (blob `da09575dfdacc1da17ea72bedb7a03fe9704fb96`)
- `.github/workflows/g02-sentinel.yml` (blob `79ac305165d790e04d6a90dc52497cb9085f9729`)
- `.github/workflows/g02-qualified-evidence-probe.yml` (blob `d5e56ecaaead7f9db65c74c9a45d13e6ac680fdd`)
- `.github/workflows/g02-run-wrapper.yml` (blob `42aee826901f322003355e8ba7524f7383608c03`)
- `.github/workflows/hosted-runner-admission-bootstrap.yml` (blob `769508d2b49b89dac31561a431ff7ba5e5b23956`)
- `.github/workflows/forge-bootstrap.yml` (blob `1a10d8bf94f3dfdedb5cec852fa8f6f0e20eb2ef`)
- `.github/workflows/forge-gatekeeper.yml` (blob `8480c9c98e34fa4a8135478ce1a9fb93a6f2b04f`)

Findings:
1. The three inspected self-hosted G02 sentinel/probe workflows contain an explicit job-level `if: false` with comments identifying PROTECTED HOLD. This prevents runner allocation. It is an intentional safety interlock in source; do not remove or bypass it merely to produce a green check.
2. The G02 wrapper workflow's trigger job is also explicitly disabled with `if: false`; it must not dispatch the qualified evidence probe while HOLD remains.
3. The hosted runner admission bootstrap and hosted Forge bootstrap workflows explicitly run on GitHub-hosted Ubuntu runners. The Forge bootstrap labels its report `HOSTED_BOOTSTRAP_BASELINE_ONLY` and `counts_as_g02_evidence: false`. These can provide a hosted toolchain diagnostic if deliberately invoked, but cannot satisfy the canonical LINGOforge host/runner requirement.
4. The Forge gatekeeper runs on a hosted runner and verifies the evidence bundle while asserting the production hold. Its source does not confer release or deployment authority.
5. `infra/recovery/lingo-g02-control-agent.js` explicitly describes itself as a read-only Cloudflare Worker diagnostic, not a persistent Linux host or Actions runner; it has no repair capability and reports host daemon NOT_VERIFIED.

**G02 infrastructure disposition:** `NO_ADMITTED_EXECUTION_HOST_VERIFIED`. The inspected repository contains workflows and diagnostic/control-plane source, but the available evidence does not establish an installed, hardened, persistent LINGOforge Linux execution host, its worker lifecycle, isolation, admission record, credential custody, storage, or trusted artifact/provenance pipeline. No host provisioning, runner registration, worker start, secret creation, or workflow interlock change was performed.

**Required infrastructure evidence before any G02 job is enabled:**
- host inventory and ownership; immutable OS/image identity; patch baseline; hardening and network-boundary report;
- storage/database availability and access controls before worker admission;
- LINGOforge control-plane/worker version and signed configuration;
- isolated worker lifecycle tests (provision, admit, execute, terminate, quarantine) with audit logs;
- runner registration identity and exact labels, numeric provider runner ID, online/idle state, and no unauthorized repositories;
- short-lived scoped credentials with documented issuer, rotation, revocation and secret-redaction proof;
- pinned build image/toolchain and reproducible bootstrap;
- durable immutable artifact store, independently verified digest/signature and retention/access logs;
- three consecutive clean runs on the admitted LINGOforge host, each with exact source/run/job/runner correlation, instantiated steps, successful sentinel, retrievable logs and artifacts;
- independent platform/security acceptance before removing any G02 execution interlock, followed by explicit G02-only human authorization.

## 12. Diagnostic retrieval limitation for PR #886's failed checks

The five failed job records for runs `49967831922`, `49967831797`, and `49967831789` were re-queried. The Jobs API continued to return empty step arrays. The step-summary endpoint also returned empty arrays for all five jobs. The job-log download endpoint returned HTTP 404 with provider storage response `BlobNotFound`; no log bytes were available to inspect. Artifact listing remained empty for all three runs.

**Root cause:** `UNDETERMINED`. The evidence confirms failed jobs with no runner identity, no instantiated steps, no downloadable logs and no artifacts. It does not prove whether the cause is runner-service startup, provider-side allocation, workflow policy, repository configuration, or another platform fault. Do not attribute the failure to the register's documentation change without diagnostic evidence.

Evidence IDs:
- `G02-WORKFLOW-INTERLOCK-001`: three canonical self-hosted G02 workflows explicitly disabled by `if: false`.
- `G02-HOSTED-BASELINE-001`: hosted baseline workflows explicitly exclude G02 clearance.
- `G02-CONTROL-PLANE-001`: read-only Worker diagnostic is not a host or runner.
- `PR886-LOGS-001`: job logs unavailable (HTTP 404 BlobNotFound); step summaries empty.
- `PR886-ROOT-CAUSE-001`: root cause undetermined; no remediation inferred.

This finding records why the G02 interlock remains closed and what infrastructure must exist before safe activation. It is not an authorization to activate the runner or remove the hold.



## 13. Proposed G01–G10 requirement traceability and exit contracts

This section converts the inventory into testable requirement IDs. G01–G05 remain governed by the current canonical Forge policy. G06–G10 contracts below are proposals only until the governance owner approves and versions them in the canonical manifest, gate policy, evidence schema and policy tests.

### G01 — Source and Dependency Integrity
- **G01-01 Source identity:** exact repository, protected ref, commit SHA, tree SHA, and source ownership recorded.
- **G01-02 Dependency closure:** enumerate all manifests and every direct/transitive dependency for each buildable component; identify generated/vendor/archived projects and their inclusion/exclusion rationale.
- **G01-03 Reproducibility:** immutable lockfiles or equivalent content-addressed dependency resolutions for each active package manager; verify lockfiles against manifests; clean reproducible install.
- **G01-04 Toolchain matrix:** pin and verify Node, npm, Dart, Flutter, Python, Java, Docker/buildkit and any platform-specific SDKs actually used.
- **G01-05 Supply chain:** license inventory, vulnerability/SCA report, SBOM and provenance for dependencies; disposition all policy-relevant findings.
- **G01-06 Repository governance:** branch/ruleset/required checks/approval and ownership evidence from an authorized source; inaccessible settings stay UNKNOWN.
- **G01-07 Independent acceptance:** reviewer distinct from implementer verifies all prior records and signs decision.
- **Exit:** all seven requirements accepted for the exact source SHA; no unresolved high/critical supply-chain issue; no unreviewed dependency drift.

### G02 — Trusted LINGOforge Execution and Provenance
- **G02-01 Host admission:** hardened, persistent LINGOforge execution host identity, owner, image digest, patch baseline and security approval.
- **G02-02 Worker admission:** isolated worker lifecycle and canonical runner labels/name; provider runner ID positive and observed, not asserted.
- **G02-03 Storage and evidence:** durable artifact store, retention/access controls, immutable artifact identifiers, independent hash recomputation.
- **G02-04 Toolchain and build:** pinned image/toolchain, exact source SHA, clean bootstrap and reproducible output.
- **G02-05 Three clean runs:** three distinct consecutive successful first-attempt bootstrap runs on admitted host; no retries or substitutions.
- **G02-06 Execution trace:** numeric run/job/worker IDs, instantiated steps, successful sentinel, timestamps, exit codes and retrievable raw logs.
- **G02-07 Department evidence:** all eight required department bundles pass schema and correlate to the same approved source SHA.
- **G02-08 Provenance:** signed attestation ties builder, source, invocation and artifacts; independent signature/issuer verification.
- **G02-09 Security:** independently verified zero unresolved critical/high findings for the scoped host/build.
- **G02-10 Acceptance and authorization:** independent reviewer acceptance plus separate human approval scoped only to G02 clearance.
- **Exit:** every G02 policy predicate passes; the G02 certificate is independently reproducible. G02 PASS grants eligibility for G03 only, never production deployment.

### G03 — Cross-Department Integration and QA
- **G03-01 Integration scope:** all eight execution departments and every required interface/service are listed with owner and version.
- **G03-02 Contract compatibility:** API/event/schema/identity contracts pass compatibility checks against one release candidate SHA.
- **G03-03 End-to-end journeys:** positive, negative, timeout, retry, authorization-denial and recovery cases pass in isolated non-production environments.
- **G03-04 Data integrity:** migrations, idempotency, ordering, reconciliation, backup/restore and rollback interactions are tested where applicable.
- **G03-05 Regression:** automated regression and cross-platform test reports are complete, reproducible and correlated.
- **G03-06 Defect disposition:** no open release-blocking defects; all accepted exceptions carry owner, expiry and compensating control.
- **G03-07 Independent QA:** independent QA accepts matrix, evidence, and residual-risk statement.
- **Exit:** G02 accepted; all mandatory integration, contract, E2E and regression tests pass on the exact candidate; independent QA acceptance recorded.

### G04 — Security and Compliance
- **G04-01 Threat model:** current architecture, trust boundaries, abuse cases and mitigations approved.
- **G04-02 Data governance:** data classification, flow maps, retention/deletion, privacy and child-safety obligations assessed for each applicable surface.
- **G04-03 Identity/access:** least-privilege service/user/worker permissions, MFA/admin access and credential lifecycle reviewed.
- **G04-04 Security testing:** SAST, dependency, secret, container, infrastructure, DAST and penetration testing performed where applicable, with scope and tool versions.
- **G04-05 Findings:** every finding severity-ranked, assigned, remediated or formally excepted; zero unresolved critical/high findings.
- **G04-06 Auditability:** security logs, alerting, incident response, access review and tamper-resistance validated.
- **G04-07 Independent acceptance:** qualified independent security/compliance reviewer accepts evidence and residual risk.
- **Exit:** complete current security/compliance package accepted for exact candidate/environment; no unresolved critical/high findings.

### G05 — Production Release Authorization
- **G05-01 Prerequisites:** G03 and G04 accepted; source and artifact identities frozen.
- **G05-02 Release manifest:** signed manifest, SBOM, provenance, environment, domains, routes, workers, database/schema and feature scope enumerated.
- **G05-03 Change plan:** preflight, ordered steps, dependencies, owners, expected state and explicit stop conditions.
- **G05-04 Data safety:** backup freshness, restore test, migration reversibility and data-loss boundaries demonstrated.
- **G05-05 Rollback:** rehearsed rollback with measured recovery time and verified restoration of prior known-good state.
- **G05-06 Operations readiness:** monitoring, synthetic checks, alert routing, incident commander, support ownership and escalation confirmed.
- **G05-07 Authorization:** named human approver explicitly authorizes exact SHA, environment, domains/resources, time window and permitted actions.
- **Exit:** all release packet elements accepted and authorization is current, unambiguous and scoped. No authorization can be inferred from general instructions to continue work.

### G06 — Deployment (proposed; ratification required)
- **G06-01 Eligibility:** canonical G05 authorization and exact immutable release manifest verified.
- **G06-02 Preflight:** target account, environment, resources, domains, secrets references, quotas and current versions match the approved plan.
- **G06-03 Execution:** deployment performed by an admitted LINGOforge worker; provider receipt, actor, run, job, timestamps and target versions captured.
- **G06-04 Integrity:** deployed bytes/configuration correlate to approved artifact and signed provenance; diff is within approved scope.
- **G06-05 Rollback readiness:** prior version and tested rollback remain available throughout change.
- **G06-06 Independent verification:** independent observer verifies provider state and deployment receipt.
- **Proposed exit:** deployment completed exactly within authorized scope, no drift or unapproved mutation, independent acceptance recorded.

### G07 — Live Validation (proposed; ratification required)
- **G07-01 Public surface inventory:** every authorized hostname, DNS record, TLS certificate, route and service is enumerated.
- **G07-02 Network observations:** independent external DNS/TLS/HTTP observations captured with vantage point and timestamp.
- **G07-03 User journeys:** signup, authentication, authorization, dashboard, core product journeys and logout tested using non-production/test identities and safe data.
- **G07-04 Security/accessibility:** security headers, redirect boundaries, access control, accessibility and privacy notices validated.
- **G07-05 Reliability:** latency, availability, error rate, synthetic checks and thresholds measured over a governance-defined window.
- **G07-06 Review:** deviations and defects dispositioned; independent live-validation acceptance.
- **Proposed exit:** all approved public surfaces meet explicit thresholds for the defined observation window; no unapproved surface is reachable.

### G08 — Synchronization (proposed; ratification required)
- **G08-01 Version coherence:** source SHA, deployed version, config version and schema/migration version correlate across services.
- **G08-02 Identity consistency:** LINGO ID and authorization state propagate correctly across approved surfaces.
- **G08-03 Data consistency:** event delivery, ordering, idempotency, retries, reconciliation and duplicate handling pass.
- **G08-04 Failure recovery:** queue lag, dead letters, replay, partial outage and recovery are tested with audit trails.
- **G08-05 Observability:** correlation IDs, traces, metrics and logs prove cross-service transactions end-to-end.
- **G08-06 Review:** independent acceptance of reconciliation results and residual drift.
- **Proposed exit:** no unexplained divergence; all mandatory synchronization checks pass and are independently accepted.

### G09 — Activation (proposed; ratification required)
- **G09-01 Scope allowlist:** exact workers, agents, features, domains and cohorts to activate are listed; everything else remains disabled.
- **G09-02 Authorization:** G05 release approval and any separate activation-specific human approval are valid for exact scope/time.
- **G09-03 Readiness:** live validation, synchronization, security, monitoring, kill-switch and rollback controls pass.
- **G09-04 Staged transition:** canary/cohort expansion uses explicit thresholds and a recorded state transition at each stage.
- **G09-05 Audit:** actor, authorization, change, observed state and stop/disable control are recorded.
- **G09-06 Independent witness:** independent operator confirms actual state and scope.
- **Proposed exit:** only the approved allowlist is active, with verified stop controls and independent witness.

### G10 — Post-Activation (proposed; ratification required)
- **G10-01 Observation window:** governance-approved duration, sampling and service thresholds are declared before activation.
- **G10-02 Telemetry:** availability, latency, errors, security events, saturation, queue depth, data integrity and user-journey indicators collected.
- **G10-03 Sentinel correlation:** synthetic journeys and real operational telemetry correlate to deployed version and trace IDs.
- **G10-04 Incident response:** alert drills, incident ownership, escalation, rollback triggers and kill-switch are verified.
- **G10-05 Reconciliation:** expected versus observed behavior, resource inventory and cross-service data are reconciled.
- **G10-06 Report:** complete observation report includes gaps, incidents, remediation, residual risk and evidence retention references.
- **G10-07 Independent acceptance:** independent reviewer signs post-activation disposition.
- **Proposed exit:** full observation window completed with all thresholds met, no unresolved release-blocking incident, and independent acceptance.

**Governance ratification requirement for G06–G10:** before use, approve gate names, ordering, eligibility, evidence schemas, owners, time windows, stop conditions, exceptions, and policy-as-code tests; commit the approved definitions atomically to the canonical Forge manifest/gate policy/schema/Rego and obtain independent governance review. Until then G06–G10 remain unregistered and cannot be passed.



## 14. Connected Cloudflare account read-only infrastructure inspection

**Inspection mode:** authenticated Cloudflare connector; read-only GET requests and SELECT/metadata queries only. No Worker, DNS, D1, R2, secret, billing, route, deployment, or account settings were changed.

### 14.1 Account and resource inventory
- Authenticated Cloudflare account display name: `THE LINGO LEGACY`.
- The account exposes 15 Worker scripts in the returned list, including `lingo-execution-staging`, `lingo-sentinel-staging`, `lingo-studio-control-center-staging`, and `lingo-resilience-gateway`.
- The `thelingolegacy.com` zone is returned as active.
- Seven D1 databases are returned by the account inventory.
- R2 bucket listing returned HTTP 403, Cloudflare error 10042: `Please enable R2 through the Cloudflare Dashboard.` R2 is therefore not available for the proposed evidence pipeline in the inspected account state. No activation or billing change was attempted.
- The D1 account-list metadata reported `num_tables: 0` for databases that returned actual tables through read-only SQL. Treat the list metadata's table count as inconsistent; direct `sqlite_master` query is the stronger observed table inventory.

### 14.2 Actual `lingo-execution-staging` Worker
Cloudflare's deployed Worker architecture/settings/version/deployment APIs and source-content endpoint were inspected.
- Worker exists and is deployed on the `workers.dev` hostname; current deployment has 100% traffic assigned to version 3.
- Its only resource binding is D1 `SAAAE_DB`, pointing to `asklingo-v2-staging-isolated-20261130`.
- Settings: standard usage model; logs and invocation logs enabled/persisted; traces disabled; `redact_query_string: false`; no secret bindings returned.
- Source declares `repair_actions_enabled: false`, `production_release: "disabled"`, and only one allowlisted action: `staging.preview_probe`.
- The task execution path performs a bounded HTTP GET to a configured staging preview URL with a 10-second timeout. It does not start a Linux process, Docker container, shell command, build, compiler, test suite, or runner.
- Source inspection found no `runner_admissions`, `runner_id`, Docker, `child_process`, `spawn`, `exec`, artifact pipeline, provenance record or attestation implementation.
- `/release` and `/v1/production...` are hard-coded to return HTTP 423 `PRODUCTION_PROTECTED_HOLD`.
- The Worker is therefore an approval-gated staging HTTP-probe control API, **not** a canonical LINGOforge build host or runner.

### 14.3 Bound D1 schema and state
Read-only SQL against the D1 database bound to `lingo-execution-staging` found these tables:
`principals`, `grants`, `approvals`, `execution_tasks`, `audit_events`, `idempotency_keys`, `rate_limit_buckets`, plus Cloudflare's `_cf_KV` table.

Observed row counts at inspection:
- `principals`: 1
- `grants`: 4
- `approvals`: 0
- `execution_tasks`: 0
- `audit_events`: 1
- `idempotency_keys`: 0

The schema does **not** contain the proposed `runner_admissions`, `submissions`, or `governance_audit_log` tables. The existing task/approval model is scoped to staging preview probes and does not represent admitted Linux runners, build jobs, immutable artifacts or signed provenance.

### 14.4 Sentinel Worker
- `lingo-sentinel-staging` exists and has a five-minute scheduled trigger.
- It is tagged read-only/no-repair/no-production-access and probes the configured staging preview URL.
- Logs are enabled; traces are disabled. This is a monitoring probe, not a build/repair executor.

### 14.5 Cloudflare-side G02 disposition
The authenticated Cloudflare inspection materially improves infrastructure visibility but does not close G02. It confirms a staging Worker and D1 approval/task store exist, while the essential Linux/container runner, worker admission ledger, durable artifact storage and signed provenance chain are absent from the inspected execution Worker and its bound database. R2 is currently disabled at the account API boundary.

**Next safe implementation sequence:**
1. Preserve the current staging Worker and its production 423 guard.
2. Approve the canonical LINGOforge execution-host architecture and ownership; do not treat an edge Worker as a substitute for a Linux/container build worker.
3. Resolve the R2 decision and approved storage design under the free-tier-first/cost policy; no paid feature activation is implied by access authorization.
4. Implement the canonical backend package and versioned schemas only after source custody, resource identities and staging boundaries are approved.
5. Implement admission, isolation, worker lifecycle, immutable artifact storage and signed provenance with negative/failure-injection tests.
6. Run the host admission and G02 acceptance suite on the actual LINGOforge host; only then request independent review and separate G02 human authorization.

Evidence IDs:
- `CF-ACCOUNT-READ-001`: authenticated account inventory and active zone.
- `CF-R2-BLOCK-001`: R2 list blocked by error 10042; no enablement attempted.
- `CF-EXEC-WORKER-001`: deployed Worker settings, version, deployment and binding inventory.
- `CF-EXEC-SOURCE-001`: source allowlist is staging preview probe only; no build/runner/provenance implementation found.
- `CF-EXEC-D1-001`: bound D1 schema and read-only row counts; no runner admission/submission/governance audit tables.
- `CF-SENTINEL-001`: scheduled read-only preview sentinel.

These are account-side configuration and schema observations, not execution-host admission evidence. No production or customer data rows were read.



## 15. Review of the newly merged Sentinel evidence package (main after PR #884)

The current `main` tree now includes the Sentinel evidence package introduced by PR #884. The following source files were inspected:
- `ops/sentinel/validate_evidence.py` (blob `ff9f787f0d702b9e19eec52a224c11c774fcc472`)
- `ops/sentinel/test_validate_evidence.py` (blob `710bf90a62bd7d066eab1c4f95b6cf8e0cfee308`)
- `ops/sentinel/lingoforge-job.yaml` (blob `c54c581826c454c5a3f486ef3394700b77cefac8`)
- `docs/sentinel/evidence-standard-v1.0.md` (blob `df9632c1f5d142035aeafd322f145142a4ee8f78`)
- `docs/sentinel/implementation-plan.md` (blob `b5864f4af9d4ee302a3ff8e6c68092d05d3e7e7f`)
- `docs/sentinel/acceptance-test-matrix.yaml` (blob `9b68065ab687cb656728da8aee757fa55e71d8c7`)

### 15.1 What is now present
- A nine-file evidence-package contract, with eight files hashed by `sha256-manifest.txt` and the checksum/package signature bound through independent review.
- A Python validator that checks required files, identity consistency, time validity, SHA-256 digests, test/assertion linkage, reviewer separation, and (when adapters are supplied) authoritative registry and cryptographic verification.
- A unit-test suite with synthetic fixtures, a fake registry and a fake verifier.
- A declarative TEST-mode ForgeJob specification requiring a registered isolated worker, pinned image, read-only source, no production credentials and no production network mutation.
- Normative evidence policy, test matrix and an implementation plan that explicitly says runtime execution and acceptance are pending.

These are meaningful source and policy artifacts. They are not proof that a LINGOforge job has been registered, scheduled, executed, or accepted.

### 15.2 Validator hardening findings — review required before acceptance
The source review identified the following issues to resolve with tests before the validator is accepted as a security boundary:
1. **Path/symlink boundary:** the validator resolves the package root but does not reject symlinked required artifacts or prove each resolved artifact remains inside the package root before reading it. Add symlink and root-escape tests.
2. **Exact package membership:** it checks that required files exist and that the checksum manifest covers the eight named files, but does not reject undeclared extra files despite the evidence standard's exact-package rule. Define and enforce allowed extras.
3. **Required manifest fields:** the validator's required-field tuple omits `target_resource` and `superseded`, although the evidence standard/schema treats target and supersession state as identity/validity fields.
4. **Identifier type/format:** it accepts arbitrary non-empty string runner/job IDs. The G02 acceptance contract requires authoritative numeric provider runner and job IDs; validate their exact types and correlate them with the registry.
5. **Malformed assertion structures:** assertion entries are accessed with `.get()` without first checking that each entry is an object; malformed values can raise an exception instead of returning a controlled REJECTED result. Validate array/item/test-ID types and uniqueness.
6. **Runtime command availability:** `lingoforge-job.yaml` calls `forge evidence seal`; no matching implementation was found in the inspected repository search. The command may exist in a separate LINGOforge runtime, but its availability and contract are UNVERIFIED.
7. **Trust adapter absence:** the validator correctly returns UNKNOWN without authoritative registry and cryptographic verifier adapters. The unit tests' `FakeRegistry` and `FakeVerifier` are test doubles; their positive result cannot establish authentic signatures, a real registry, or trusted execution.
8. **Execution record absence:** the implementation plan explicitly says no live runtime inventory or LINGOforge execution receipt is present. No Sentinel job run, registered worker identity, raw execution log, artifact package, signed attestation, or independent review was observed in this inspection.

### 15.3 Reconciliation of Cloudflare D1 table-count metadata
PR #884's `docs/sentinel/cloudflare-data-foundation-observed-2026-12-16.yaml` records Cloudflare D1 list metadata as zero tables for every database. Direct read-only `sqlite_master` queries performed for this register found actual application tables in the inspected D1 databases, including eight named tables in the D1 bound to `lingo-execution-staging` (seven application tables plus Cloudflare's `_cf_KV`). Therefore the PR #884 field `observed_table_count: 0` represents the provider-list metadata field, not an independently queried schema table count. It must not be used as evidence that those databases are empty or safe to reset. No production rows were read.

### 15.4 Disposition
- Sentinel evidence contract and local validator: SOURCE PRESENT / RUNTIME UNVERIFIED.
- Unit tests: AUTHORED / EXECUTION NOT OBSERVED.
- ForgeJob: DECLARATIVE SPEC PRESENT / REGISTRATION AND EXECUTION UNVERIFIED.
- Trust adapters: NOT PRESENT IN THE INSPECTED REPOSITORY / REQUIRED.
- Validator security hardening: REVIEW REQUIRED.
- G02: HOLD / FAIL_UNVERIFIED.
- G03–G05: LOCKED.
- Production: PROTECTED HOLD.

Evidence IDs:
- `SEN-SOURCE-001`: merged validator, tests, job spec and evidence standard inspected.
- `SEN-VALIDATOR-REVIEW-001`: path/symlink, exact-package, required-field, identifier-format and malformed-structure findings.
- `SEN-TRUST-ADAPTER-001`: fake test adapters do not establish trusted registry/signature verification.
- `SEN-RUNTIME-001`: no admitted LINGOforge execution receipt observed.
- `D1-METADATA-RECON-001`: direct SQL schema observations supersede zero-table list metadata for inspected databases.

No source code, schema, D1 data, Worker, route, secret, billing setting or production resource was changed as part of this review.



## 16. G01 and D1 migration inventory refreshed against current main

**Source ref:** current `main` at `c7d65be3a4541d1a0f8e67c42ae0d5762413af60`; recursive Git tree returned 1,569 entries and was not truncated.

### 16.1 Dependency manifests
Eight active/discoverable manifests were found:
- `package.json`
- `packages/forge-cli/package.json`
- `packages/lingo-cli/package.json`
- `ops/appdeploy-snapshots/hello-the-lingo-legacy/package.json`
- `studio-sites/games/oasis-platform/firebase-functions/package.json`
- `vsm/package.json`
- `pubspec.yaml`
- `studio-sites/games/oasis-platform/flutter/pubspec.yaml`

The Node manifests do not declare a `packageManager` field. Declared Node engine ranges include `>=20`, `>=22`, and exact `20`; Dart SDK ranges include `>=3.0.0 <4.0.0` and `>=3.4.0 <4.0.0`. These are declared constraints only; no toolchain compatibility or build result is claimed.

### 16.2 Lockfile and migration scan
A recursive filename scan of the current tree found no files named:
`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `bun.lock`, `bun.lockb`, `pubspec.lock`, `Cargo.lock`, `go.sum`, `poetry.lock`, `Pipfile.lock`, `composer.lock`, or `Gemfile.lock`.

The only SQL files in the current repository tree are:
- `docs/lingobundle/evidence-schema.sql` (documentation/evidence schema, not a D1 migration);
- `migrations/0001_saaae_staging.sql` (one SAAAE staging baseline migration).

No other SQL migration files were present in the complete, non-truncated current tree. This is materially short of the six D1 migrations required by the standing infrastructure baseline. The existing `wrangler.saaae-staging.toml` points to `migrations/` and the observed `asklingo-v2-staging-isolated-20261130` D1 has the corresponding principals/grants/approvals/audit/idempotency/rate-limit schema plus an execution_tasks table added in the deployed database. No migration was run or changed.

### 16.3 G01/G04 disposition
- Source manifest inventory: refreshed.
- Reproducible dependency closure: BLOCKED / lockfiles absent from enumerated tree.
- Package-manager/toolchain pinning: REVIEW REQUIRED / packageManager fields absent and declared engine ranges differ.
- D1 migration inventory: BLOCKED / one migration file observed versus six required by the standing baseline.
- Schema-to-migration reconciliation, migration checksums, staging dry-run, backup/restore and independent acceptance: NOT PERFORMED.
- No dependency installation, package build, vulnerability scan, license audit, SBOM generation, migration, D1 write, or restore operation was performed.

Evidence IDs:
- `G01-TREE-002`: current main recursive tree inventory, 1,569 entries, non-truncated.
- `G01-MANIFESTS-002`: eight manifest paths and declared engine metadata.
- `G01-LOCKFILES-002`: no recognized lockfile names found in the current tree.
- `G04-MIGRATIONS-002`: one D1 migration file found; six-migration baseline not satisfied.

G01 remains BASELINE_REVIEW_REQUIRED / INCOMPLETE. G04 remains LOCKED.



## 17. Cloudflare Containers inventory permission boundary

A read-only `GET /accounts/{account_id}/containers/applications` request was attempted to determine whether a Cloudflare Containers application could provide an existing Linux execution substrate. Cloudflare returned HTTP 401 with error code 1000 and message `Unauthorized: Account is not authorized`.

Disposition:
- Cloudflare Containers application and instance inventory: UNKNOWN / NOT ACCESSIBLE through the current connector authorization.
- This response does not prove that no Container applications exist; it means the current connection cannot inspect them.
- No Container application, instance, image, SSH key, resource allocation, billing or deployment was created or changed.
- Any subsequent inspection requires the account owner to grant the current Cloudflare connection read access to Containers applications/instances or provide an authorized read-only inventory.

Evidence ID: `CF-CONTAINERS-AUTH-001`.

This permission boundary is distinct from the successful read-only access to account metadata, Workers, D1 and zone inventory. The current evidence therefore establishes that the deployed `lingo-execution-staging` Worker is not itself a Linux build host, but it does not establish whether a separate Cloudflare Container exists elsewhere in the account.



## 18. Mainline Sentinel ForgeJob correction after PR #887

Current `main` advanced with merged PR #887, `Sentinel v1.0 — correct ForgeJob artifact and validator contract`. The change modifies `ops/sentinel/lingoforge-job.yaml` to:
- accept one evidence-package directory containing the nine literal Sentinel v1.0 artifacts;
- invoke `ops/sentinel/validate_evidence.py evidence/package --environment test`;
- run the Python unit-test suite;
- declare the nine package artifacts as outputs;
- remove the previous `forge evidence seal` step whose implementation was not found in the repository.

This resolves the earlier review finding about the unverified `forge evidence seal` command in the ForgeJob specification. It does not add a trusted registry adapter, cryptographic verifier, admitted worker registration, Linux execution host, actual job receipt, or runtime acceptance.

The previously identified validator hardening findings (symlink/root containment, exact package membership, required target/supersession fields, provider identifier type/correlation, and malformed assertion handling) remain REVIEW REQUIRED unless separately changed and tested. The ForgeJob remains a declarative specification; its registration and execution are still UNVERIFIED.

Evidence ID: `SEN-FORGEJOB-CORRECTION-001`.

No Sentinel job was dispatched. No production or staging runtime configuration was changed.



## 19. CI/CD automation with Docker and Kubernetes — requested scope addition

**Requested capability:** automate continuous integration and continuous delivery through LINGOforge, using Docker for reproducible isolated execution and Kubernetes for governed worker orchestration where justified.

### 19.1 Authority and platform boundaries
- LINGOforge remains the sole canonical CI/CD control plane, job scheduler, execution authority, evidence collector, policy enforcement point and release orchestrator.
- GitHub remains source control and an event/evidence integration only. A GitHub Actions event may notify LINGOforge, but a GitHub-hosted runner must not become the canonical execution worker or produce G02 execution proof.
- Docker provides pinned, reproducible build/test images and per-job isolation. Images must be pinned by immutable digest, not mutable tags alone.
- Kubernetes is an optional LINGOforge-managed orchestration substrate for worker pools, scheduling, autoscaling, network policy, workload identity and lifecycle control. It must not be treated as a separate release authority or introduced merely for appearance. Start with a hardened Docker worker host if that meets the isolation, capacity and availability requirements; introduce Kubernetes only after a documented scale, availability or multi-tenant isolation need and a cost/security review.
- Cloudflare Workers remain edge/API services; they are not Docker hosts or Linux build runners.
- AppDeploy and GitHub-hosted runners remain excluded as execution foundations.

### 19.2 Required automated pipeline
1. **Source intake:** verify repository, protected ref, commit SHA, author/signature policy, change scope, dependency manifests and lockfile presence.
2. **Policy and static checks:** formatting, lint, type checks, secret scanning, dependency/license policy, SAST, IaC/container configuration checks and policy-as-code.
3. **Build:** build in a clean ephemeral Docker worker using a pinned base image and pinned toolchain; prohibit privileged containers and host Docker socket mounts.
4. **Test:** unit, integration, contract, migration dry-run, security and acceptance tests; retain machine-readable test results and assertion IDs.
5. **Supply-chain evidence:** generate SBOM, dependency provenance, image digest, build metadata and signed attestations; verify signatures and issuer identity independently.
6. **Artifact publication:** publish immutable artifacts to an approved durable registry/store with retention, access controls, digest verification and audit trail. Do not treat R2 as available until account enablement and cost approval are complete.
7. **Promotion:** promote the exact tested digest between isolated TEST, STAGING and PRODUCTION environments; never rebuild different bits for a higher environment.
8. **Release authorization:** require independent acceptance and environment-specific human authorization before production promotion. CI/CD must fail closed on missing, stale, invalid or mismatched evidence.
9. **Post-release validation:** execute health, smoke, security, rollback-readiness and reconciliation checks; retain release and post-release evidence.

### 19.3 Docker worker security requirements
- Ephemeral, single-job workers; destroy/quarantine after each execution.
- Non-root workload identity, read-only source checkout where feasible, read-only root filesystem, dropped Linux capabilities, seccomp/AppArmor profile, resource limits and bounded execution time.
- No privileged mode, host PID/network namespace, Docker socket, unrestricted host mounts or production credentials in build/test jobs.
- Egress allowlist, DNS policy, secret redaction, short-lived scoped credentials, explicit secret broker, rotation/revocation and audit logging.
- Pinned OCI image digest, verified signature, provenance, vulnerability scan and policy gate before worker admission.
- Cache isolation by trust domain; untrusted pull requests must not read trusted caches or secrets.
- Worker admission and termination must be recorded with immutable worker ID, image digest, source SHA, job/execution ID and timestamps.

### 19.4 Kubernetes requirements when adopted
- Dedicated LINGOforge worker namespace and separately governed control-plane identity.
- Namespace/resource quotas, Pod Security Admission restricted profile, default-deny network policies, service-account token minimization and workload identity federation.
- No privileged pods, hostPath mounts, host networking/PID, host Docker socket or cluster-admin credentials in build jobs.
- Admission policy must verify image digest/signature, provenance, approved registry, resource limits, security context and permitted environment before scheduling.
- Isolate untrusted PR workloads from trusted release workloads with separate node pools or clusters when risk assessment requires it.
- Autoscaling, node lifecycle, disruption budgets, upgrade/patch policy, backup/restore, audit log retention, secrets rotation and disaster-recovery tests.
- Kubernetes control-plane availability or cluster health alone never constitutes runner admission or a successful build.

### 19.5 Required automation and evidence artifacts
Each execution must bind, at minimum:
- `execution_id`, `job_id`, `runner_id`, `worker_id`, `image_digest`, `commit_sha`, `environment`, `pipeline_definition_digest`;
- source checkout record, policy decisions, step-level exit codes and timestamps;
- `raw_execution.log`, `test-results.json`, `acceptance-assertions.json`, `sbom.spdx.json` or CycloneDX equivalent, `provenance.json`, signed image/build attestations;
- immutable artifact URI, artifact SHA-256 manifest, signature verification result and retention metadata;
- independent review record, approval identity/scope/time and post-release validation evidence when applicable.

The evidence collector must independently verify provider-issued runner/job identity, image digest, source SHA, environment and artifact digests. A self-authored JSON record or a successful local Docker command is not sufficient proof of trusted execution.

### 19.6 Implementation waves and acceptance
- **Wave A — pipeline contract:** ratify pipeline state machine, environment promotion rules, artifact schema, identity and evidence interfaces.
- **Wave B — Docker foundation:** provision one approved non-production Linux host, install pinned runtime, harden host, validate ephemeral non-root containers and lifecycle cleanup.
- **Wave C — LINGOforge adapters:** implement source-event intake, job scheduling, runner admission, policy checks, log/artifact collection and signed provenance adapters.
- **Wave D — Kubernetes decision and pilot:** complete threat model and total-cost assessment; if justified, deploy an isolated non-production cluster and prove admission/network/identity/lifecycle controls. Otherwise record Docker-only architecture decision.
- **Wave E — verification:** run clean reproducibility, concurrency, cancellation, timeout, worker compromise/quarantine, cache isolation, secret non-disclosure, artifact tamper, signature mismatch, rollback and disaster-recovery tests.
- **Wave F — gate integration:** bind pipeline results to G01–G04 evidence; production promotion remains G05-gated and separately human-authorized.

Acceptance requires three consecutive clean runs on the admitted canonical LINGOforge worker, reproducible digest correlation, independently verified signed provenance, retrievable immutable logs/artifacts, successful failure-injection tests, zero unresolved critical/high findings, independent reviewer acceptance and gate-specific human authorization. Kubernetes, if selected, must additionally pass cluster admission, tenant isolation, network policy, workload identity, node lifecycle and recovery tests.

### 19.7 Current status
- CI/CD automation specification: ADDED TO REGISTER / NOT IMPLEMENTED.
- Docker host and worker lifecycle: NOT VERIFIED / NOT PROVISIONED.
- Kubernetes cluster: NOT VERIFIED / NOT PROVISIONED; architecture decision pending.
- LINGOforge CI/CD adapters and control-plane execution: NOT VERIFIED.
- Artifact registry, SBOM/provenance signing and independent verification: NOT VERIFIED.
- G02: HOLD / FAIL_UNVERIFIED.
- G03–G05: LOCKED.
- Production: PROTECTED HOLD.

Evidence ID: `LINGO-CICD-DOCKER-K8S-SCOPE-001`.

This section records the requested engineering scope. It is not evidence of a deployed CI/CD system, an admitted runner, a completed Docker/Kubernetes implementation, or production release authorization. No host, cluster, Worker, database, registry, secret, billing setting or production resource was created or modified.
