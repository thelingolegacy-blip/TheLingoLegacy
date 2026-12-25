# LINGO CODE

Status: architecture baseline proposed; implementation/deployment not verified.
Date: 2026-12-17. Work order: LCODE-WO-2026-001.

## Product definition

LINGO CODE is THE LINGO LEGACY's self-hosted platform for cloud development environments and AI coding agents, designed to run on infrastructure the organization controls. It standardizes development environments without forcing developers into a particular IDE, while emphasizing security, governance, reproducibility, and centralized infrastructure management.

LINGO CODE uses upstream Coder as its workspace control-plane foundation. Coder is an upstream dependency, not a replacement for LINGOforge and not the source of LINGO release authority.

## System boundaries

| System | Responsibility |
|---|---|
| LINGO WARP | Portfolio orchestration and dependency coordination |
| LINGOforge | Canonical engineering execution, automation, testing, artifact provenance, release orchestration and gate enforcement |
| LINGO CODE | Self-hosted developer workspaces, templates, developer access and isolated AI coding-agent environments |
| LINGO ID / SAAAE | Identity, authorization, default-deny policy, approvals and audit enforcement |
| LINGOtrace | Correlated diagnostics, incident evidence, trace/log collection and verification records |
| LINGOcloud | Governed infrastructure, storage and backup services |
| GitHub | Source control and reviewed change history only; not an execution or runner foundation |
| Coder | Upstream workspace control plane, CLI, workspace agents, Terraform provisioning and supported coding-agent capabilities |

Coder workspaces and agents may author changes and run isolated tests. They may not independently authorize production, bypass LINGOforge, change release gates, access production secrets by default, or promote artifacts.

## Reference architecture

1. Access edge: approved HTTPS ingress protected by the organization's identity-aware access layer. No public unauthenticated workspace endpoints.
2. Coder control plane: Coder server/API and dashboard in a dedicated isolated environment.
3. Control-plane database: dedicated PostgreSQL database for Coder state. Do not reuse LINGO product databases or Supabase application schemas. Require TLS, backups, restore tests and least-privilege credentials.
4. Provisioning plane: isolated Terraform provisioners with narrowly scoped infrastructure credentials. Provisioner credentials must not be exposed to developer workspaces.
5. Workspace compute: isolated Linux/Docker workspaces for the initial pilot. Kubernetes or VM backends require separate capacity, isolation and security review.
6. Workspace templates: versioned Terraform templates with pinned images, resource ceilings, non-root execution where supported, approved egress, ephemeral-by-default lifecycle and explicit persistent-volume exceptions.
7. Agent plane: AI agents operate in user-attributed isolated workspaces. Provider credentials remain in the control plane or approved secret broker, never in workspace images, repositories, shell history or browser bundles.
8. Evidence plane: LINGOtrace correlates user, workspace, task, commit, test run, artifact digest and approval identifiers.
9. Engineering authority: LINGOforge independently admits execution, verifies artifacts, enforces gates and owns release orchestration.

## Version and deployment policy

- Initial controlled evaluation: Coder stable v2.39.7 when no separate staging channel is available.
- Evaluate mainline v2.40.2 only in a separate staging environment. Confirm current release notes, breaking changes, signed artifact verification and rollback steps at execution time.
- Pin exact CLI, server/container image, Terraform provider, template modules, workspace base images and dependencies.
- Verify published SHA-256 checksums and upstream signatures/attestations before installation.
- Do not pipe an unreviewed remote installer directly into a privileged shell in production. Download, inspect, verify, then install through an approved LINGOforge-controlled process.
- Coder Desktop is optional client software; it does not replace the server deployment or CLI.

## Security baseline

- SSO through LINGO ID or approved OIDC integration; enforce MFA and group-based access.
- Default-deny workspace access and network egress. Explicitly allow required source, package, model and observability endpoints.
- Separate admin, workspace user, provisioner and agent identities.
- Use short-lived scoped credentials; prohibit shared administrator credentials.
- No production secrets in workspace environment variables, images, logs or persistent home directories.
- Dedicated Coder PostgreSQL database; encryption in transit and at rest; tested backups and restore.
- Workspace quotas, idle shutdown, lifecycle expiration and persistent storage policy.
- Audit workspace creation, access, template changes, provisioner actions, agent actions and administrative changes.
- Scan images and dependencies; pin digests; generate SBOMs where supported.
- Treat workspace-to-host and workspace-to-workspace traffic as untrusted; isolate tenants and workloads.
- Review Coder AGPL-3.0 licensing and Premium feature requirements before modifying/distributing a derivative or selecting licensed capabilities.

## Implementation work order

### WP0 — Preserve and inventory (P0)

Inventory host ownership, OS/architecture, Docker/runtime, storage, network zones, identity provider, DNS/ingress, backups and Coder deployment endpoints. Confirm the selected non-production host is distinct from the quarantined or unverified G02 runner. Record release hashes, signatures and license terms.

Exit evidence: inventory report, ownership record, risk register and version-selection record.

### WP1 — Control-plane staging (P0)

