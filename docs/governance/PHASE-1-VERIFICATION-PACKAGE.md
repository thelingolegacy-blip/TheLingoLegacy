# LINGOforge Phase 1 Verification Package

**Status:** Mainline review candidate; source implementation only; no runtime acceptance claimed.  
**Parent:** PR #859 — Master A–Z Enterprise Completion Register (merged to `main`). This Phase 1 package consolidates the verifier work previously merged into stacked branches by PRs #860 and #862; those branch merges did not themselves place these files on `main`.  
**Control:** G02 HOLD; G03/G04/G05 LOCKED; production BLOCKED.  
**Authority:** LINGOforge is the canonical execution platform. GitHub is source control/review only. AppDeploy and GitHub-hosted runners are not qualifying Forge execution evidence.

## Scope and repository facts

Four guarded verifiers cover R2, D1, trusted worker admission and three clean Forge execution receipts. They do not provision resources, enable paid services, create buckets/databases, apply migrations, deploy Workers, dispatch jobs, change bindings or authorize production.

The inspected mainline .forge/manifest.yaml declares G02 hold and production blocked. The repository has no root wrangler.toml; the only checked-in SAAAE staging config binds SAAAE_DB and SAAAE_SESSIONS. The current mainline migrations directory contains 0001_saaae_staging.sql, not 0001_g05_governance.sql. Five inspected staging D1 databases already contain application tables and do not expose a d1_migrations table. No approved Liquidator Worker config, exact target binding tuple, admitted worker identity or approved staging resource register was identified. Supply these from owner-approved infrastructure records; never guess them.

## Status vocabulary

PASS: exact check ran and passed. FAIL: check ran and failed. BLOCKED: required resource, permission or dependency unavailable. UNVERIFIED: evidence absent, stale or not independently inspectable. Partial read-only checks are not acceptance.

## R2

Provide a separately reviewed JSON attestation with account_id, bucket, resource_scope (exact bucket name), bucket_scoped:true, non_production_only:true, environment, wildcard:false, permissions, reviewed_by and reviewed_at. This is a human-reviewed scope record, not token introspection; successful Wrangler login does not prove token resource scope. Never include secrets.

```bash
export PHASE1_ENV=staging
export CLOUDFLARE_ACCOUNT_ID='<approved-account-id>'
export PHASE1_R2_BUCKET='<approved-nonproduction-bucket>'
export PHASE1_R2_SCOPE_AUDIT_JSON='<reviewed-scope-attestation.json>'
export PHASE1_R2_LIFECYCLE_REVIEW_JSON='<independent-lifecycle-review.json>'
bash scripts/phase1/verify-r2-readiness.sh
```

Read-only by default. Only after owner approval set PHASE1_ALLOW_R2_ROUNDTRIP=YES to write a unique object, read it, compare SHA-256 and delete it. Lifecycle, encryption, retention, isolation and scoped token permissions still require independent review.

## D1

Supply a reviewed non-production Wrangler config and exact target register JSON, e.g. [{"name":"approved-staging-db","id":"immutable-d1-id","environment":"staging"}]. Config must declare lingo-liquidator-runtime-staging.

```bash
export WRANGLER_CONFIG='<reviewed-nonproduction-config>'
export PHASE1_D1_TARGETS_JSON='<approved-d1-targets.json>'
export PHASE1_EXPECTED_MIGRATION_ID='0001_g05_governance.sql'
export PHASE1_MIGRATION_FILE='<reviewed-migration.sql>'
export PHASE1_EXPECTED_MIGRATION_SHA256='<approved-64-character-sha256>'
export PHASE1_EXPECTED_WORKER_NAME='lingo-liquidator-runtime-staging'
export PHASE1_EXPECTED_D1_BINDING='<exact-binding-name>'
export PHASE1_EXPECTED_D1_NAME='<exact-staging-database-name>'
export PHASE1_EXPECTED_D1_ID='<exact-staging-database-id>'
bash scripts/phase1/verify-d1-migrations.sh
```

The verifier first checks the reviewed SQL file against an independently approved SHA-256, parses the TOML config with Python 3.11+ `tomllib`, and requires the exact Worker name plus exact D1 binding/name/ID tuple. It then calls `wrangler d1 list --json` and requires the approved name/ID pair to match live inventory; the target register must contain exactly one staging/non-production database, never production. It scopes the expected migration-name check to each target's own migration-list output (not a cumulative log), then runs a read-only JSON table-count query and requires a positive non-system table count. If the installed Wrangler version returns a different JSON inventory shape, the check fails closed and must be adapted against captured CLI output rather than weakening the identity check. It does not apply migrations or claim write/rollback acceptance. Inspect migration contents/custody, target IDs, owner approval, backup/restore, compatibility and recovery rehearsal before a separately authorized migration run. Do not apply a G05 migration merely because a filename is referenced.

## Trusted worker admission

Requires an already provisioned staging worker identity, exact commit SHA, reviewed OPA policy directory, positive and negative fixtures, and exact policy query.

```bash
export LINGOFORGE_WORKER_ID='<admitted-worker-id>'
export LINGOFORGE_EXPECTED_WORKER_NAME='lingo-liquidator-runtime-staging'
export LINGOFORGE_COMMIT_SHA='<40-character-source-sha>'
export LINGOFORGE_ENV=staging
export LINGOFORGE_WORKER_CONFIG='<reviewed-worker-wrangler.toml>'
export LINGOFORGE_EXPECTED_D1_BINDING='<exact-d1-binding>'
export LINGOFORGE_EXPECTED_D1_NAME='<exact-staging-d1-name>'
export LINGOFORGE_EXPECTED_D1_ID='<exact-staging-d1-id>'
export LINGOFORGE_EXPECTED_DO_BINDING='LINGO_BUS'
export LINGOFORGE_EXPECTED_DO_CLASS='<reviewed-lingobus-do-class>'
export FORGE_OPA_POLICY_DIR='<reviewed-policy-directory>'
export FORGE_OPA_ALLOW_INPUT='<positive-fixture.json>'
export FORGE_OPA_DENY_INPUT='<negative-fixture.json>'
export FORGE_OPA_QUERY='data.forge.admission.allow'
bash scripts/phase1/verify-forge-worker-admission.sh
```

It checks manifest hold state, rejects caller-set HUMAN_AUTHORIZE/PROTECTED_HOLD/override/bypass variables and input fields, parses the reviewed TOML config, and requires the exact staging Worker, D1 name/ID binding and LINGO_BUS Durable Object binding/class. It then requires explicit OPA allow/deny results. Local OPA tests do not prove remote enforcement. Worker identity, host isolation, binding parity, policy parity and endpoint negative tests require independent evidence.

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
