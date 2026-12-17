# G02–G05 Recovery, Restore and Acceptance Runbook

**Status:** Draft operating runbook; not an execution record or gate acceptance.  
**Control:** #704 portfolio acceptance; #612 master execution; #705 Actions startup diagnosis; #437 G02 runner recovery; #782 LINGOforge isolated execution; #708 release-protection inventory; #740 D1 inventory correction; #714 SAAAE audit; #706 SAAAE staging acceptance; #761 Firebase/Supabase staging; #855 runtime authority; #439 Cloudflare route/observability.  
**Execution authority:** LINGOforge only. GitHub is source control and work tracking. AppDeploy and GitHub-hosted runners are not the canonical engineering execution foundation.

## 0. Non-negotiable recovery rules

1. Preserve current production, last-known-good versions, data, DNS, routes, secrets, identities, provider accounts, audit history and rollback targets.
2. Read-only inventory precedes repair. Capture before/after evidence for every approved mutation.
3. Do not create a second runner, database, ledger, identity provider, wallet, bucket, route, Worker or project to bypass an unresolved existing resource.
4. Never expose secret values, registration tokens, PATs, service-role keys, database passwords, private keys or raw environment dumps in source, issues, logs or artifacts.
5. No untrusted pull-request code on a privileged/self-hosted runner. Use non-root isolated workers, disposable workspaces, network restrictions, resource limits and least privilege.
6. A workflow file, closed issue, queued job, HTTP response, provider dashboard status, static test or self-asserted artifact is not gate evidence.
7. Never weaken a gate, Sentinel, branch rule, approval, audit control or production hold to make a run green.
8. No production deployment, DNS/route change, secret rotation, destructive migration, data deletion, billing activation, payment/payout, cashout, live financial action or release-hold removal without its own scoped human authorization.
9. If access, provider capability, host or evidence is unavailable, record BLOCKED/UNVERIFIED and identify the precise owner action. Do not invent a workaround.
10. Required sequence: **Preserve → Inventory → Repair → Build missing components → Restore → Verify → Independently Accept → Human-Authorize → Release.**

## 1. Current evidence baseline (reconfirm before acting)

The following are repository-recorded findings, not claims that the present runtime has been re-probed:

- G02 remains FAIL / UNVERIFIED; production remains PROTECTED HOLD.
- Issue #437 records that the dedicated Linux x64 host was NOT CREATED / NOT VERIFIED and the runner daemon was NOT VERIFIED at its last checkpoint. The Cloudflare Tunnel named `Legacy Loop` was recorded inactive; it is not a runner host.
- `ops/github-runner/README.md` describes an ephemeral runner bootstrap and states persistent mode is not implemented or accepted. Its documented acceptance requires a positive runner ID, exact runner name/labels, real job assignment, instantiated steps, sentinel PASS, retrievable logs and evidence artifact, correlated to run/job/full SHA and independently accepted.
- `ops/g02/host-provisioning.md` and `scripts/g02-host-readiness.sh` are host-side documentation/diagnostics; they do not provision a host or prove GitHub assignment.
- PR #796 is closed, but its recorded validation says Docker/Podman were unavailable, full image build and full repository test suite were not run, and no commit status was posted. Do not treat PR closure as G03 acceptance.
- Issue #782 records no admitted LINGOforge Docker host or approved immutable base-image digest at its checkpoint. Three clean executions remain required.
- Issue #705 records GitHub-hosted Actions pre-job startup failures with zero jobs/artifacts for the referenced run. This is a separate failure domain from the dedicated G02 self-hosted host. Diagnose them separately; do not assume repairing one repairs the other.
- Issue #761 records a Supabase database authentication/availability discrepancy and incomplete Firebase/Supabase staging integration. No schema/data change is authorized by this runbook.
- Issue #740 records D1 inventory metadata inconsistency: compare live `sqlite_master` schema objects with inventory metadata and distinguish schema existence, row population and actual Worker binding.
- Issue #439 records Cloudflare route/observability reconciliation and an inactive Legacy Loop tunnel. Preserve all live routes until an approved route migration and rollback plan exists.
- Historical endpoint symptoms recorded in prior work include 403 responses on `/drop/` and `/full-entity-simulcast/`, and 423 responses on `/api/payments` and `/api/simulcast`. Re-probe from an authorized independent network and correlate request IDs, Worker version, route, logs and policy before assigning cause. These symptoms do not authorize unlocking the endpoints.

