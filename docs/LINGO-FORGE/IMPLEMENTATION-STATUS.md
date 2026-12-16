# LINGO Forge Repository Scaffold — Implementation Status

## Scope delivered in the existing scaffold

- Declarative Forge manifest with eight execution departments and the 15-department organizational registry reference.
- G01–G05 gate policy and explicit production block.
- JSON evidence schema.
- CI startup audit tracker and machine-readable G02 hold checklist.
- OPA Rego G02 policy requiring clean bootstrap evidence, canonical runner, all department attestations, security, signed provenance, independent review and human G02-only approval.
- Zero-dependency Node.js Forge CLI with `status` and fail-closed `verify`.
- Eight department execution contracts.
- Hosted bootstrap baseline workflow explicitly marked as non-G02.
- Gatekeeper workflow that verifies local evidence and has no deployment permissions or deployment steps.

## Deliberate limitations

- The hosted bootstrap workflow is a general repository/toolchain diagnostic only. It cannot clear G02.
- The CLI computes hashes of present files but does not claim to validate signatures, trust roots, artifact download provenance, or reviewer independence.
- G02 remains HOLD until the canonical LINGOforge execution worker meets every predicate in `docs/G02-ACCEPTANCE-CONTRACT.md`.
- Department contracts describe required evidence; they do not fabricate outputs or claim every stack is installed.
- No production deployment, DNS/Worker route, Firebase production, Supabase, payment, secret, billing or data mutation is performed by this scaffold.

## Client Spine v2.1 specification status — 2026-12-15

A reviewable design baseline has been added:
- `docs/LINGO-FORGE/CLIENT-SPINE-v2.1-CONTROLLED-PIPELINE-RELEASE-RECOVERY.md`
- `docs/LINGO-FORGE/CLIENT-SPINE-v2.1-ACCEPTANCE-MATRIX.json`

The reference architecture and Forge README now identify LINGOforge as the trusted execution/build/release authority. GitHub remains source control and may provide workflow/PR metadata; GitHub-hosted runners are not trusted G02/G03 execution evidence. AppDeploy remains excluded.

The specification is the design authority for this candidate. A limited source implementation has since been added to the existing Forge CLI package, as recorded below. It does not create a separate Client Spine repository, provision a worker, execute a trusted build, verify a provider resource, or change canonical gate state.

## v2.1 source implementation progress — 2026-12-16

A limited implementation slice has been added to the existing canonical Forge CLI package in PR #851, which is now merged into `main` at `e38e3858e4cc875d8f957475a30a0d2c2669f0e6`. It is source-level implementation, not a trusted runtime or accepted control plane.

Implemented source:
- `packages/forge-cli/lib/client-spine-evidence.mjs`: unsigned SHA-256 evidence generation and separate read-only verification; strict identity/path checks; NUL-byte rejection; exclusive evidence output creation; malformed repository identity rejection.
- `packages/forge-cli/lib/client-spine-pipeline.mjs`: structured read-only precheck with explicit blocked stages and no provider calls or report-file mutation.
- `packages/forge-cli/schemas/client-spine-evidence.schema.json` and `packages/forge-cli/schemas/client-spine-pipeline-report.schema.json`: versioned schema contracts.
- `packages/forge-cli/test/client-spine-evidence.test.mjs`: 11 evidence-integrity and negative tests authored.
- `packages/forge-cli/test/client-spine-evidence-hardening.test.mjs`: 5 path/identity/schema-shape edge-case tests authored.
- `packages/forge-cli/test/client-spine-pipeline.test.mjs`: 2 read-only and fail-closed pipeline tests authored.
- `packages/forge-cli/bin/forge.mjs`: `evidence-generate`, `evidence-verify`, and `pipeline-verify` command entry points.
- `packages/forge-cli/package.json`: package-local test and command scripts.
- `packages/forge-cli/CLIENT-SPINE-EVIDENCE.md`: operator instructions and explicit trust limitations.

**Test status:** 21 tests are authored across four suites (evidence: 11; evidence hardening: 5; pipeline: 2; CLI hardening: 3). None is recorded as passed in an admitted LINGOforge worker. The PR-head workflow run `49736542055` reported six failed checks/jobs before runner allocation; the three job records inspected had `runner_id=0`, an empty runner name, and no job steps. This is runner-startup failure evidence, not test assertion output. The merged commit also had failed checks. See `CLIENT-SPINE-v2.1-POST-MERGE-AUDIT.md` for the dated snapshot. GitHub-hosted runners are not accepted as LINGOforge trust evidence.

**Trust status:** the evidence verifier can report `PASS_INTEGRITY_ONLY` for local checksum integrity. It does not validate protected signatures or provenance. The pipeline precheck is deliberately fail-closed and returns `BLOCKED` pending trusted worker execution, semantic canonical-manifest validation, protected provenance/signing, independent acceptance, and release authorization. The report schema is present but is not yet enforced by a full JSON Schema implementation.

