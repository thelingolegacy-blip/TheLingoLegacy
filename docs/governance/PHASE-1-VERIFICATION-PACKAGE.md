# LINGOforge Phase 1 Verification Package

**Status:** Mainline review candidate; source implementation only; no runtime acceptance claimed.  
**Parent:** PR #859 — Master A–Z Enterprise Completion Register (merged to `main`). This Phase 1 package consolidates the verifier work previously merged into stacked branches by PRs #860 and #862; those branch merges did not themselves place these files on `main`.  
**Control:** G02 HOLD; G03/G04/G05 LOCKED; production BLOCKED.  
**Authority:** LINGOforge is the canonical execution platform. GitHub is source control/review only. AppDeploy and GitHub-hosted runners are not qualifying Forge execution evidence.

## Scope and repository facts

Four guarded verifiers cover R2, D1, trusted worker admission and three clean Forge execution receipts. They do not provision resources, enable paid services, create buckets/databases, apply migrations, deploy Workers, dispatch jobs, change bindings or authorize production.

The inspected PR #859 head contains .forge/manifest.yaml declaring G02 hold and production blocked. The inspected branch has no root wrangler.toml; code search did not establish a canonical Forge backend or D1 migration package. No admitted worker identity or approved staging resource IDs were identified. Supply these from owner-approved infrastructure records; never guess them.

## Status vocabulary

PASS: exact check ran and passed. FAIL: check ran and failed. BLOCKED: required resource, permission or dependency unavailable. UNVERIFIED: evidence absent, stale or not independently inspectable. Partial read-only checks are not acceptance.

## R2

Provide a separately reviewed JSON attestation with account_id, bucket, resource_scope (exact bucket name), bucket_scoped:true, non_production_only:true, environment, wildcard:false, permissions, reviewed_by and reviewed_at. This is a human-reviewed scope record, not token introspection; successful Wrangler login does not prove token resource scope. Never include secrets.

```bash
export PHASE1_ENV=staging
export CLOUDFLARE_ACCOUNT_ID='<approved-account-id>'
export PHASE1_R2_BUCKET='<approved-nonproduction-bucket>'
export PHASE1_R2_SCOPE_AUDIT_JSON='<reviewed-scope-attestation.json>'
bash scripts/phase1/verify-r2-readiness.sh
```

Read-only by default. Only after owner approval set PHASE1_ALLOW_R2_ROUNDTRIP=YES to write a unique object, read it, compare SHA-256 and delete it. Lifecycle, encryption, retention, isolation and scoped token permissions still require independent review.

## D1

Supply a reviewed non-production Wrangler config and exact target register JSON, e.g. [{"name":"approved-staging-db","id":"immutable-d1-id"}]. Config must declare lingo-liquidator-runtime-staging.

```bash
export WRANGLER_CONFIG='<reviewed-nonproduction-config>'
export PHASE1_D1_TARGETS_JSON='<approved-d1-targets.json>'
export PHASE1_EXPECTED_MIGRATION_ID='0001_g05_governance.sql'
bash scripts/phase1/verify-d1-migrations.sh
```

The verifier first calls `wrangler d1 list --json` and requires each approved name/ID pair to match the live inventory; target names and IDs must be unique. It scopes the expected migration-name check to each target's own migration-list output (not a cumulative log), then runs a read-only JSON table-count query and requires a positive non-system table count. If the installed Wrangler version returns a different JSON inventory shape, the check fails closed and must be adapted against captured CLI output rather than weakening the identity check. It does not apply migrations or claim write/rollback acceptance. Inspect migration contents/custody, target IDs, owner approval, backup/restore, compatibility and recovery rehearsal before a separately authorized migration run. Do not apply a G05 migration merely because a filename is referenced.

## Trusted worker admission

Requires an already provisioned staging worker identity, exact commit SHA, reviewed OPA policy directory, positive and negative fixtures, and exact policy query.

```bash
export LINGOFORGE_WORKER_ID='<admitted-worker-id>'
export LINGOFORGE_COMMIT_SHA='<40-character-source-sha>'
export LINGOFORGE_ENV=staging
export FORGE_OPA_POLICY_DIR='<reviewed-policy-directory>'
export FORGE_OPA_ALLOW_INPUT='<positive-fixture.json>'
export FORGE_OPA_DENY_INPUT='<negative-fixture.json>'
export FORGE_OPA_QUERY='data.forge.admission.allow'
bash scripts/phase1/verify-forge-worker-admission.sh
```

It checks manifest hold state, rejects caller-set HUMAN_AUTHORIZE/PROTECTED_HOLD overrides and requires explicit OPA allow/deny results. Local OPA tests do not prove remote enforcement. Worker identity, host isolation, binding parity, policy parity and endpoint negative tests require independent evidence.

## Three clean executions

The actual Forge executor must produce three independent receipts matching schemas/phase1-execution-receipt.schema.json. This verifier consumes receipts; it does not fabricate or dispatch runs.

```bash
export LINGOFORGE_EXPECTED_COMMIT='<40-character-source-sha>'
export LINGOFORGE_EXECUTION_RECEIPTS='<three-receipts.json>'
bash scripts/phase1/verify-three-clean-executions.sh
```

Each receipt binds a distinct execution ID to the same commit, admitted worker, non-production environment, R2 artifact URI/SHA-256, D1 transition ID, zero interventions, zero skipped steps, timestamps and independent log URI. Structural validation does not prove immutability; retrieve artifacts independently, recompute hashes and inspect D1 transitions/provenance.

## Acceptance matrix

| Blocker | Implemented check | Still required |
|---|---|---|
| R2 | CLI/auth/bucket inventory; optional opt-in staging checksum round-trip | Account activation, reviewed token scope, lifecycle/encryption/isolation, independent readback |
| D1 | Remote migration inventory and read-only table-count query | Approved config/IDs, reviewed migration, apply, write/read/rollback, backup/restore, independent schema review |
| Worker | Manifest hold checks and OPA positive/negative fixtures | Actual worker identity, isolated host, binding parity, remote fail-closed tests, signed admission |
| Executions | Exactly-three receipt structure and commit-binding validation | Actual Forge runs, immutable R2 artifacts, D1 transitions, independent logs and reviewer verification |

Set PHASE1_EVIDENCE_DIR to an approved protected destination. Redact account identifiers before broad PR exposure. Never log credentials, tokens, secrets or customer data. Keep original evidence in the approved immutable store.

**Disposition:** Source-level tooling only; not run against Cloudflare, D1, a Forge worker or executor. No gate changes, G05 satisfaction or deployment authorization. This clean mainline consolidation is a draft review candidate; do not merge it until source review, exact-head checks, and independent runtime evidence are accepted. PR #859 is already merged to `main`; PRs #860/#862 were merged only into their stacked feature branches.
