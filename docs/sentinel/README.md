# LINGO SENTINEL — Unified Telemetry, Correlation & Evidence

**Status:** Draft / proposed for review.  
**Effective design baseline:** 2026-12-16.  
**Execution authority:** LINGOforge is the sole canonical build, engineering, automation, testing, orchestration and release execution platform. GitHub is source control and review only. AppDeploy and GitHub-hosted runners are not execution foundations.

## Purpose

Provide a common, fail-closed observability and evidence standard for every LINGO product, Worker, Liquidator, agent, service, environment and release. Presence, configuration, a green dashboard, a successful upload, or a simulated example is not proof of runtime operation or production acceptance.

## Governing invariants

1. Preserve → Repair → Verify → Accept → Authorize → Release.
2. Fail closed. Missing, stale, contradictory, uncorrelated or unverifiable evidence is UNKNOWN/FAIL, never PASS.
3. Preserve the last-known-good (LKG) release. No destructive overwrite or production route switch during unresolved acceptance.
4. No secrets, credentials, access tokens, payment data, raw personal data or sensitive payloads in telemetry.
5. Separate LIVE evidence from TEST, SIMULATED, SYNTHETIC and REPLAY evidence. Only qualifying LIVE evidence can satisfy a live-runtime gate.
6. Every mutation requires a scoped actor, approved change, before/after state, timestamp and audit record.
7. LINGOforge owns execution. GitHub workflows may provide source-control metadata but do not certify execution unless the actual LINGOforge worker identity and raw evidence are independently established.
8. No product, worker, liquidator or agent is activated solely because its registry row exists.

## Architecture

- **Producers:** product frontends/backends, Cloudflare Workers, queues, Liquidators, agents, identity, payment/ledger services, storage, databases and device clients.
- **Collection:** structured logs, metrics, traces, audit events and deployment attestations emitted through approved LINGOforge-managed collection paths.
- **Correlation:** trace_id, correlation_id, causation_id, operation_id, execution_id, deployment_id, artifact_digest and principal_id (pseudonymous).
- **Sentinel:** policy evaluation, health checks, drift detection, evidence completeness, alerting and gate decisions. Sentinel is read-only by default; remediation is separately authorized.
- **Evidence vault:** append-only, access-controlled evidence manifests and content-addressed artifacts with SHA-256 digests.
- **Control plane:** LINGOforge admission, worker lifecycle, policy, approvals, staged promotion and rollback.
- **Review:** independent acceptance by a reviewer who did not author the evidence or execute the change.

## Event envelope

See `telemetry-contract.json`. All timestamps are UTC RFC3339. Every event has an explicit environment and evidence_mode. A missing required field invalidates the event for gate use.

## Correlation

See `correlation-rules.yaml`. A single root correlation_id joins a user/business operation across product, API, worker, queue, liquidator, agent, datastore and external provider spans. Each child span records parent_span_id and causation_id. Never correlate on email, phone, payment instrument, raw user input or other direct identifiers.

## Evidence acceptance

See `evidence-manifest.schema.json`. A qualifying execution packet must bind:
- repository, immutable commit SHA and source tree state;
- LINGOforge execution ID, worker ID/name/group and pinned runtime image digest;
- run/job IDs, status/conclusion, start/end timestamps and instantiated steps;
- sentinel assertion and exit code;
- retrievable raw logs, trace references and artifact references;
- SHA-256 digests for each artifact and manifest;
- environment, evidence_mode=LIVE, reviewer identity and independent decision.

A run without actual worker assignment, executed steps, sentinel output and retrievable logs is NOT VERIFIED. Illustrative identifiers and sample payloads never satisfy acceptance.

## State model

`DISCOVERED → REGISTERED → CONFIGURED → ADMITTED → TESTED → VERIFIED → ACCEPTED → AUTHORIZED → ACTIVE`

Any failed mandatory control transitions to `BLOCKED` or `QUARANTINED`. Only LINGOforge admission may move an execution resource into ADMITTED. Only a recorded human authorization plus all required acceptance predicates may move a release to AUTHORIZED. `ACTIVE` requires a verified deployment and post-deploy smoke tests.

## Gate policy

- G02: actual runner assignment → completed successful execution → executed sentinel → retrievable raw logs → digest verification → independent correlation and acceptance.
- G03: LINGOforge runner lifecycle, admission controls, isolation and three clean reproducible Docker executions with pinned image.
- G04: R2 enablement/access and required D1 migrations/schema checks with data-preservation evidence.
- G05: human authorization, audit-log integrity and explicit release scope.
- Product gates: identity/authz, security, UX, accessibility, device coverage, service health, backup/restore, rollback and privacy checks as applicable.

## Portfolio coverage

The product catalog is maintained in `portfolio-coverage.yaml`. This is a coverage baseline, not a claim that every product has a live runtime or passed verification. Unknown workers, agents, queues and services must be discovered from authoritative LINGOforge and provider inventories and added with immutable IDs; do not invent runtime records.

## Operational examples

See `examples/`. Every fixture is marked `SIMULATED` and is useful for parser, dashboard and correlation tests only. It must never be uploaded as production proof or counted toward a gate.

## Release controls

Production route changes, worker deployments, Liquidator activation, agent authority changes, database migrations, payment enablement and public sign-up activation are blocked until their relevant gates are accepted. Preserve current routes and LKG. Promotion is staged: candidate → isolated validation → canary → approved production → post-deploy verification. Rollback must be tested and immediately available.

## Ownership

- LINGOforge: execution, admission, orchestration, testing, artifact generation and release.
- Sentinel: observation, correlation, policy evaluation and evidence completeness.
- Product owners: service contracts, SLOs, privacy classification and acceptance tests.
- Human release authority: explicit scoped authorization.
- Independent reviewer: evidence integrity and acceptance.

## Current known blockers carried forward

Prior records identify G02 FAIL/UNVERIFIED, G03 runner recovery unresolved, G04 R2 not enabled and D1 migration/schema acceptance incomplete, and G05 human authorization still required. A current Cloudflare read confirmed thelingolegacy.com zone active, apex/www routes assigned to thelingolegacyv-5, R2 API returning error 10042 (enable R2 in dashboard), and seven D1 databases reporting zero tables in the returned listing. This does not establish migration completion or app readiness.

**This document is a proposed engineering artifact committed on a review branch. It does not deploy, activate, authorize or certify production.**