Every item above must be rechecked against current authoritative provider state before repair.

## 2. G02 — Host, storage, runner and evidence foundation

### G02-A: Preserve and inventory

- Record Core, Web and Enterprise repository default branches, exact main SHAs, tags, release refs, open PRs, workflows, rulesets, environments, deployments and artifact retention.
- Record runner inventory from GitHub Settings → Actions → Runners: runner ID, name, scope, status, labels, last-seen time and registration state. Inspect before registration; do not create duplicates.
- On the intended host, collect a redacted inventory: owner/provider/resource ID, OS/kernel/architecture, CPU/RAM/disk, Docker Engine/Compose versions, systemd state, outbound DNS/HTTPS, time sync, disk encryption, patch level, monitoring and backup status.
- Inspect existing `ops/github-runner/`, `ops/g02/`, `scripts/g02-host-readiness.sh`, `scripts/forge-ci/`, `.github/workflows/g02-sentinel.yml` and runner diagnostic logs. Never print credential files or complete process command lines.
- Identify the canonical storage and evidence destinations. Prove access, encryption, retention, object versioning/immutability policy, checksum verification and restore path. Do not create duplicate buckets.
- Inventory all database authorities, environments, migrations, extensions, roles, RLS, backups, replication and connection paths. PostgreSQL/Supabase remains authoritative for relational and financial records; D1 is limited to approved edge projections/cache/event workloads, not a second financial ledger or authoritative student database.
- Verify R2 product entitlement first, then verify whether the intended `LINGO_ASSETS` bucket exists; inventory all seven D1 resources returned by the current account API, Worker bindings/routes, deployed versions, Access policies and rollback targets using read-only provider APIs. Never infer active integration from a source config alone.
- Confirm whether the inactive Legacy Loop tunnel is needed. If it is, document its approved host/origin/service contract before restoring it. Do not use a Worker as a Linux runner.

### G02-B: Host and runner admission

- Provision or identify one approved dedicated Linux x64 host through an authorized compute provider. This session has no verified LINGOforge host-provisioning capability; do not claim a VM has been created unless the provider returns its resource ID and health evidence.
- Require non-root runner service identity, encrypted disk, supported OS, security patching, monitored capacity, restricted egress, host firewall, backup/restore, time sync and incident contact.
- Separate untrusted source validation from privileged G02 jobs. No public fork or unreviewed PR workload may execute on the privileged host.
- Use the existing repository-scoped bootstrap only after confirming the exact runner is absent or that a verified stale registration has an approved disposition. Use a short-lived registration token; never save it in source or chat.
- Confirm GitHub runner ID > 0, exact name `lingo-legacy-g02`, labels `self-hosted, linux, x64, lingo-g02`, repository scope and online/polling state.
- Confirm the sentinel is assigned to that runner, not merely queued. Capture run ID, attempt, job ID, runner ID/name, steps, exit code, full commit SHA, retrievable logs and evidence artifact.
- Reconcile the current ephemeral bootstrap with the intended persistent-host design through an ADR and security review. Do not silently change runner lifecycle. Until a persistent model is implemented and accepted, document the actual ephemeral behavior accurately.

### G02-C: Storage and database recovery

