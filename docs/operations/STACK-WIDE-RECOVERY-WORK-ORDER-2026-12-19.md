# Stack-Wide Recovery Work Order — 2026-12-19

## Status

**PROTECTED HOLD — NO PRODUCTION RELEASE AUTHORIZED**

This work order records the recovery sequence for the complete THE LINGO LEGACY technology stack. It does not change canonical gate status, certify a provider resource, authorize production deployment, or supersede the Forge manifest or G02 acceptance contract.

## Verified baseline

- Canonical repository: `thelingolegacy-blip/TheLingoLegacy`.
- Dedicated G02 runner required: `lingo-legacy-g02`.
- Required labels: `self-hosted`, `linux`, `x64`, `lingo-g02`.
- Two recently inspected GitHub Actions runs failed: `50409498860` and `50409498863`.
- Their job records had empty step lists; job log retrieval returned `BlobNotFound`.
- Hosted GitHub runners and hosted bootstrap canaries are not G02 evidence.
- Cloudflare Worker deployment and routes exist; resource bindings and route ownership still require reconciliation against the canonical architecture.
- Supabase project status was reported healthy, but table and migration inspection timed out; schema state remains unknown.
- Vercel has production-target deployment records. Reconcile these with the canonical Cloudflare-first hosting decision before any further promotion.
- Mobile source scaffolds do not establish signed, reproducible, store-ready iOS/Android builds.
- Render preview presence does not establish production service acceptance.

## Execution sequence

### W0 — Preserve and inventory
- Capture the exact main commit, branch protection/rules, workflow definitions, repository inventory, provider resource identifiers, current deployments, and available audit logs.
- Preserve failed run IDs, job IDs, API responses, timestamps, and retrieval errors.
- Do not overwrite or delete prior evidence.

### W1 — G02 runner restoration
- Verify authorized host ownership and administrative access.
- Inspect runner registration, service/daemon health, repository/organization Actions policy, labels, network reachability, and isolation controls.
- Admit only the dedicated `lingo-legacy-g02` Linux x64 runner with the exact required labels.
- Use a pinned, read-only, non-root, no-network diagnostic container for the acceptance lane where specified by the canonical contract.
- Execute a fresh sentinel only after runner eligibility is independently verified.
- Collect run/job/step/log/artifact records and verify checksums and cross-source correlation.
- Require an independent reviewer; no agent self-certification.

### W2 — G01 source and dependency integrity
- Inventory all in-scope repositories, default branches, commit SHAs, dependency lockfiles, SBOMs, build graph, source custody, and ownership.
- Resolve missing or ambiguous source authorities before accepting downstream builds.

### W3 — G03 integration and QA
- Execute each applicable department contract in the admitted Forge worker.
- Produce web, mobile, games, AI, backend, core, and CI/CD evidence bundles.
- Include negative tests, failure injection, accessibility, tenant isolation, and cross-service integration checks.

### W4 — G04 security and compliance
- Complete threat modeling, access review, secrets-boundary checks, dependency and artifact provenance review, privacy/data-flow review, and security test evidence.
- Validate backup/restore and rollback rehearsals separately; Worker rollback is not D1 restoration.

### W5 — G05 release authorization
- Bind the exact artifact digest, source SHA, target environment, release window, rollback target, and live probes.
- Require separate authenticated human approval and independent readback.
- Production remains blocked until every applicable predicate is proven.

## Change-control boundaries

- This branch is a reviewable recovery work order only.
- No production deployment, DNS or route mutation, secret rotation, database migration, data deletion, payment/settlement unlock, billing change, or user-facing feature activation is authorized by this document.
- Do not mark a gate PASS from missing, stale, inaccessible, or self-reported evidence.
- Record UNKNOWN separately from FAIL; both prevent acceptance where evidence is required.
- Any implementation change must be scoped to an isolated branch and reviewed before merge.

## Exit criteria

The work order is complete only when each applicable gate has an evidence manifest tied to the exact source and target, the independent reviewer records predicate-level results, and the authorized human release decision is recorded separately. Until then, the disposition remains **HOLD**.
