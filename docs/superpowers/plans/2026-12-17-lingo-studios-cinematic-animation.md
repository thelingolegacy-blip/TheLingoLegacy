# LINGO Studios Cinematic Animation Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Integrate Cinematic Video Generator as a governed optional animation-shot provider inside LINGO Studios, with local fallbacks and strict rights, cost, QC and human-approval controls.

**Architecture:** LINGO Studios owns creative briefs, shot records, equipment selection, rights, review and handoff. A narrow Flow provider adapter reads live capabilities and submits only individually authorized shots; it does not own studio workflow or release authority. LINGOforge remains the canonical engineering and release execution platform.

**Tech Stack:** Existing LINGO Studios application stack (must be confirmed by repository inspection); Flow AI Video connector; existing LINGOforge execution, evidence and governance conventions. Do not introduce a new runtime or provider SDK until the current studio application and integration patterns are verified.

**Spec:** `docs/superpowers/specs/2026-12-17-lingo-studios-cinematic-animation-design.md`

## Global Constraints

- Production format is animation.
- Supported Flow video models verified 2026-12-17: `seedance_2_fast` and `seedance_2`.
- Supported duration is 4–15 seconds; supported resolutions are 480p and 720p; supported aspect ratios are 16:9, 9:16 and 1:1.
- Default master framing is 16:9; plan shot duration around 5–10 seconds.
- Current Flow account snapshot: 0 credits and video eligibility false; recheck live before any future generation.
- No paid generation, credit purchase, subscription change, premium usage, publishing or deployment without separate exact authorization.
- No image generation or reference-image preparation unless separately requested and authorized.
- Preserve canonical star-free LINGO branding.
- LINGOforge is the canonical engineering/build/test/automation/orchestration/release execution platform; GitHub is source control/review only; AppDeploy and GitHub-hosted runners are not substitutes.
- Preserve G02 FAIL/UNVERIFIED, G03/G04/G05 locks and production PROTECTED HOLD.
- Preserve Preserve → Repair → Verify → Accept → Authorize → Release.

## Review Focus

- Provider eligibility or credits change between planning and submission: live check must block rather than assume.
- A retry or duplicate submission could incur a second charge: idempotent request identity and explicit retry authorization are required.
- A reference asset lacks rights, has unclear provenance, or carries embedded instructions: block use and treat metadata as untrusted.
- Provider output is complete but visually unsafe, off-brand, or inconsistent: completion must not imply QC acceptance.
- Local fallback is listed but not installed, licensed or tested: show unavailable until evidence exists.

---

## Repository reconnaissance and file map

Known canonical source repository: `thelingolegacy-blip/TheLingoLegacy` (default branch `main`). The repository catalog establishes LINGO WARP as orchestrator, LINGOforge as engineering execution, LINGOtrace as observability, and protected gates. The LINGO Studio Command contract defines the Equipment & Rights Bay, nine Free/Local and Premium slots, local/open-source fallback candidates and rights/budget controls.

A targeted code search in `thelingolegacy-blip/TheLingoLegacy` and `thelingolegacy-blip/TheLingoLegacy-Web` did not surface the LINGO Studios Equipment & Rights Bay or Production Desk implementation. Therefore, do not invent source paths or assume the UI exists in either repository. The first implementation task must identify the actual canonical studio application/repository and inspect its current component, state, persistence, auth, test and release patterns. The following source paths are **proposed only after that discovery**; adapt them to the verified existing structure without duplicating a system.

### Proposed responsibility boundaries after reconnaissance

- Provider capability and job adapter: one isolated Flow integration module.
- Studio shot contract and validation: one domain module with typed shot/provider/approval states.
- Equipment & Rights Bay integration: extend the existing slot/rights surface rather than creating a parallel equipment registry.
- Production Desk: expose shot brief, provider selection, generation authorization, QC and handoff states.
- Evidence: use existing LINGOforge/LINGOtrace records; do not create a competing audit ledger.
- Tests: unit tests for policy/state/adapter mapping and integration tests with mocked provider responses; no live paid generation in tests.

## Task 1: Identify the canonical LINGO Studios application and implementation seams

**Files:**
- Inspect: `thelingolegacy-blip/TheLingoLegacy` repository tree and relevant studio skill/catalog files.
- Inspect: `thelingolegacy-blip/TheLingoLegacy-Web` repository tree and application entry points.
- Inspect: canonical LINGOforge execution and evidence interface documentation.
- Create only after discovery: a repository-specific file map in this plan or an implementation note.