- For R2 403: verify bucket identity, account/zone, binding name, worker environment, credential scope, object permissions, lifecycle/retention, encryption and request-level denial reason. Use a least-privilege non-production test object; preserve existing objects. No public access or broad token workaround.
- For D1: reconcile the seven resources returned by the current account API against the canonical database registry, then run read-only schema queries against `sqlite_master`. Record schema objects, migration ledger, selected non-sensitive counts and Worker binding references separately. Do not seed, rename, delete or migrate production databases.
- For Supabase: restore authorized read-only connection through approved secret management; verify project identity, region, database availability, schema, migrations, extensions, roles, RLS, backup status and restore path. Do not paste credentials or place service-role keys in clients.
- For Firebase: verify the intended staging project and app registrations, Auth settings, security rules, IAM and server-side custom-claim provisioning path. Keep production and staging credentials/data separated.
- For each database, prove backup creation and an isolated restore to a non-production target. Record source identity, backup timestamp, restore target, migration state, row/schema checks, checksum or integrity validation, RPO/RTO measurement and independent reviewer. A backup listing alone is not a restore test.
- For every recorded D1 migration set, compare the actual migration ledger to source-controlled migrations; apply only missing migrations after review, backup, non-production rehearsal and explicit environment-specific approval. No production migration is authorized here.

### G02 exit criteria

All must pass: approved host exists and is reachable; runner identity and labels match; actual job assignment and completed steps are present; sentinel passes; logs and artifact are retrievable; full SHA/run/job/runner correlation is complete; evidence checksums verify; storage read/write test succeeds within least privilege; database inventory and backup/restore are verified; security review and independent acceptance are recorded. Any missing predicate means G02 remains FAIL/UNVERIFIED.

## 3. G03 — Reproducible LINGOforge execution

- LINGOforge is the only canonical build/test/orchestration/release execution authority. GitHub Actions may remain a separate diagnostic signal; it is not a substitute for Forge admission.
- Admit an isolated Linux/Docker worker with a non-root identity, pinned immutable OCI base-image digest, resource limits, clean workspace, no production secrets, controlled network and auditable worker lifecycle.
- Verify the exact repository checkout is clean and equals the approved full commit SHA. Verify Dockerfile, package lockfiles, dependency pins, toolchain versions and build arguments.
- Run the existing `scripts/forge-ci/run.sh` only on the admitted Forge host, with `CI_BASE_IMAGE` pinned to an immutable `@sha256:` digest and a unique run ID. Do not execute as root.
- Require three consecutive first-attempt clean runs against the same source SHA and same image digest. Each run must produce build logs, container logs, host metadata, test reports, exit codes, image identity and SHA256 manifest; independently recompute every checksum.
- Include unit, integration, negative/security, migration validation, export/round-trip, accessibility, platform compile and package checks as applicable. Separate skipped tests from passed tests.
- Container workload runs network-disabled and read-only unless an individually reviewed test requires a narrowly scoped network exception. No secrets are mounted into untrusted test code.
- Publish commit status only through a dedicated least-privilege status credential held outside the container, if separately approved. The reporter must post pending then success/failure for the exact SHA and must never turn an infrastructure failure into success.
- Record worker admission ID, host identity, run ID, source SHA, image digest, toolchain, commands, exit codes, artifact URIs, checksums and reviewer.

### G03 exit criteria

Three consecutive clean executions, identical pinned source/image identity, complete inspectable evidence, no unexplained skips, independent checksum verification, engineering/security review and recorded acceptance. A Dockerfile, shell syntax check, local reconstructed unit test or PR merge alone is insufficient.

## 4. G04 — Independent integration, security and operational acceptance

