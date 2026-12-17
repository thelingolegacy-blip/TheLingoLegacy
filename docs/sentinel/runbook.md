# Sentinel Operations Runbook

## Triage

1. Identify alert ID, severity, environment, service, product and correlation_id.
2. Resolve trace_id and all child spans; record missing links.
3. Retrieve source logs and artifacts by immutable evidence IDs.
4. Verify evidence_mode before using any event in a release decision.
5. Compare runtime identity, source commit, artifact digest, approved manifest and actual deployment.
6. For integrity, identity, payment, route-drift or agent-scope incidents: contain by existing approved controls, preserve LKG and escalate to the human incident commander. Do not improvise production mutations.
7. Record timeline, impact, containment, evidence references, owner and next review.

## Release checklist

- [ ] G02 accepted from a real LINGOforge worker execution with runner identity, executed steps, sentinel exit 0 and retrievable raw logs.
- [ ] G03 accepted with runner lifecycle and three clean pinned-image Docker executions.
- [ ] G04 accepted with R2 enabled and validated, all required D1 migrations applied and schema/data checks passed.
- [ ] G05 human authorization recorded with exact scope, actor, time and audit reference.
- [ ] Product-specific security, identity, data, payment, accessibility and device tests accepted.
- [ ] Build provenance, SBOM, artifact digest and deployment attestation verified.
- [ ] Canary, smoke tests, monitoring and rollback accepted.
- [ ] Independent reviewer records ACCEPT.
- [ ] Release authority authorizes the exact artifact digest and target domains/routes.

## Prohibited shortcuts

Do not convert TEST/SIMULATED/REPLAY evidence to LIVE. Do not infer a deployment from a Worker script existing. Do not activate every worker, liquidator or agent as a bulk operation. Do not grant broad agent permissions. Do not migrate production databases without backups, migration review and rollback strategy. Do not expose admin or sign-up routes until authentication and authorization tests pass.