**Interfaces:**
- Consumes: approved design spec and existing LINGO Studio Command contract.
- Produces: confirmed repository, framework, application entry point, current Equipment & Rights Bay/Production Desk components, state/persistence pattern, auth boundary, test commands and safe LINGOforge execution route.

- [ ] Inspect repository trees and identify the canonical studio application; do not assume the core repo or public web repo hosts it.
- [ ] Search for existing equipment slots, rights ledger, budget controls, production desk, asset library, job tracking and provider adapters.
- [ ] Record exact current file paths, interfaces, framework versions and test commands.
- [ ] Confirm no duplicate registry or competing source of truth will be created.
- [ ] Stop and request owner direction if no canonical studio application can be established from authoritative evidence.

**Acceptance:** A reviewer can identify the exact application and files to change, and verify that the proposed integration extends existing studio patterns.

## Task 2: Define the typed animation-shot and authorization contract

**Files (proposed; finalize after Task 1):**
- Create: studio domain module for animation shot and provider types.
- Create: unit tests beside the domain module.

**Interfaces:**
- Produces typed records for `AnimationShotBrief`, `ProviderCapabilitySnapshot`, `GenerationAuthorization`, `ShotJob`, `RightsClearance`, `QualityReview` and `ShotHandoff`.
- Shot lifecycle states: `draft`, `brief_ready`, `rights_blocked`, `provider_unavailable`, `awaiting_generation_authorization`, `submitted`, `processing`, `completed_unreviewed`, `qc_rejected`, `approved_for_handoff`, `blocked`.
- Cost authorization is a distinct immutable decision record scoped to provider, model, shot, settings, maximum charge and expiry; no authorization means no submission.

- [ ] Write tests for required shot fields, supported aspect ratios, duration and resolution validation.
- [ ] Write tests proving missing rights, missing owner, ineligible provider, zero credits and absent authorization block submission.
- [ ] Implement typed domain contracts and pure policy validators.
- [ ] Run the focused unit tests and verify all policy gates pass.
- [ ] Commit the isolated domain change.

**Acceptance:** Invalid or unauthorized shots cannot transition to submission-ready state.

## Task 3: Implement the read-only Flow capability adapter

**Files (proposed; finalize after Task 1):**
- Create: isolated Flow provider adapter.
- Create: adapter unit tests using fixtures.

**Interfaces:**
- `getCapabilities(): Promise<ProviderCapabilitySnapshot>`
- `getCredits(): Promise<ProviderAccountStatus>`
- Adapter maps live tool results into studio types; it must not cache eligibility as a durable authorization.

- [ ] Write tests for both supported model IDs and all verified constraints.
- [ ] Write tests for malformed, missing and changed capability responses.
- [ ] Implement read-only capability and account-status mapping.
- [ ] Verify the adapter makes no generation, purchase or account mutation calls.
- [ ] Run tests and commit.

**Acceptance:** Studio UI can accurately show live model/settings and current eligibility without invoking paid generation.

## Task 4: Integrate provider selection into the existing nine-slot Equipment & Rights Bay

**Files (proposed; finalize after Task 1):**
- Modify: existing Equipment & Rights Bay/tool-slot module and view.
- Modify: existing slot tests.

**Interfaces:**
- Provider slot entry includes tier (`Free/Local` or `Premium`), provider, model, live capability snapshot time, eligibility, fallback, rights/data handling and operational verification state.
- Local candidates: Flux, WAN, LTX-Video and DaVinci Resolve; label as candidates/unverified until installation, license and workflow tests are evidenced.

- [ ] Write tests that preserve all nine slots and existing monthly/$295 UI controls without treating them as spending authority.
- [ ] Write tests for Flow showing unavailable when account eligibility is false or credits are zero.
- [ ] Write tests that unverified local candidates cannot be marked operational.
- [ ] Extend the existing slot model and view without creating a second inventory.
- [ ] Run tests and commit.

**Acceptance:** The provider is visible as a governed option; local alternatives are not misrepresented as installed or tested.

## Task 5: Add animation-shot planning and Production Desk workflow

**Files (proposed; finalize after Task 1):**
- Create or modify: animation shot brief/shot-list feature.
- Modify: existing stage Production Desk.
- Create/modify: focused workflow tests.

**Interfaces:**
- Brief captures project, audience, scene, shot purpose, style, aspect ratio, duration, model preference, camera/motion direction, references and distribution intent.
- Handoff records prompt, provider/model, settings, job ID, reference IDs, rights evidence, QC reviewer and approval state.

