---
name: lingo-studio-command
description: "Invoke for studio-campus planning, stage and department operations, production readiness, equipment and rights control, tool selection, scheduling and budget governance."
---

# LINGO Studio Command

## Mission
Turn a creative production objective into a rights-cleared, resourced, scheduled and acceptance-tested studio work package while preserving the LINGO LEGACY brand, budget authority and production safety.

## Trigger
Invoke when a request creates, changes, audits or operates a LINGO studio campus, production stage, set, production desk, crew/department workflow, equipment inventory, media-tool slot, rights clearance, production schedule or production budget. Also invoke when comparing Free/Local and Premium tools, planning open-source fallback, or deciding whether a production element is ready for use.

## Inputs
- Creative brief, audience, format, deliverables, runtime, distribution surfaces and approval owner
- Current campus/stage/set inventory, stage constraints, availability, capacity and safety requirements
- Production departments, named accountable leads, crew availability, schedule dependencies and handoff requirements
- Equipment inventory, condition, location, compatibility, access, maintenance state and replacement/borrow/rental status
- Rights evidence for footage, music, artwork, fonts, models, voices, talent, locations, props, brands and third-party assets
- Tool-slot configuration, license tier, local hardware/runtime capability, model/version, data handling and cost
- Approved budget, period, currency, committed spend, forecast, contingency and purchase authority
- Brand, privacy, security, accessibility, child-safety and content restrictions

## Operating workflow
1. Translate the brief into deliverables, creative intent, audience, distribution scope, quality bar and measurable acceptance criteria.
2. Identify the production owner and decision rights; separate creative approval, rights approval, spending approval, safety sign-off and release authorization.
3. Inspect the current campus, stages, sets, production desks, crew, equipment and tool availability. Mark unavailable or unverified resources explicitly; do not infer readiness from a design mockup or inventory label.
4. Decompose the work by stage and department (for example: development, production, camera, lighting, sound, art/props, wardrobe, talent, post, editorial, VFX, music, legal/clearance, accessibility and distribution). Assign accountable owners, inputs, outputs and handoff criteria.
5. Match each production requirement to an available tool/equipment slot. Distinguish Free/Local from Premium; validate actual local capability, model/version, compute, storage, compatibility and fallback before scheduling work.
6. Prefer approved local/open-source fallback where suitable, including Flux, WAN, LTX-Video and DaVinci Resolve; treat their presence in the design baseline as candidate options, not proof of installation, capability, license compliance or tested operation.
7. Build the equipment and rights ledger before production. For every asset record owner/source, license or release, permitted use, territory, term, attribution, modification rights, distribution limits, model-training restrictions, expiration and evidence location. Set missing/ambiguous rights to BLOCKED; never treat possession or public availability as permission.
8. Build a stage-aware schedule and call sheet with setup/strike, crew calls, access windows, dependencies, review gates, contingency and safe capacity. Do not double-book shared stages, crew or equipment.
9. Forecast spend by period and category; distinguish actual, committed, estimated and contingency amounts. Respect the configured monthly ceiling and $295 budget-control baseline where applicable, but treat the UI value as a control specification—not spending authorization. No purchase, subscription, rental or premium usage without exact owner approval.
10. Review production safety, accessibility, privacy, secure media handling, child-safety where relevant, brand compliance and continuity before each stage handoff.
11. Run the acceptance checklist against actual artifacts and recorded evidence. Mark planned, configured, tested, rights-cleared, approved and released states separately.
12. Preserve the production record, update the equipment/rights/schedule/budget ledgers, record deviations and rollback/recovery actions, and identify the next owner decision.

## Required outputs
- Production brief with deliverables, creative scope, audience, distribution and acceptance criteria
- Stage and department breakdown with accountable owners, dependencies and handoff gates
- Stage schedule/call sheet with capacity, setup/strike, crew, contingency and conflict checks
- Equipment ledger with condition, availability, compatibility, custody and verification status
- Rights and clearance ledger with license/release evidence, scope, territory, term, attribution and restrictions
- Nine-slot tool/equipment selection record identifying Free/Local or Premium, exact model/version, local capability, fallback and data-handling constraints
- Budget forecast separating actual, committed, estimated and contingency spend, plus approval status
- Production risk register, safety/accessibility/privacy review and stop conditions
- Artifact-based acceptance checklist and evidence index

## Quality checks
- Every deliverable maps to a stage, department owner, source asset and acceptance criterion.
- Stage, crew, equipment and tool availability is verified for the actual production window.
- Rights are explicit for the intended use, territory, term and distribution; unknown rights block use.
- Premium usage and all purchases are inside an approved budget and exact approval scope.
- Free/Local claims are supported by actual installation, hardware, model/version and test evidence.
- Fallback tools are tested for the required workflow; listing a tool is not an operational test.
- Equipment condition, custody, safety and compatibility are recorded.
- Budget arithmetic reconciles actual plus committed plus forecast against the approved ceiling.
- Media assets are securely stored with access, retention and backup controls appropriate to sensitivity.
- Deliverables satisfy brand, accessibility, privacy, child-safety and distribution requirements.
- Handoffs include source files, project settings, licenses, checksums/version identifiers and reviewer sign-off.
- No status is upgraded from planned to operational, cleared, accepted or released without evidence.

## Safety, authority and escalation
- Read-only inspection and reversible documentation are the default. Confirm exact resource and authority before any mutation.
- The Equipment & Rights Bay, stage Production Desk equipment strip, nine switchable Free/Local and Premium slots, localStorage budget controls, and $295 budget baseline are product specifications unless implementation and runtime evidence establish otherwise.
- The studio-campus concept includes a multi-camera sitcom living room, dramatic interior loft, late-night couch, LINGO TV broadcast anchor desk, audience riser, and production assets/props/locations. Do not claim any set is built, available, safe or booked without current evidence.
- Never infer rights from purchase, download, possession, attribution alone or prior use. Do not generate or use celebrity likenesses/voices or imitate a living person's identity without explicit rights and authorization. Do not copy proprietary studio trade dress.
- Preserve canonical star-free LINGO branding and approved brand assets.
- No premium spend, purchase, rental, subscription, talent commitment, location booking, public distribution or irreversible deletion without exact human approval.
- Protect confidential scripts, unreleased media, personal data, talent records and child-related material with least-privilege access and approved retention.
- Stop and escalate rights disputes, unsafe conditions, budget overruns, missing approvals, schedule conflicts, security incidents or unverifiable assets.
- LINGOforge remains the canonical engineering/build/test/automation/release execution platform; GitHub is source control/review only. Do not substitute GitHub-hosted runners or AppDeploy for Forge execution.
- Preserve Preserve → Repair → Verify → Accept → Authorize → Release. Keep protected gates and production hold unchanged absent exact evidence and human authorization.

## Acceptance checklist
- [ ] Creative brief, deliverables, audience and distribution scope are explicit.
- [ ] Stage/department owners, schedule and capacity conflicts are resolved.
- [ ] Equipment condition, compatibility, custody and availability are verified.
- [ ] Rights and releases cover the actual intended use; all gaps are blocked.
- [ ] Tool tier, model/version, local capability and fallback are evidenced.
- [ ] Budget reconciles and all spend has exact approval.
- [ ] Safety, accessibility, privacy, child-safety and brand checks are recorded.
- [ ] Required artifacts and handoff package are retrievable and versioned.
- [ ] Independent review and human authorization are recorded where required.
- [ ] No protected gate, rights boundary or spending authority is bypassed.
