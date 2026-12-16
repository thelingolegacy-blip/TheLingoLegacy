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

This is a documentation/specification change only. It does not implement the Client Spine scripts, create a separate Client Spine repository, provision a worker, execute a build, verify a provider resource, or change canonical gate state.

## v2.1 source implementation progress — 2026-12-15\n\nThe first implementation slice has been added to the existing canonical Forge CLI package (not a new repository or control plane):\n\n- `packages/forge-cli/lib/client-spine-evidence.mjs`: unsigned manifest generation and separate read-only verification.\n- `packages/forge-cli/lib/client-spine-pipeline.mjs`: structured, read-only precheck with explicit blocked stages and no provider calls or report-file mutation.\n- `packages/forge-cli/schemas/client-spine-evidence.schema.json`: explicit v1.0.0 manifest schema.\n- `packages/forge-cli/test/client-spine-evidence.test.mjs`: positive and negative tests for byte integrity, tampering, traversal, absolute paths, duplicates, symlinked inputs/outputs, overwrite prevention and malformed identity.\n- `packages/forge-cli/test/client-spine-pipeline.test.mjs`: read-only behavior and fail-closed structured pipeline tests.\n- `packages/forge-cli/bin/forge.mjs`: `evidence-generate`, `evidence-verify`, and `pipeline-verify` commands.\n- `packages/forge-cli/package.json`: package-local command entry points added without replacing existing metadata.\n- `packages/forge-cli/CLIENT-SPINE-EVIDENCE.md`: operator instructions and trust limitations.\n\n**Execution status:** source files are committed on the PR branch. Tests have not been executed in an admitted LINGOforge worker in this session. No test pass, trusted provenance, gate acceptance or runtime readiness is claimed. The evidence verifier reports `PASS_INTEGRITY_ONLY` for local checksum integrity and explicitly reports signature/provenance as unverified. The pipeline precheck emits structured JSON and intentionally remains BLOCKED until trusted execution, semantic manifest validation, independent acceptance and release authorization are integrated.\n\n## Implementation work still required

1. Establish source custody and repository ownership for the supplied standalone Client Spine scaffolder; it was not found at the supplied root script paths in the canonical Core repository.
2. Implement immutable unsigned evidence generation and separate read-only independent verification.
3. Extend governance validation to validate canonical manifest/schema/department/environment policy without rewriting it or inferring gate clearance.
4. Implement structured, stage-by-stage non-mutating pipeline results.
5. Implement LINGOforge worker admission, pinned runtime, build/test execution, artifact storage and provenance.
6. Implement build-only Worker and Flutter targets without deployment side effects.
7. Implement a release-request contract and LINGOforge-controlled executor with exact artifact/environment/approval binding.
8. Implement remote emergency-lock engagement and independent readback; do not use local Wrangler or manifest edits as proof.
9. Implement scoped Worker rollback separately from D1 recovery.
10. Implement D1 recovery with separate approval, target validation, backup assessment, rehearsal and post-restore integrity checks.
11. Remediate Worker authentication, tenant isolation, CORS, PII exposure, input validation, idempotency and audit continuity.
12. Remediate Flutter compile defects, client-side secret assumptions, operator authorization, API configuration and accessibility.
13. Add failure-injection tests and verify absence of forbidden side effects.
14. Obtain independent security and QA acceptance for the exact candidate.

## Validation planned

Run `node --check packages/forge-cli/bin/forge.mjs` and `node --test packages/forge-cli/test/forge.test.mjs` only in an admitted LINGOforge execution environment. YAML/OPA semantic validation and full multi-stack department pipelines remain follow-up implementation tasks. Do not substitute local or GitHub-hosted execution for G02/G03 evidence.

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
