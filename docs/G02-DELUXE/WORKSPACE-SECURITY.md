# G02 DELUXE — Workspace and Execution Security Specification

**Version:** 1.0.0  
**Status:** Design contract; no image built, worker admitted, or workspace provisioned  
**Control-plane owner:** LINGOforge

## 1. Security objective

Treat every developer workspace as a potentially hostile workload. A workspace may execute untrusted source, dependency install scripts, build tools, test code, user-supplied archives, and AI-generated code. Isolation must be enforced by the LINGOforge host/supervisor boundary, not by frontend checks or container labels alone.

## 2. Workspace lifecycle

REQUESTED → VALIDATED → QUOTED → QUEUED → PROVISIONING → READY → ACTIVE → SUSPENDING → SUSPENDED → RESTORING → ACTIVE → ARCHIVED

Terminal/error states: FAILED, QUARANTINED, EXPIRED, CANCELLED.

Every transition records:
- workspace ID and tenant/project scope;
- prior and next state;
- actor identity and role;
- policy version;
- request/correlation/idempotency ID;
- LINGOforge execution/admission reference where applicable;
- timestamp and outcome;
- evidence reference for consequential state changes.

No UI may synthesize READY or ACTIVE. These states are read from the authoritative LINGOforge lifecycle receipt and reconciled against the workspace record.

## 3. Initial workspace profiles

These are logical profiles, not promises of available capacity.

| Profile | CPU | Memory | Disk | Maximum active duration | Intended use |
|---|---:|---:|---:|---:|---|
| starter-small | 1 vCPU | 1 GiB | 5 GiB | 60 min | Guided web/Python lessons |
| starter-medium | 2 vCPU | 2 GiB | 10 GiB | 90 min | Builds and test suites |

Before offering a profile, benchmark the actual host and enforce global, per-tenant, per-user and per-template concurrency caps. If the host cannot safely honor the profile, mark it unavailable. Do not silently overcommit.

## 4. Container baseline

- Pinned image by immutable digest, not floating tag.
- Non-root UID/GID.
- Read-only root filesystem where compatible.
- Explicit writable tmpfs and workspace volume only.
- No privileged mode.
- No host PID, IPC or network namespace.
- No Docker/container runtime socket mount.
- Drop all Linux capabilities; add only a documented, tested capability if unavoidable.
- seccomp and AppArmor/SELinux profile where supported.
- CPU, memory, PID, file-size, disk and wall-clock limits.
- Process count and open-file limits.
- Default-deny outbound network; explicit hostname/port allowlist for package registries and required services.
- No cloud instance metadata access.
- No ambient host credentials or shared service-account keys.
- No production data or production credentials.
- Ephemeral credentials with narrow scope and short expiry.
- Workspace volume separated per tenant/workspace; encryption at rest where supported.
- Secure deletion/cryptographic key destruction policy for expired workspace data.
- Supervisor must kill the entire cgroup/process tree on expiry, cancellation, revocation or quarantine.

## 5. Reference Dockerfile

This is an illustrative base for a web learning workspace. It must be rebuilt, scanned, pinned by digest, and admitted by LINGOforge before use. It is not an executable production image or a replacement for the canonical worker image.

```dockerfile
FROM node:22-bookworm-slim

ENV NODE_ENV=development
ENV HOME=/home/dev
WORKDIR /workspace

RUN groupadd --gid 10001 dev \
 && useradd --uid 10001 --gid 10001 --create-home --shell /usr/sbin/nologin dev \
 && mkdir -p /workspace /tmp/dev \
 && chown -R 10001:10001 /workspace /home/dev /tmp/dev

USER 10001:10001
EXPOSE 3000
CMD ["sh", "-lc", "sleep infinity"]
```

Runtime must override default command with a bounded supervisor-managed process. The example intentionally does not install Docker, sudo, SSH daemon, cloud CLI credentials, or privileged tooling.

## 6. Network policy

Default egress deny. Any exception must specify:
- destination hostname or service identity;
- port and protocol;
- purpose;
- tenant/template scope;
- rate/byte limit;
- expiry;
- logging/redaction policy;
- approver and policy version.

