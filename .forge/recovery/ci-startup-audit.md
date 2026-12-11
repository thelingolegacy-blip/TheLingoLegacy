# CI Startup Admission Audit

**Disposition: OPEN — CI startup failures remain an admission-layer blocker.**  
**G02: HOLD.** This tracker does not infer that a hosted runner pass clears the dedicated G02 runner requirement.

## Known baseline

Previously observed exact-commit workflow runs concluded `startup_failure` before executable jobs/steps. Preserve the original run IDs and their API evidence in the central blocker register. Do not overwrite failures with a later successful diagnostic.

## Investigation sequence

1. Record repository, workflow file/name, event, ref, exact SHA, run ID/attempt and timestamp.
2. Inspect run and job API responses; determine whether a job was instantiated.
3. For G02, verify the assigned runner ID/name and canonical labels `self-hosted, linux, x64, lingo-g02`. Expected name: `lingo-legacy-g02`.
4. Inspect runner group access, repository access, service/daemon state, registration, network egress, disk/memory, Actions policy and admission restrictions.
5. Capture numeric job ID, step list, sentinel, redacted logs and artifact metadata.
6. Download artifacts and hash actual bytes; correlate every identifier with the same run and commit.
7. Make one hypothesis-driven repair on an isolated branch; retain pre-repair evidence.
8. Obtain independent review. No self-acceptance.

## Hosted baseline boundary

The `forge-bootstrap.yml` workflow uses GitHub-hosted Ubuntu solely to validate repository/toolchain bootstrap and emit diagnostic evidence. It is explicitly **not** a substitute for, or acceptance evidence for, the dedicated G02 runner. It does not inspect, print, or require production secrets.

## Current exit criteria

- Three consecutive clean bootstrap baseline runs, attempt 1, with no retries.
- A separate successful G02 run on the canonical self-hosted runner, satisfying every predicate in `docs/G02-ACCEPTANCE-CONTRACT.md`.
- Numeric job ID, instantiated steps, successful sentinel, retrievable logs, downloadable evidence artifact and independently verified SHA-256.
- Independent reviewer records all predicate results.
- Explicit authorized human acceptance before any G02 state change.

No workflow in this scaffold can automatically change G02 from HOLD or authorize production.