Provision a dedicated non-production Coder control plane through LINGOforge. Use dedicated PostgreSQL, TLS, authenticated ingress, OIDC/SSO, MFA, admin/user role separation, backups, restore test, health checks and logs. Pin server/CLI versions and verify artifacts.

Exit evidence: deployment manifest, verified image/binary digests, health probes, database connectivity proof, backup/restore report and access test. Separate staging infrastructure apply approval is required before provisioning.

### WP2 — Workspace template (P0)

Build a minimal Linux x64 template with pinned base image and dependencies. Isolate workspace compute in a non-production network. Apply non-root defaults, CPU/memory/disk quotas, idle shutdown, lifecycle expiry, cleanup and explicit egress allowlists. Keep provisioner credentials outside workspaces.

Exit evidence: template source, plan output, provision logs, policy verdicts, lifecycle test results and cleanup evidence.

### WP3 — Identity and agent governance (P0)

Integrate approved OIDC identity and group mapping. Define least-privilege roles for platform admin, developer, reviewer, agent and provisioner. Configure model/provider access only after governance and secret custody review. Ensure provider credentials remain in the control plane or approved secret broker. Prevent agents from changing protected governance state, production secrets, deployment credentials or release gates.

Exit evidence: role matrix, access-denial tests, agent trace, secret-leak tests, audit events and policy review.

### WP4 — LINGOforge and LINGOtrace integration (P0)

Register LINGO CODE as a subordinate workspace provider, not a release authority. Route accepted engineering verification through LINGOforge. Correlate workspace ID, user ID, task ID, repository, commit SHA, CI/run ID, test results and artifact digest in LINGOtrace. A Coder workspace is not G02 runner evidence unless the exact G02 admission and evidence chain independently passes.

Exit evidence: integration contract, correlation test, artifact manifest, audit export and independent review.

### WP5 — Developer experience (P1)

Verify VS Code Remote/SSH and one additional supported IDE path. Test terminal, port forwarding and file sync. Publish onboarding and recovery instructions. Evaluate Coder Desktop separately from CLI/server.

Exit evidence: compatibility matrix, onboarding guide, usability test and support runbook.

### WP6 — Hardening and operations (P0)

Threat-model control plane, provisioners, workspaces, agents, secrets, persistence and egress. Run vulnerability and image scans; pin dependencies; produce SBOM/provenance where supported. Test tenant isolation, privilege escalation denial, metadata-service access denial, network segmentation and cleanup. Establish patch cadence, monitoring, backup retention, incident response and rollback. Complete license review.

Exit evidence: security assessment, scan reports, SBOM, incident runbook, restore/rollback exercise and license review.

### WP7 — Acceptance (P0)

An independent reviewer validates every evidence item. Staging acceptance is separate from production authorization. Production readiness requires a separate change record, capacity review, operations owner and explicit human authorization.

## Acceptance checklist

- [ ] Host OS, architecture, Docker/runtime, network, storage and owner inventoried.
- [ ] Coder server and CLI versions pinned and cryptographically verified.
- [ ] Control plane reachable only through approved authenticated ingress.
- [ ] Dedicated PostgreSQL connection, TLS, backup and restore test pass.
- [ ] Admin and user roles are least-privileged; identity mapping verified.
- [ ] Workspace provisioned from a reviewed, pinned template.
- [ ] Workspace isolation, egress restrictions, quotas, idle shutdown and cleanup tested.
- [ ] Developer connects through at least two IDE/access methods.
- [ ] Agent credentials remain outside workspace images and are not exposed to workspace users.
- [ ] Agent actions attributable to a user and visible in audit evidence.
- [ ] Workspace changes flow through Git review and LINGOforge verification.
- [ ] LINGOtrace captures correlated workspace/task/test/artifact evidence.
- [ ] Security review, dependency scan, SBOM and operational runbooks complete.
- [ ] Independent reviewer records acceptance; production remains separately locked.

## Stop conditions and current blockers

Stop and report BLOCKED if host ownership, network boundaries, identity authority, database isolation, signing verification, backup/restore, agent secret custody or required approval is missing. Do not improvise infrastructure IDs, credentials, DNS records, project names or execution evidence.

Current blockers: no target host OS/architecture or verified host registration; no Coder deployment URL confirmed; no approved infrastructure provider/account/cluster selected for staging; no dedicated Coder PostgreSQL endpoint provisioned; no LINGO ID OIDC client configuration supplied for this service; no staging infrastructure apply approval recorded.

## Governance and release posture

DOCUMENTED / NOT DEPLOYED / NOT PRODUCTION-AUTHORIZED.

The canonical repository governance manifest records G02 as HOLD, G03 and G04 as LOCKED, G05 as LOCKED, and production deployments as BLOCKED. This work must not alter those values. Coder cannot substitute for missing G02 runner evidence or authorize production.

## Upstream references

- https://coder.com/docs
- https://coder.com/docs/install/plan/architecture
- https://coder.com/docs/coder-agents/getting-started
- https://coder.com/docs/reference/releases
- https://coder.com/downloads
- https://github.com/coder/coder