- Verify identity end-to-end: OIDC Authorization Code + PKCE where applicable, server-side authorization, tenant/resource isolation, token expiry/revocation, MFA for privileged actions and fail-closed behavior.
- Verify Cloudflare Access/JWT issuer, audience, signature, time and allowlist validation; test both allowed and denied identities. Client-supplied role/tenant claims must never grant access.
- Verify SAAAE approval digest binding, expiry, revocation, separation of duties, replay prevention, atomic single-use consumption, durable audit-before-side-effect, append-only integrity and restore.
- Verify payment/ledger controls in sandbox only: double-entry invariants, idempotency, signed webhooks, retry/outbox/DLQ, refunds/reversals, disputes, provider reconciliation and segregation of restricted credits from cash/stipend liabilities. No live money movement.
- Verify Cloudflare route inventory against deployed readback. Explain route precedence, 403/423 responses and Worker-version attribution using correlated logs; preserve existing routes and last-known-good versions.
- Verify R2/D1/Supabase/Firebase bindings against actual deployed environment metadata and successful health probes. Do not claim an integration active because a binding name exists.
- Run SAST, dependency/SCA, secret scanning, SBOM/provenance, API authorization tests, negative tests, abuse/rate-limit tests, privacy/retention review and independent penetration/security review as appropriate.
- Test restore and rollback for Worker versions, app builds, database backups, object storage and configuration. Record measured RPO/RTO; never advertise unmeasured failover.
- Verify observability, trace correlation, log redaction, sampling, retention, alerts, runbooks, incident severity and on-call escalation. LINGOtrace evidence must correlate trace/request, service, deployment, source SHA and incident.
- Verify accessibility, supported-device builds and store compliance per surface. Do not claim iOS, Android, LG webOS or ThinQ acceptance without actual target builds and device testing.
- Complete legal/privacy/accounting review for youth, education, payments, creator rights, marketing claims and regulated features before any commercial or public activation.

### G04 exit criteria

Named independent reviewers accept each system and surface against its own test matrix; findings are resolved or formally risk-accepted by an authorized owner; restore/rollback tests pass; audit and privacy evidence is retained; no critical unresolved security, data integrity or legal blocker remains.

## 5. G05 — Human authorization and release

G05 is not a technical green check. Each release authorization must identify:

- Exact repository and full source SHA.
- Exact product/scope, environment, resource IDs and target version.
- G01–G04 evidence bundle and independent reviewer approvals.
- Data migration, backup, rollback and recovery plan.
- Security/privacy/legal/accounting approvals applicable to the scope.
- Change window, monitoring, communications and stop conditions.
- Named human authorizer with authority, approval timestamp, expiry and audit reference.
- Explicit allowed actions and explicit exclusions.

No blanket authorization. Approval for staging does not authorize production. Approval for one product does not authorize another. A release expires when the source SHA, target, scope, risk or material dependency changes.

## 6. Restoration order and work packages

| Order | Work package | Dependencies | Completion evidence |
|---|---|---|---|
| R0 | Freeze and capture last-known-good; inventory all canonical repositories/resources | None | Timestamped baseline, resource IDs, SHAs, rollback references |
| R1 | Reconcile host, runner, storage, database and secret ownership | R0 | Resource inventory, access map, redacted diagnostics |
| R2 | Provision/restore approved Forge host and G02 runner | R1, owner/provider access | Host ID, hardening record, runner ID/labels, sentinel evidence |
| R3 | Restore R2/D1/Supabase/Firebase staging dependencies | R1, R2 where tests require | Read/write probes, migration ledger, backup/restore evidence |
| R4 | Execute G03 Forge CI three times | R2, R3 | Three correlated evidence bundles, immutable image digest |
| R5 | Complete G04 security/integration/restore review | R3, R4 | Independent acceptance, findings and risk dispositions |
| R6 | Prepare scoped G05 release request | R5 | Human approval tied to exact SHA/environment/scope |
| R7 | Execute separately authorized release and post-release verification | R6 | Deployment ID, health checks, rollback readiness, monitoring evidence |

Parallel work is allowed only when dependencies and shared-resource locks are explicit. Never parallelize destructive changes against the same resource.

## 7. Evidence manifest (one per execution/change)

Required fields:
- `schema_version`
- `work_package_id`, `gate`, `environment`
- `repository`, `branch`, `commit_sha`
- `host_resource_id`, `worker_id`, `runner_id`, `runner_name`, `runner_labels`
- `run_id`, `attempt`, `job_id`, `step_ids`
- `toolchain`, `base_image_digest`, `commands`
- `started_at_utc`, `completed_at_utc`, `exit_code`
- `log_uris`, `artifact_uris`, `artifact_sha256`, `checksum_verification`
- `resource_ids`, `migration_versions`, `backup_id`, `restore_test_id` where applicable
- `reviewer`, `acceptance_record`, `human_authorization_id` where applicable
- `rollback_target`, `exceptions`, `status`

