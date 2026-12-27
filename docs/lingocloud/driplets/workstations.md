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

## Local workforce dispatch (owner-authorized readiness exercise)

The source-level specialist design is preserved from [closed, unmerged PR #820](https://github.com/thelingolegacy-blip/TheLingoLegacy/pull/820). The dispatcher uses its 14 role IDs, its Q0–Q6 queue lanes, a proposed ELIZA coordination role, all nine DRIPLET profiles and 26 A–Z domains plus a SONIC-specific check. Leona, Lindsay, London and Dusse are preserved as named legacy profiles, without inventing permissions, assignments, deployed agent identities, or credentials.

`ops/driplets/workforce.py` implements an allowlisted, sequential, read-only source-evidence dispatcher. It does not execute source code, contact providers, install agents or run privileged jobs. Local dispatch concurrency is one; no claim of background/persistent or separately isolated agents. Every receipt distinguishes source-check results from deployment and runtime acceptance. An exact source SHA and a capture manifest with Git blob hashes are mandatory. A trusted operator creates the capture from repository file readbacks; the capture manifest is not an independently signed attestation.

```bash
python3 ops/driplets/workforce.py self-test
python3 ops/driplets/workforce.py plan
python3 ops/driplets/workforce.py run --snapshot /absolute/private/source-snapshot --sha <exact-40-character-sha> --receipt /absolute/private/new-receipt.json
```

The snapshot directory contains `manifest.json` with repository, source_sha, capture_method "GitHub file readback at exact ref", and files with id, path and blob_sha; each captured UTF-8 file is stored as its allowlisted task ID plus `.txt`. A missing or mismatched blob, missing expected source marker or identified defect is reported and prevents a zero exit status. The run creates a new receipt only; no overwrite. Never store credentials or private payloads in the source capture. This is read-only source inspection, not a full application test or release certificate.

Actual local evidence (Python 3.12.16, Node 24.24.0):
- Workstation self-tests: 16/16. Workforce dispatcher self-tests: 12/12.
- 27 actual work orders dispatched across 9 profiles and 14 specialist role identifiers: 27/27 Git blob readbacks verified; 26 source checks passed, 1 defect (duplicate validator declaration); no blocked source readbacks. Overall real run exit 1, intentionally not PASS.
- Baseline main `68282059798c1fc5b90017edcbcd87106a2f4424`; Node --check confirmed duplicate evidenceSchema declaration (exit 1). Existing recovery commit `f802ea90dfe2edd1e117a9ccdabe1409c4a77312` exact blob readback Node --check passed (exit 0); repair not integrated into main.
- Main configuration lacks D1 binding declaration; CLI explicitly reports runtime not verified; Worker has disabled billing source. Provider checks/actual execution remain separate.
- The source receipt contains actual role assignments, queue, source SHA, path, Git blob hash, SHA256 and findings; it does not contain source contents, secrets or provider credentials.
- No remote compute/agent activation, CI invocation, financial operation or production change. SentinelX reports zero connected hosts; FORGE remains provider-active/runtime-unverified. Independent review and G02 admission cannot be synthesized by these checks.