### CLI verification hardening increment — 2026-12-16

A further source-only hardening increment was committed to the same PR #851 branch:
- `packages/forge-cli/bin/forge.mjs` now rejects artifact roots outside the canonical repository, rejects symlinked verification paths, validates referenced artifact paths before reading, and creates uniquely named verification reports with exclusive (`wx`) creation rather than overwriting a prior report.
- `packages/forge-cli/test/client-spine-cli-hardening.test.mjs` adds three regression tests for repository-boundary rejection, symlink rejection, and immutable report creation.
- The package now has 21 authored tests across four suites: evidence (11), evidence hardening (5), pipeline (2), and CLI hardening (3). The three CLI-hardening cases are included in the 21-case total. They remain **UNVERIFIED** until executed in an admitted LINGOforge worker. No local or GitHub-hosted execution is being substituted for trusted Forge execution.

## Implementation work still required

1. Resolve source custody and ownership for the standalone Client Spine scaffolder; it was not found at the supplied root script paths in the canonical Core repository.
2. Implement semantic validation of the canonical YAML manifest and linked policy/schema without rewriting the manifest.
3. Integrate the Client Spine into an admitted LINGOforge worker runtime with pinned images, isolated execution, worker admission, lifecycle controls and inspectable logs.
4. Add immutable artifact storage, protected signing, authenticated provenance and independent verification bound to the exact source SHA and environment.
5. Implement build-only Worker, web, Flutter iOS/Android and device targets with reproducible toolchains.
6. Implement the release-request contract and LINGOforge-controlled executor with exact artifact, environment and human-approval binding.
7. Implement remote emergency-lock engagement and independent readback; local manifest edits or direct Wrangler calls are not proof.
8. Implement scoped Worker rollback separately from D1 recovery.
9. Implement D1 recovery with separate approval, target validation, backup assessment, rehearsal and post-restore integrity checks.
10. Complete Worker authentication, tenant isolation, CORS, PII minimization, input validation, idempotency and audit-continuity remediation.
11. Complete Flutter compile, API configuration, authorization, client-side secret-boundary and accessibility remediation.
12. Execute the documented 34 failure-injection scenarios and all department acceptance suites in admitted LINGOforge workers.
13. Populate evidence for all applicable departments and obtain independent security, architecture and QA acceptance for the exact candidate.

## Validation planned

Run `npm --prefix packages/forge-cli test` and syntax checks for the CLI and both Client Spine modules only in an admitted LINGOforge execution environment. The latest GitHub Actions attempts failed before runner allocation and therefore did not execute tests. A local run may be used for diagnosis only; it cannot satisfy G02/G03 evidence. YAML/OPA semantic validation and full multi-stack department pipelines remain open implementation tasks.

## Gate and release disposition

- G01: BASELINE REVIEW REQUIRED.
- G02: HOLD.
- G03: LOCKED.
- G04: LOCKED.
- G05: LOCKED.
- Production deployments: BLOCKED.
- Payment/settlement unlock: NOT AUTHORIZED.
- Worker rollback and D1 restoration: NOT AUTHORIZED by this documentation change.
- Canceled work: remains canceled.

No gate is cleared by this status document.


## Worker test, CI and release/recovery proposal review — 2026-12-16

A source-level review was committed at `docs/LINGO-FORGE/CLIENT-SPINE-v2.1-WORKER-CI-RELEASE-RECOVERY-REVIEW.md`. It covers the proposed Vitest/Miniflare suite, GitHub Actions workflow, promotion script and rollback script.

Disposition:
- Vitest + Miniflare remains a candidate harness, not an accepted or executed test suite. The current test draft expects anonymous operator queue access and trusts caller-supplied X-Tenant-ID; both are security defects. Health, concurrency, submission, payment-lock and R2 tests need negative and failure-injection coverage.
- GitHub Actions is not the trusted execution foundation. Any future GitHub-hosted workflow may provide explicitly untrusted source diagnostics only; it cannot satisfy G02/G03.
- The supplied promotion script is blocked. HUMAN_AUTHORIZE=true is not authenticated human approval; the script can attempt G05 unlock, directly deploy traffic, and unconditionally claim all five gates verified.
- The supplied rollback script is blocked. It suppresses lock-setting errors, can roll back to code that weakens the lock, combines Worker rollback with D1 restoration, and interpolates untrusted values into SQL and JSON.
- No proposed workflow, test, Wrangler command, deployment, rollback, secret update, D1 operation or payment-control mutation was executed.

Required next work remains application security and tenant isolation, corrected negative/concurrency test contracts, request-only release/recovery plans, and LINGOforge-controlled executor interfaces. G01 remains BASELINE REVIEW REQUIRED; G02 remains HOLD; G03/G04/G05 remain LOCKED; production remains BLOCKED. Canceled work remains canceled.


