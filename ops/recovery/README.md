# LINGO Legacy Recovery Foundation

**Mode:** isolated recovery branch; fail-closed; no production mutation.

This directory provides a controlled recovery bridge for CI/runner diagnostics, evidence acceptance, and cleanup triage. It is intentionally separate from application code and does not deploy, activate, merge, reset, or delete production resources.

## Recovery checkpoints

1. **C0 — Source identity:** record repository, branch, full commit SHA, workflow run ID, and job ID.
2. **C1 — Dispatch:** job is assigned to the intended runner; `runner_id > 0`, runner name is populated, and runner group/labels match policy.
3. **C2 — Execution:** at least one real step executes and emits `RUNNER_EXECUTION_SENTINEL=PASS`.
4. **C3 — Evidence:** logs are retrievable and a non-empty artifact is attached to the same run/attempt/SHA.
5. **C4 — Independent verification:** an operator verifies source/run/job/attempt/SHA correlation and the artifact contents.
6. **C5 — Public reachability:** an independent external client verifies apex and www responses and redirect behavior.
7. **C6 — Authorization:** only after C0–C5 pass may a separately approved promotion plan be considered. This repository workflow never performs promotion.

A missing field, API error, queued job, zero runner ID, empty steps, missing log, missing artifact, SHA mismatch, or unknown state is **BLOCKED**, never PASS.

## Read-only incident collector

`incident_collector.py` gathers a specific Actions run, attempt, job, runner assignment, step summary, job logs, and run-associated artifact metadata using GitHub GET requests only. Supply a least-privilege read-only `GITHUB_TOKEN`; never use a deployment-capable credential for this task.

Example:

```bash
GITHUB_TOKEN=<read-only-token> python3 ops/recovery/incident_collector.py \
  --repository thelingolegacy-blip/TheLingoLegacy \
  --run-id <run-id> --attempt <attempt> --job-id <job-id> \
  --commit-sha <full-40-character-sha> --output incident-report.json
```

Collector outcomes are diagnostic classifications, not gate acceptance:
- `BLOCKED`: request invalid, run/job missing, metadata inaccessible, or identity/attempt/SHA inconsistent.
- `RUNNER_UNASSIGNED`: job is queued without a runner assignment.
- `EXECUTION_UNVERIFIED`: runner assigned but no executed step is evidenced.
- `EVIDENCE_INCOMPLETE`: execution exists but logs or run-associated artifact metadata are missing/inaccessible.
- `EVIDENCE_VERIFIED`: run/job identity correlates and non-empty logs plus run-associated artifact metadata are available.

The report always leaves G02, promotion, and activation blocked; LKG protected; independent verification false; and repair authorization false. Artifact metadata alone is not artifact-content verification. This collector does not change production routing, trigger workflows, repair source, or authorize a patch. Use `checkpoint_gate.py` and the existing independent acceptance process separately.

## Trigger behavior

`.github/workflows/recovery-foundation.yml` is a diagnostic pipeline. It can validate the evidence-gate code and archive a diagnostic report. It has no deployment credentials, does not mutate DNS/Cloudflare/Firebase/AWS, does not merge pull requests, and does not install/register a runner. A successful diagnostic workflow is not evidence that G02 has passed.

## Cleanup / “trash chute”

Use `quarantine-manifest.json` to record candidate stale resources and their evidence. The manifest is an inventory, not an instruction to delete. Capture owner, exact resource ID/path, dependency scan, last-seen timestamp, backup/export hash, and rollback method before approving retirement. Prefer disable/quarantine, observe, then separately authorize deletion. Never delete a runner registration, workflow, DNS record, Worker route, artifact, or deployment merely because it looks duplicated.

## Operator commands

```bash
python3 ops/recovery/checkpoint_gate.py --evidence ops/recovery/evidence-template.json --expected-sha <full-40-char-sha>
python3 -m unittest discover -s ops/recovery/tests -v
```

The evidence template is deliberately incomplete and must fail closed. Do not replace missing telemetry with guessed values.

## Current known blocker

The latest recorded G02 job was queued with `runner_id=0`, empty `runner_name`, no runner group, and `steps=[]`. The hosted sidecar CI job also failed before step initialization. These facts demonstrate unassigned jobs, but do not conclusively identify why dispatch failed. An authorized repository/org administrator and host operator must inspect runner availability, service polling, group access, and Actions policy.