Never include secret values or personal data in the manifest. Store evidence in the approved access-controlled evidence location and retain according to the approved schedule.

## 8. Stop conditions

Stop and preserve state if: resource identity is ambiguous; runner duplication is suspected; source SHA differs; host is shared with unrelated workloads; untrusted code could access secrets/host socket; backup is missing; migration drift is unexplained; R2/D1/DB access fails; production/staging credentials overlap; logs expose secrets/personal data; a provider permission or cost is unclear; a protected route or last-known-good would be changed; or a required independent reviewer is unavailable.

## 9. Current disposition

This document is a draft runbook added for review. It does not provision infrastructure, register a runner, restore a tunnel, alter R2/D1/Supabase/Firebase, execute a build, deploy a Worker, change a route, activate payments, pass a gate or authorize release. G02 remains FAIL/UNVERIFIED; G03–G05 remain locked until their exact evidence and approvals exist.


## 10. Fresh read-only provider snapshot (2026-12-17 UTC)

This snapshot was obtained after the initial draft and supersedes older inventory counts where they conflict. It is still a point-in-time read, not an operational acceptance.

### Cloudflare
- Account identity check returned one connected account for THE LINGO LEGACY.
- D1 list endpoint returned **seven** database resources:
  - `My-binding`
  - `asklingo-v2-staging-isolated-20261130`
  - `asklingo-v2-staging-20261122`
  - `lingo-game-engine-staging-20261107`
  - `lingo-loyalty-staging`
  - `world-engine-db`
  - `lingo-production`
- The seven-resource response must be reconciled against the older six-database inventory and actual Worker bindings. The resource name `My-binding` must not be presumed canonical or deleted.
- R2 bucket listing returned HTTP 403 with Cloudflare error 10042: **“Please enable R2 through the Cloudflare Dashboard.”** This proves the connected API path cannot currently list R2 buckets because R2 is not enabled for this account through the dashboard. It does not prove that a bucket exists or that a bucket policy is wrong. No subscription or billing change was made.
- Tunnel inventory returned `Legacy Loop` with status `inactive`. No connector restoration or tunnel configuration change was made.
- Worker script inventory returned 15 scripts, including `asklingo-v2-staging`, `lingo-execution-staging`, `lingo-liquidator-runtime-staging`, `lingo-saaae-staging`, `lingo-sentinel-staging`, `lingo-flagship-root`, `lingo-flagship-site-preview`, `lingo-resilience-gateway`, `lingo-studio-control-center-staging`, `lingo-unified-control-tower-preview`, `thelingolegacy-web` and `thelingolegacyv-5`. Script existence is not proof of active bindings, route correctness, healthy behavior or release acceptance.
- No Cloudflare resource was created, modified, deleted, enabled, deployed or billed during this read-only inventory.

### Supabase
- The connected project list returned one project in region `us-west-2`, database engine PostgreSQL 17, with project metadata status `ACTIVE_HEALTHY`.
- A separate project issue/check endpoint reported security, performance and health checks as unavailable because the associated project was hibernated.
- Read-only migration listing and table/schema inspection both failed with database connection timeouts.
- Therefore, **Supabase project metadata is visible, but database connectivity, schema, migrations, roles/RLS and restore posture remain UNVERIFIED**. Do not interpret `ACTIVE_HEALTHY` project metadata as successful database access.
- No migration, SQL write, project restore, pause, branch creation or schema mutation was performed.

### Updated recovery blockers
1. Obtain authorized confirmation whether R2 should be enabled and whether its current plan/cost is approved; then inventory the bucket before changing access.
2. Reconcile the seven live D1 resources with the canonical database registry, including the unexplained `My-binding` entry and actual Worker bindings.
3. Obtain an authorized Supabase database connectivity repair path; re-run read-only migration/schema/RLS inventory and a non-production restore rehearsal.
4. Keep the G02 host/runner blocker separate from the inactive tunnel and from GitHub-hosted Actions startup failures.
5. Re-run all provider reads immediately before any approved mutation; provider state may have changed since this snapshot.