- [ ] Write tests for draft → brief-ready → rights-review and provider-selection transitions.
- [ ] Write tests that generation completion remains `completed_unreviewed` until QC passes.
- [ ] Write tests that a QC rejection blocks handoff.
- [ ] Integrate the shot workflow into the existing Production Desk.
- [ ] Run tests and commit.

**Acceptance:** Producers can prepare and track individual animation shots without generating media.

## Task 6: Enforce rights, cost, retry and human-approval gates

**Files (proposed; finalize after Task 1):**
- Modify: existing rights/approval policy module.
- Create/modify: provider submission guard.
- Create: policy and security tests.

**Interfaces:**
- Submission guard accepts one shot, fresh capability snapshot, complete rights clearance, exact unexpired authorization and idempotency request ID.
- A retry of the same job reuses the same request ID; a new job requires new explicit authorization.
- No UI control may convert design approval into generation approval.

- [ ] Test missing/expired/mismatched authorization, changed settings, changed model, changed shot and duplicate request cases.
- [ ] Test that rights gaps block generation and distribution.
- [ ] Test prompt/metadata injection is treated as untrusted content and cannot alter tool routing or authorization.
- [ ] Implement deny-by-default submission guard.
- [ ] Run tests and commit.

**Acceptance:** No paid request can be submitted without exact current authorization; retries cannot silently create duplicate chargeable jobs.

## Task 7: Add job status, QC and evidence handoff

**Files (proposed; finalize after Task 1):**
- Create/modify: provider job status adapter.
- Modify: Production Desk QC and handoff views.
- Create: status/QC/handoff tests.

**Interfaces:**
- Job states map only from provider status; pending jobs are polled rather than regenerated.
- QC record captures reviewer, timestamp, decision, notes and evaluated artifact identity.
- Handoff requires completed job, QC approval, rights clearance and human release approval.

- [ ] Test pending, success, failure and blocked provider responses.
- [ ] Test that polling never submits a new generation.
- [ ] Test that provider completion alone cannot authorize handoff.
- [ ] Integrate status and evidence display using existing LINGOtrace/LINGOforge evidence conventions.
- [ ] Run tests and commit.

**Acceptance:** Every handed-off shot is traceable and independently reviewed; generation success is not release authorization.

## Task 8: End-to-end verification and controlled acceptance

**Files:**
- Modify only test fixtures and documentation identified by prior tasks.
- Create: integration test suite in the verified repository's established test location.

- [ ] Run all focused unit and integration tests using LINGOforge, not GitHub-hosted runners or AppDeploy.
- [ ] Run a no-charge end-to-end dry run with mocked Flow responses: create brief, evaluate rights, read capabilities, deny submission due to ineligibility/no authorization, record blocked state.
- [ ] Verify zero generation jobs, zero paid operations, zero purchases and zero public distribution.
- [ ] Verify all nine slots, local fallback status, budget controls and existing production records remain intact.
- [ ] Capture immutable source SHA, environment, run ID, logs, test results and artifact checksums.
- [ ] Obtain independent review and owner acceptance; do not change protected gates or production hold.
- [ ] Commit final documentation and verification evidence.

**Acceptance:** All tests pass in the authorized LINGOforge environment; the no-charge dry run proves deny-by-default behavior; evidence is reviewable; paid generation and release remain disabled.

## Risks and stop conditions

- No canonical studio application found: stop before code changes; ask owner to identify the intended app/repository.
- LINGOforge execution/evidence interface unavailable: documentation and planning may continue, but implementation tests cannot be claimed as executed.
- Provider schema or eligibility changes: refresh live model/account status and update adapter tests before use.
- Rights, cost, identity, privacy or child-safety uncertainty: block the affected asset or shot.
- Any request to spend, generate, publish, deploy, change protected gates or remove production hold: require separate exact-scope authorization.

## Self-review

- Spec coverage: creative workflow (Tasks 2 and 5); live provider settings (Task 3); equipment slots and local fallback (Task 4); rights/cost/approval (Task 6); QC and handoff (Task 7); evidence and governance (Tasks 1 and 8).
- Step scan: each implementation task begins with testable policy/interface definitions and ends with a focused verification and commit.
- Type consistency: domain contracts are established in Task 2 and consumed by adapter, slot, workflow, authorization and handoff tasks.
- Review focus: all five identified failure classes have explicit tests in Tasks 2, 3, 4, 6 and 7.
- Proportion: plan is decomposed by independently reviewable domain boundaries; no production code or paid media is part of this planning deliverable.
