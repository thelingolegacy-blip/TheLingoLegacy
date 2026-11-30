# LINGO Command Center Remaining Staging Readiness Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Finish all safely executable pre-activation work for the integrated LINGO Command Center, prove the local workbench contract, and record the exact security and infrastructure blockers preventing a staging runtime.

**Architecture:** Continue on the existing isolated Core feature branch and existing PR #697. Preserve the local-only UI and disabled askLINGO scaffold. Use read-only Cloudflare inspection and repository tests; do not create new Cloudflare resources or expose a new route while the SAAAE app policy and D1 environment metadata remain unresolved.

**Tech Stack:** Node.js built-in test runner, existing GitHub branch/PR workflow, Cloudflare Workers/D1/Access read-only APIs.

**Spec:** `docs/LINGO-CLOUDFLARE-COMMAND-CENTER-IMPLEMENTATION.md`; `docs/security/SAAAE-FOUNDATION-v1.md`.

## Global Constraints
- Work only on `feat/cloudflare-command-center-staging-2026-11-29`; do not write to `main`.
- Production Worker `thelingolegacyv-5`, apex/www routes, DNS, secrets, data, and release gates remain untouched.
- No Cloudflare writes, Worker deployments, Access policy changes, database writes/migrations, Durable Object namespace creation, paid service, or provider invocation.
- SAAAE is default deny; an empty Access policy list is not permission to bypass or loosen protection.
- No chat body persistence or live inference until identity, authorization, data retention, provider, and cost controls are independently accepted.
- Report test execution only when exact commands and output are available.

## Review Focus
- Access policy coverage: staging privileged executor has zero application policies; do not mistake an Access application object for an effective allow policy.
- Preview surface exposure: Studio Worker has workers.dev and preview URLs enabled; confirm the account-level All Workers Access policy covers those preview URLs.
- D1 environment mismatch: named staging database metadata reports `version: production`; do not infer the database's environment from its name or schema alone.
- Identity/authorization gap: Firebase token verification establishes identity only; it does not establish SAAAE role, tenant, project, or operation authorization.
- Test provenance: GitHub Actions startup failures and a source-level read-back do not constitute execution of Node tests.

---

### Task 1: Exact-head local workbench validation

**Files:**
- Read: `studio/lingo-ai/index.html`
- Read: `scripts/tests/lingo-ai-workbench.test.mjs`
- Read: `package.json`

**Interfaces:**
- Consumes: current feature-branch versions of the UI and Node test.
- Produces: exact-head test evidence or a clearly recorded execution blocker.

- [ ] **Step 1: Fetch the three files from the exact PR head and record their blob SHAs.**
- [ ] **Step 2: Run `node --test scripts/tests/lingo-ai-workbench.test.mjs` in a Node 20+ environment.**
- [ ] **Step 3: If a local runtime is available, run `npm run test:workbench`; do not claim the aggregate suite from the focused test.**
- [ ] **Step 4: Record the exact command, runtime version, and result; if execution is unavailable, mark NOT RUN and do not substitute static inspection.**

### Task 2: Cloudflare Access and D1 staging-boundary evidence

**Files:**
- Modify: `docs/LINGO-CLOUDFLARE-COMMAND-CENTER-IMPLEMENTATION.md`

**Interfaces:**
- Consumes: Cloudflare account Access application and policy inventory, Worker settings, D1 metadata/schema inspection.
- Produces: current evidence labels and precise blockers for staging activation.

- [ ] **Step 1: Verify the Studio preview Worker is covered by the account-level All Workers Access application and its current allow policies.**
- [ ] **Step 2: Record the SAAAE staging privileged executor's empty policy list as BLOCKED / default-deny; do not add a policy.**
- [ ] **Step 3: Record that the named askLINGO D1 schema has SAAAE tables, but its `version: production` metadata is unresolved; do not read application rows or write data.**
- [ ] **Step 4: Verify askLINGO staging remains disabled, has no route or workers.dev subdomain, and exposes no secrets in the binding inventory.**
- [ ] **Step 5: Fetch the updated document back from the feature branch and compare its blob SHA.**

### Task 3: Staging runtime activation decision and release evidence

**Files:**
- Modify: `docs/LINGO-CLOUDFLARE-COMMAND-CENTER-IMPLEMENTATION.md`
- Modify: PR #697 description

**Interfaces:**
- Consumes: Tasks 1–2 evidence.
- Produces: a staging activation decision with explicit pass/block/not-run predicates.

- [x] **Step 1: Confirm no Durable Object namespace is provisioned.** Account namespace list returned empty.
- [x] **Step 2: Confirm no server-side Access policy is attached to the SAAAE privileged executor application.** Zero app policies returned; Access deny-by-default confirmed in official documentation.
- [x] **Step 3: Confirm no identity-to-SAAAE authorization adapter, durable audit intent/outcome adapter, or session-retention approval is evidenced as deployed for askLINGO staging.** Current staging source is only a health scaffold; no such bindings or secrets exist.
- [x] **Step 4: Mark runtime activation BLOCKED until the account owner resolves D1 environment ownership, SAAAE policy, identity and session requirements, and approves a reviewed isolated Durable Object migration/deployment.** Recorded in Section 11 of the implementation contract.
- [x] **Step 5: Update PR #697 with exact final branch SHA, changed-file count, evidence, and all NOT RUN checks. Keep the PR draft and unmerged.** PR #697 refreshed with the 10-commit / six-file branch state and explicit test/runtime blockers; it remains draft and unmerged.

## Completion contract

The plan is complete only when the focused Node test has actually run and passed, or is explicitly recorded NOT RUN with reason; the latest Cloudflare access/D1/Worker evidence is committed; and PR #697 records the precise staging activation blockers. This plan does not authorize a Cloudflare mutation or deployment.
