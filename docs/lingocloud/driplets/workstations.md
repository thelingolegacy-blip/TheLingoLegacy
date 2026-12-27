# THE LIQUIDATORS — department workstation configuration

**Scope:** source-controlled offline workstation profiles, not provider infrastructure or a runtime admission decision. The registry remains the authority for DRIPLET provider state. No new spending. Two-Site Lock. PROTECTED HOLD.

The existing FORGE DRIPLET 001 (technical hostname `lingoforge-linux-x64-01`) is the sole provider-active instance; actual guest service, runner admission, and isolation remain unverified. Eight other DRIPLETS are planned. Keep the FORGE machine dedicated to reviewed build work, not general departmental execution, credentials, media render, or production services.

## Departments and accountability

The proposed primary A–Z assignment covers every domain in the existing [Master A–Z Enterprise Completion Register](../../governance/LINGO-MASTER-A-Z-ENTERPRISE-COMPLETION-REGISTER.md). Multiple stations may collaborate, but every domain has a single proposed primary station. Named department owners and independent reviewers must be recorded before operations.

| DRIPLET | Role | Primary domains | Runtime prerequisite |
| --- | --- | --- | --- |
| 001 FORGE | Engineering, CI/CD, queue coordination, quality, web/mobile | B C F J Q T W | G02 trusted and isolated runner |
| 002 RAZOR | Identity, security, privacy | I S | Separate scoped identity and review |
| 003 ELIZA | Agents, knowledge, command | E K N | Bounded tools and operator review |
| 004 TRACE | Monitoring, evidence, independent assurance | M Z | Independent evidence authority |
| 005 SONIC | Audio production, rights and media collaboration | collaborator V | Studio asset rights and playback evidence |
| 006 ARCADE | Product registry, gameplay and UX | P U | Virtual credits only, no commerce |
| 007 VISION | Film/image and device media QA | V | Rights, age-boundary and playback acceptance |
| 008 VAULT | Data/storage and payment-test coordination | D L X | Synthetic data, approved isolation and restore |
| 009 SOVEREIGN | Architecture, governance, edge, reliability, release and business | A G H O R Y | Named human release authority and verified gates |

## Run locally with Python 3.10+

From repository root, with a private, empty/scratch location under an existing parent:

```bash
python3 ops/driplets/workstations.py self-test
python3 ops/driplets/workstations.py plan
python3 ops/driplets/workstations.py init --root "$HOME/lingo-workstation-preview"
python3 ops/driplets/workstations.py status --root "$HOME/lingo-workstation-preview"
```

The initializer creates nine metadata-only profiles and inbox/evidence/outbox directories, permissions 0700 and 0600. It makes no network request, installs nothing, starts no process, grants no credentials, and never dispatches CI or changes deployment status. Re-running the identical operation verifies existing configuration rather than rewriting it. Existing unknown content, changed metadata, unsafe paths, symlinks, nonzero spend and changed registry gate state fail closed. This is not a hardened multi-user filesystem security boundary; same-user role access is possible. Run only in a trusted, private, disposable workspace. No actual work items or credentials belong here before runtime admission.

For a **FORGE-only offline profile**, use a fresh root and `--profile forge` consistently for plan/init/status. This does not admit the runner, and it is not a substitute for the host-security procedure. Never initialize unrelated actual departmental workloads on the dedicated runner.

## Execution admission order

1. Confirm control-plane owner, existing VM identity and live guest access. Enroll only that existing host in an approved management tool (no duplicate VM or broad admin token); verify handshake and capabilities. Do not commit enrollment codes.
2. Verify OS/architecture, service and disk/RAM health, recovery access, SSH boundary and egress. Do not change network security before the operator has a verified recovery path.
3. Reconcile canonical runner registration and label contract against GitHub inventory. Follow the [public-repository execution hold](../../security/PUBLIC-REPO-G02-EXECUTION-HOLD.md); do not register/enable a persistent privileged runner for untrusted public workflows. Review private control-plane membership and execution isolation before any approved sentinel.
4. Capture three qualifying exact-SHA execution bundles per DRIPSHIELD policy; LINGOtrace independent verification, signed admission and no live secrets. Do not treat successful local tests as G02.
5. Admit department runtimes separately, assign actual named owner and least-privilege identity, register evidence, bind queue and resource quotas. Keep other DRIPLETS planned unless new infrastructure is separately cost-approved.
6. Finish Identity Pilot → THE LINGO LEGACY Web → LINGO Enterprise; test each portfolio/device track separately. Require source, runtime, evidence, independent acceptance, scope-specific human release decision, rollback and monitoring.

## Reversal

No remote state is written by this tool. For an unused local preview, archive or remove the exact scratch root after inspecting the contents; the script never deletes any data itself. A partial initialization intentionally does not repair itself or overwrite existing directories; inspect and use a new empty root after resolving the issue.

## Verification

Python 3.12.16, local synthetic filesystem: 16/16 self-tests, all-profile initialization and status (9 configured, 0 admitted). These are local workstation configuration tests only. Provider admission, CI, actual host isolation, OS service setup, production release, and independent review remain unverified.