## Worker security contract v1.0 — 2026-12-16

Committed `docs/LINGO-FORGE/WORKER-SECURITY-CONTRACT-v1.md` as commit `516300b46a3f6c0399bc3b6ac59a49d9e9d72fc1`. This establishes the mandatory security and acceptance contract for the future LINGOforge Edge Worker: verified identity, server-derived tenant scope, operator RBAC, strict request validation, CORS/path controls, atomic runner admission, canonical submission hashing, append-only audit, default-deny G05, governed R2 access, truthful readiness, and 20 acceptance test groups including concurrency and failure injection.

Repository inspection found no canonical `backend/` package, proposed Worker entrypoint, Wrangler configuration, D1 migrations, or the proposed route/table identifiers in the PR branch. The existing `cloudflare/flagship-root/worker.js` is a separate public-site Worker and must not be repurposed as the LINGOforge backend. No Cloudflare resource identity or binding may be inferred from sample names. Accordingly, backend code implementation is BLOCKED pending the canonical backend package/resource registry being established; the security contract is defined but not executed or accepted.

Status remains: Worker implementation NOT PRESENT; Vitest/Miniflare suite NOT IMPLEMENTED / NOT RUN; LINGOforge admitted-worker execution NOT PERFORMED; independent security acceptance NOT PERFORMED; G01 BASELINE REVIEW REQUIRED; G02 HOLD; G03/G04/G05 LOCKED; production NOT AUTHORIZED. No runtime resources or payment controls changed.


## Client Spine v2.1 finalization register — 2026-12-16

Added `docs/LINGO-FORGE/CLIENT-SPINE-v2.1-FINALIZATION-REGISTER.md` in commit `138ddf4241202ccc45d99ced88d40ecf21ec4319`. The register reconciles all 15 departments and cross-cutting evidence, schema/provenance, CI, Worker security, release, emergency-lock, rollback, D1 recovery, conditional creative, and finance/procurement sections. Each is assigned a truthful disposition and explicit closure evidence.

This closes the documentation reconciliation pass only. It does not close implementation, verification, independent acceptance, or release. The register records the 21 CLI tests as authored/not executed and the 34 failure-injection scenarios as requirements/not executed. Backend implementation remains blocked pending canonical package custody and approved non-production resource identities. G01 remains BASELINE REVIEW REQUIRED; G02 HOLD; G03/G04/G05 LOCKED; payments LOCKED; production NOT AUTHORIZED. No runtime or provider mutation was performed.

## Staging resource reconciliation — 2026-12-16

Correction and refinement to the earlier backend blocker: the Core repository does contain general Cloudflare Worker inventory (infrastructure/registry/workers.json and infrastructure/registry/worker-bindings.json), and a read-only Cloudflare inspection confirmed the existing asklingo-v2-staging Worker and its ASKLINGO_DB binding to D1 asklingo-v2-staging-20261122 (e041e690-2a45-4c82-8b46-6e012d739972). This is an existing ASK LINGO disabled/no-inference staging scaffold, not a LINGOforge execution backend. Its workers.dev endpoint is disabled and logs/traces are disabled. Existing documentation describes its health endpoint as 503 with inference, persistence, and authorization unconfigured.

Observation record: docs/LINGO-FORGE/CLIENT-SPINE-v2.1-STAGING-RESOURCE-OBSERVATION.json. It is configuration-only evidence and does not establish health, source correspondence, authorization, or permission to reuse. The D1 database is an existing SAAAE-related staging asset and must be preserved. The separate lingo-saaae-staging service is also not a Client Spine backend.

Updated disposition: BLOCKED_RESOURCE_ROLE_AND_OWNERSHIP_APPROVAL. General inventory exists, but no service/resource is owner-approved for the Client Spine backend role. No Worker, D1, R2, route, DNS, secret, or policy mutation occurred. R2 access remains unverified. The canonical backend source/package and admitted LINGOforge worker execution are still absent from the reviewed candidate.

The finalization register was extended with this correction. Gate states remain G01 BASELINE REVIEW REQUIRED; G02 HOLD; G03/G04/G05 LOCKED; payments LOCKED; production NOT AUTHORIZED.


## Post-merge reconciliation — 2026-12-16

PR #851 is CLOSED and MERGED into `main`; it is not an open draft. The merge commit is `e38e3858e4cc875d8f957475a30a0d2c2669f0e6`. The historical PR remains the source of the merged implementation and must not be described as the current remediation review vehicle. Controlled follow-on work is tracked on `lingoforge/post-merge-client-spine-remediation` and its draft PR. No gate state or production authorization changes are implied.

The package test inventory is 21 authored cases across four suites (11 + 5 + 2 + 3). The acceptance matrix is reconciled to this inventory. Test execution in an admitted LINGOforge worker remains false; the GitHub Actions failures did not execute these tests.
