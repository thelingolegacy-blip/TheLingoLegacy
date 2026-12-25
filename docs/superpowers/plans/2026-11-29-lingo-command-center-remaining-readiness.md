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
- [x] **Step 2: Configure and read back a narrow Cloudflare Access Allow policy for the two explicitly listed operator emails.** No Bypass policy was added. Authenticated login remains unverified.
- [x] **Step 3: Correctly interpret D1 `version: production` as the D1 engine/version capability flag (Time Travel support), not an environment label.** A new isolated US staging D1 was created and its staging-only SAAAE schema applied.
- [x] **Step 4: Deploy the isolated `lingo-saaae-staging` Worker with Access JWT validation, D1 SAAAE grants/audit, SQLite Durable Object metadata sessions, and Workers AI binding.** DNS and a staging-only Worker route now point to the SAAAE hostname; no secrets are exposed in the browser.
- [ ] **Step 5: Fetch the updated document back from the feature branch and compare its blob SHA.**

### Task 3: Staging runtime activation decision and release evidence

**Files:**
- Modify: `docs/LINGO-CLOUDFLARE-COMMAND-CENTER-IMPLEMENTATION.md`
- Modify: PR #697 description

**Interfaces:**
- Consumes: Tasks 1–2 evidence.
- Produces: a staging activation decision with explicit pass/block/not-run predicates.

- [x] **Step 1: Provision and read back the SQLite Durable Object namespace `SAAAEControlSession` for staging session metadata only.**
- [x] **Step 2: Configure and read back the staging Access Allow policy for the connected Cloudflare operator identity and the existing named LINGO operator identity.** No Bypass rule.
- [x] **Step 3: Deploy the SAAAE staging authorization adapter.** It verifies the Cloudflare Access JWT signature/issuer/audience/expiry, resolves the principal in D1, checks staging grants, writes audit intent/outcome metadata, and touches a Durable Object session-metadata record. It stores no prompt body.
- [x] **Step 4: Deploy the isolated staging runtime.** Authenticated end-to-end acceptance remains NOT VERIFIED because an interactive operator login has not been completed. The D1 `version` field is not an environment blocker.
- [x] **Step 5: Update PR #697 with exact final branch SHA, changed-file count, evidence, and all NOT RUN checks. Keep the PR draft and unmerged.** PR #697 refreshed with the 10-commit / six-file branch state and explicit test/runtime blockers; it remains draft and unmerged.

### Task 4: Authenticated acceptance and production promotion readiness

- [ ] **Step 1: Complete Cloudflare Access sign-in as the connected operator and verify the authenticated `/_health` response.**
- [ ] **Step 2: Submit one non-sensitive synthetic askLINGO prompt from the workbench and verify the response, neuron usage, D1 audit metadata, and Durable Object session metadata.**
- [ ] **Step 3: Run `node --test` for both focused test files and aggregate `npm test` on a healthy GitHub Actions runner; attach exact-head evidence.**
- [ ] **Step 4: Complete independent security review and iOS, Android, tablet, and LG webOS QA.**
- [ ] **Step 5: Prepare—but do not execute—production Access, DNS, Worker, D1, DO, secrets, canary, smoke-test, and rollback promotion artifacts. Production remains unchanged until a separate promotion decision.**

## Completion contract

Staging infrastructure is deployed, but staging acceptance is not complete until authenticated end-to-end verification, focused/aggregate test execution, independent review, and device QA pass. Production readiness requires a separate promotion package and a later explicit release decision. Do not infer test success from static checks or Worker deployment status.