Block private network ranges, loopback, link-local, metadata endpoints, control-plane endpoints, internal DNS zones and all production management APIs unless a separate reviewed service identity explicitly authorizes a narrowly scoped route. Revalidate DNS after resolution to prevent rebinding and IP-literal bypass.

Workspace preview must be proxied through an authenticated gateway. Do not expose raw container ports or arbitrary hostnames. Preview access uses short-lived signed grants bound to workspace, developer, tenant, port and expiry.

## 7. Storage and source handling

- Source checkout is read-only by default; edits are written to an isolated workspace branch or working copy.
- No shared mutable cache across tenants unless cache keys include immutable toolchain and dependency digests and the cache is safe for cross-tenant reuse.
- Archive extraction rejects absolute paths, traversal, symlinks, hardlinks, device files, oversized entries, zip bombs and duplicate normalized paths.
- Enforce total extracted bytes, file count, path length and nesting limits.
- Scan dependencies and artifacts before publication or sharing.
- Never mount the host home directory, Docker socket, cloud credentials, SSH agent, or production secret directory.
- Snapshot manifests record file inventory, owner, source SHA, image digest, dependency lock digest, timestamp and snapshot checksum.

## 8. Workspace lifecycle and cost controls

- Provision only after identity, membership, entitlement, quota, budget, template approval and worker capacity checks.
- Reserve resource budget before dispatch; reconcile actual CPU/memory/disk/runtime usage afterward.
- Idle timeout is 15 minutes by default; user warning at 5 minutes before suspension.
- Hard session cap follows approved profile.
- Suspend releases compute and preserves only quota-approved storage.
- Expire old snapshots by documented retention schedule.
- Per-user concurrency starts at one active workspace; organization caps are explicit.
- No always-on workspace in FREE tier.
- No workspace starts if budget/usage ledger is unavailable.
- If quota or cost cannot be calculated, fail closed.

## 9. LINGOforge worker contract

The application may submit a job request only through a discovered, documented and approved LINGOforge interface. The interface must validate:
- authenticated caller service identity;
- tenant, project and workspace scope;
- allowed template/image digest;
- source commit SHA;
- requested resource profile;
- network policy;
- expiry and lease;
- approval references;
- idempotency key;
- cost reservation;
- policy version.

The worker returns an authenticated receipt with execution ID, admitted worker identity, image digest, source SHA, start/end timestamps, exit status, resource measurements, log references, artifact manifest, checksums, and revocation/supersession state.

No LINGOforge endpoint, CLI command, worker ID, registry or signature format may be invented. Missing interface details are an explicit blocker.

## 10. Required abuse and failure tests

- Cross-tenant workspace ID enumeration.
- Workspace path traversal and symlink escape.
- Container escape hardening review.
- CPU/memory/PID/disk exhaustion.
- Fork bomb and process-tree cleanup.
- Network access to metadata/private/loopback/control-plane endpoints.
- DNS rebinding and IP literal bypass.
- Preview token replay and expiry.
- Stale worker lease and worker restart.
- Revoked developer during active session.
- Quota reservation race under concurrent requests.
- Duplicate provisioning request with same idempotency key.
- Host/supervisor restart during provisioning and teardown.
- Artifact upload interrupted or checksum mismatch.
- Snapshot restore from corrupted or cross-tenant data.
- Log redaction and secret canary scan.
- Budget service outage and cost cap enforcement.

All tests must execute on admitted LINGOforge test infrastructure before workspace security acceptance.

## 11. Workspace acceptance checklist

- [ ] Host OS, kernel, cgroup and container runtime inventory reviewed.
- [ ] Worker image pinned by digest and SBOM attached.
- [ ] Non-root and no-privilege controls verified.
- [ ] No Docker socket or host credential exposure.
- [ ] CPU, memory, PID, disk and wall-clock limits measured.
- [ ] Network deny-by-default and egress allowlist tested.
- [ ] Cross-tenant volume and cache isolation tested.
- [ ] Preview gateway authentication tested.
- [ ] Lease expiry, revocation and teardown tested.
- [ ] Snapshot and restore integrity tested.
- [ ] Cost reservation and reconciliation tested.
- [ ] Independent security review accepted.
- [ ] Exact candidate SHA, image digest, worker ID, run ID and evidence manifest recorded.

A Docker build or container starting successfully is not workspace security acceptance and does not clear G02.