## Destructive-operation containment

The runner bootstrap has been hardened to remove only its local temporary `.env` file automatically. It no longer issues a broad DELETE across every registration matching the runner name. Runner registration removal, host reboot, service restart, DNS/Worker retirement, and artifact deletion require exact target identity plus separate operator approval. The quarantine manifest remains inventory-only. This is intentional: preserve forensic evidence and avoid deleting an active or unrelated resource during recovery.


## Signed authorization envelope (proposed)

The unified C0–C6 evaluator now requires an externally verified approval flag for C6. The proposed verifier is `ops/recovery/verify_approval.py`; the schema is `ops/recovery/schema/lingo-approval-v1.schema.json`.

The signer must keep its private key offline. Supply the verifier's public-key path, approver identity, key ID, and nonce-registry path only from protected operator configuration. Never take these values from a pull-request-controlled workflow input. The approval envelope is bound to one full commit SHA and one action, has an expiry window no longer than 24 hours, and must be signed over canonical JSON excluding the `signature_base64` field. After signature verification, the verifier atomically consumes the nonce using exclusive file creation in a pre-existing protected registry directory. A repeated nonce is rejected. The registry must be durable and shared by every verifier that accepts the same approval; a host-local registry is not sufficient for a multi-host release system.

Example invocation (paths and identities below are placeholders and must come from trusted operator configuration):

```bash
python ops/recovery/unified_gate.py \
  --evidence /secure/evidence.json \
  --expected-sha <full-40-character-sha> \
  --action release \
  --approval-envelope /secure/approval.json \
  --trusted-approval-public-key /etc/lingo/trust/release-approval-public.pem \
  --trusted-approver <allowlisted-approver-identity> \
  --trusted-key-id <pinned-key-id>
```

Without the full trusted verifier configuration, authorization remains BLOCKED. The nonce registry directory must already exist, must not be a symlink, must not be group/world writable, and must be durable/shared across all verifiers accepting the same approvals. Atomic file creation prevents duplicate consumption only among processes sharing that registry filesystem; it is not a distributed ledger. This path has not yet been executed or certified in CI. It does not bypass the canonical runner contract, evidence verification, or the production lock.


## G02 three-run acceptance implementation (P01–P09)

ops/recovery/g02_acceptance.py is the sequence-level acceptance authority. It is separate from the single-envelope C0–C6 evaluator: one green diagnostic workflow or one passing evidence envelope cannot satisfy G02. Acceptance requires exactly three distinct, consecutive remote runs against the same repository, branch, and full commit SHA.

### Required evidence per run

- Exact repository, branch, full 40-character commit SHA, workflow run ID, attempt, job ID, and workflow head SHA.
- Completed successful workflow and actual successful step records, including sentinel exit code 0 and a source reference for sentinel output.
- Canonical runner ID, exact name lingo-legacy-g02, runner group, labels self-hosted, linux, x64, lingo-g02, and a 64-character environment fingerprint.
- Actual downloaded, non-empty workflow-log ZIP and artifact ZIP bytes; SHA-256 is recomputed from those bytes. Each artifact is correlated to run ID, attempt, and exact commit SHA.
- A signed canonical JSON verification manifest, independently produced by a trusted verifier whose identity differs from the evidence producer. The v2 candidate signature binds LIVE/TEST mode, source repository/branch/SHA, sequence ID/position/predecessor, run/attempt/job, execution window, complete step/sentinel record, runner identity, labels, environment fingerprint, log hash, and artifact ID/hash index.
- A shared sequence ID, positions 1–3, predecessor links, and strictly increasing non-overlapping UTC execution timestamps.

The environment fingerprint must be generated from the canonical runner under the approved fingerprint procedure and independently attested in the signed manifest. A self-reported hash-shaped string is not proof. The verifier public key and expected verifier identity must be pinned out of band, not supplied by the evidence producer or pull request.

### Retrieve actual GitHub evidence

