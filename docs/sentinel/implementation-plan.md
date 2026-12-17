# SENTINEL implementation and completion plan

**State:** implementation package prepared; runtime execution and acceptance pending.  
**Execution authority:** LINGOforge only. GitHub is source control/review; GitHub-hosted runners and AppDeploy are not execution foundations.

## Workstreams

1. **Contracts:** telemetry envelope, evidence manifest, correlation rules, alert rules and portfolio coverage.
2. **Validator:** local fail-closed manifest and artifact digest validator at `ops/sentinel/validate_evidence.py`.
3. **Tests:** deterministic unit tests covering valid TEST packets, TEST-vs-LIVE rejection, missing runner identity, unpinned images, digest mismatch and independent review.
4. **LINGOforge job:** `ops/sentinel/lingoforge-job.yaml` defines isolated TEST execution, read-only source, no production credentials, raw evidence and attestation outputs.
5. **Runtime discovery:** import actual Worker, queue, Liquidator, agent, product, datastore and environment inventories from authoritative LINGOforge/provider control planes. Unknown IDs remain UNKNOWN; templates are not runtime facts.
6. **Instrumentation:** add event producers and trace propagation at ingress, API, Worker, queue, Liquidator, agent, datastore and deployment boundaries.
7. **Evidence vault:** append-only content-addressed storage, SHA-256 verification, access controls, retention and audit trail.
8. **Operational acceptance:** run the test suite on an admitted LINGOforge worker; collect run/job/step IDs, raw logs, pinned image digest, artifacts and independent review.
9. **Release gates:** G02/G03/G04/G05 and each product's own security, privacy, recovery, accessibility and device gates remain independently enforced.

## Required event fields

Every event carries schema_version, event_id, event_type, occurred_at, environment, evidence_mode, product_id, service_id, correlation_id, trace_id, span_id, parent_span_id, causation_id, operation_id, execution_id and deployment_id where applicable. Use pseudonymous principal references. Never emit secrets, credentials, direct identifiers, payment instruments or raw user content.

## Cross-product instrumentation sequence

- Public web and mobile: ingress request, session/auth decision, API call, UI transaction result, device/app version.
- Identity and access: sign-in, token lifecycle, role/tenant decision, revocation; never log token values.
- Cloudflare Workers and APIs: invocation, route ID, version, request correlation, outcome and latency.
- Queues and Liquidators: enqueue/dequeue, idempotency key digest, attempt, lease, retry, dead-letter, reconciliation result.
- Agents: task admission, policy digest, allowed tool invocation, result classification, human escalation.
- Datastores: query class, migration ID/checksum, schema digest, backup/restore result; never log query secrets or raw records.
- Payments and ledger: test/live mode, idempotency reference, ledger entry reference, reconciliation state; never log card/bank credentials.
- Studios, media, arcade, library and game products: session lifecycle, asset/build digest, entitlement decision, crash/error category and test outcome.

## Completion criteria

A section is complete only when its source/configuration is committed, LINGOforge execution is recorded, tests pass, evidence is retrievable and hashed, independent review is accepted, and any production change has explicit scoped G05 authorization. Documentation, sample events, configuration presence and GitHub CI status alone do not satisfy these criteria.

## Current hold

No live runtime inventory or LINGOforge execution receipt is present in this package. Therefore runtime activation, all-product verification and production deployment remain BLOCKED/UNVERIFIED. Preserve existing LKG routes and services. Do not bulk-deploy Workers, Liquidators or agents.