The retrieval adapter downloads run metadata, job/step records, complete workflow logs, and artifact ZIPs. It hashes the exact downloaded ZIP bytes and retains source references and run/attempt/commit correlation fields. Private repositories require a GitHub token with minimum Actions read access through the GITHUB_TOKEN environment variable; never place credentials in evidence JSON or command-line arguments. Downloads are HTTPS-only, restricted to approved GitHub hosts, bounded in size, and retained without extraction so hashes cover the exact downloaded bytes.

Example collector call from a trusted operator environment:

    from pathlib import Path
    import os
    from ops.recovery.g02_acceptance import retrieve_github_run

    retrieved = retrieve_github_run(
        "thelingolegacy-blip/TheLingoLegacy",
        run_id=123456789,
        artifact_dir=Path("/secure/g02-evidence/run-123456789"),
        token=os.environ.get("GITHUB_TOKEN"),
    )

Reconcile returned run metadata and job records with runner-host telemetry before assembling the complete evidence record. GitHub job metadata alone does not establish the environment fingerprint or independent verification. Missing, expired, empty, inaccessible, or mismatched artifacts reject the run.

### Signed verification manifest

The independent verifier signs canonical UTF-8 JSON using OpenSSL-compatible SHA-256 signing. The detached signature is base64-encoded in the run record. The manifest includes verifier identity, UTC verification time, status, run ID, attempt, job ID, exact commit SHA, canonical runner identity and fingerprint, sentinel result, log hash, and ordered artifact ID/hash index. The verifier public key and expected identity are protected configuration. The signing private key remains outside the repository and runner.

The proposed v2 contract retains the prior schema file unchanged for historical records. New evidence must validate against `schema/g02-acceptance-v2.schema.json` and use a signed `lingo.g02-verification.v2` manifest. Missing mode or signatures from the previous format cannot qualify for live acceptance; do not relabel historical evidence. The verifier timestamp must not precede execution completion. TEST manifests use disposable keys and must never qualify for LIVE, even if the unsigned envelope is relabeled. No real verifier key is generated or configured by this source change.

### Sequence evaluation and machine-readable report

    python -m ops.recovery.g02_acceptance --sequence /secure/g02-evidence/three-runs.json --expected-sha FULL_SHA --repository thelingolegacy-blip/TheLingoLegacy --branch APPROVED_BRANCH --sequence-id UNIQUE_SEQUENCE_ID --trusted-verifier INDEPENDENT_VERIFIER --verifier-public-key /etc/lingo/trust/g02-verifier-public.pem --report /secure/g02-evidence/g02-acceptance-report.json

The JSON report contains the three run outcomes, timestamps, runner identity, environment fingerprint, recomputed byte hashes, signed-manifest references, errors, and evidence index. Default mode is LIVE; exit code 0 means the LIVE three-run evidence protocol passed. Explicit `--evidence-mode TEST` returns TEST_PASS for valid synthetic test data with live_evidence_eligible=false and a nonzero CLI exit code; blocked evidence also exits 1; invalid invocation exits 2. No TEST result may be used as LIVE evidence. Even a PASS report sets production_release_authorized to false. Human independent acceptance and separate explicit release authorization remain mandatory.

Run the full recovery suite with:

    python -m unittest discover -s ops/recovery/tests -v

Regression tests generate disposable keys and real ZIP payloads and exercise missing, failed, duplicate, substituted, corrupted, out-of-order, wrong-runner, fingerprint-drift, and invalid-signature cases. Test keys are not production trust keys.

**Control boundary:** this implementation does not enable currently guarded workflows, register or restart runners, alter billing or Actions policy, merge to main, deploy, or release production. G02 remains HOLD until three real qualifying remote executions are collected and independently accepted. Production remains BLOCKED.


The three runs must also belong to the same workflow ID and have consecutive workflow run numbers with no intervening run. Each qualifying run must be a fresh attempt 1; rerunning a prior workflow run does not count as a new qualifying execution. These values are bound into the independently signed manifest and the final evidence index.


GitHub's signed artifact/log downloads may redirect to GitHub-controlled Azure Blob Storage. The collector validates every HTTPS redirect target, permits only the documented GitHub hosts and the Azure Blob Storage suffix, strips authorization when crossing hosts, and rejects incomplete first-page job/artifact listings rather than silently omitting evidence.
