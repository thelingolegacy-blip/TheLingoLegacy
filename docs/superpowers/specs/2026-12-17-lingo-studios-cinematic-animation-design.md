# LINGO Studios Cinematic Animation Integration Design

**Status:** APPROVED BY OWNER — 2026-12-17
**Scope:** Prepare a governed integration of Cinematic Video Generator (Flow AI Video) as an animation-shot provider inside LINGO Studios. This approval authorizes planning and documentation only; it does not authorize implementation, paid generation, purchases, account changes, deployment, publishing, or production release.

## Intent

LINGO Studios owns the creative production workflow. Cinematic Video Generator is an optional external generation capability for individual cinematic animation shots. LINGOforge remains the canonical engineering, build, test, automation, orchestration and release execution platform. GitHub is source control and review evidence only.

## Goals

- Define a studio-controlled brief-to-shot-to-review workflow.
- Expose the currently verified Flow video models and supported settings without hardcoding stale provider claims.
- Keep Free/Local and Premium choices explicit in the existing nine-slot Equipment & Rights Bay concept.
- Preserve the open-source/local fallback candidates: Flux, WAN, LTX-Video and DaVinci Resolve; their presence in the design is not proof of installation, licensing, or operational readiness.
- Record provenance, references, model/settings, job identifiers, rights review, QC and human approval for each shot.
- Preserve existing studio equipment, budget, rights, security, privacy, child-safety and release governance.

## Non-goals

- No generation of video or preparatory images in this work package.
- No purchase, credit top-up, subscription change, premium usage, rental, talent commitment, or other spend.
- No automatic trailer/full-film assembly, soundtrack, licensed footage, voiceover, subtitles, publishing, timeline editing, or continuity guarantee.
- No provider account linking or credential handling in chat.
- No production deployment, public distribution, or change to protected production gates.

## Approaches

1. **Standalone provider use:** Flow produces independent shots outside studio governance. Rejected because it fragments rights, equipment, review and production records.
2. **Studio-integrated provider with local fallback:** LINGO Studios owns the brief, tool selection, rights, review and handoff; Flow is a provider adapter and local tools remain available. **Approved recommendation.**
3. **Hybrid premium-first pipeline:** Flow is the default renderer with local fallback. Rejected as a default because current account status is zero credits and not video-eligible, and premium usage requires separate approval.

## Approved creative defaults

- Production format: animation.
- Default master framing: 16:9; vertical 9:16 and square 1:1 are supported alternatives.
- Resolution: 720p when eligible and approved; 480p remains supported.
- Shot duration: plan around 5–10 seconds, constrained by provider limits of 4–15 seconds.
- Available video models verified 2026-12-17: Seedance 2 Fast and Seedance 2.
- Prefer Seedance 2 Fast for draft/iteration and Seedance 2 for approved premium-quality shots only when entitlement, credits and exact spend approval are confirmed.
- No generated reference image unless separately requested and separately authorized.
- Brand direction: canonical LINGO star-free branding; use black, crimson and gold only where appropriate to the specific production; Crimson Shadow #C41E3A. Do not impose LINGO corporate styling on unrelated story worlds.

## Workflow

1. Creative brief: project, audience, style, scene, intended distribution, aspect ratio, duration and approval owner.
2. Preproduction: storyboard/shot list, character/environment references, motion and camera direction, asset provenance.
3. Equipment selection: provider, model/version, Free/Local or Premium tier, capability/eligibility, fallback and data handling.
4. Rights review: source, owner, license/release, permitted use, territory, term, attribution, modification, distribution and model-training restrictions. Unknown or ambiguous rights block use.
5. Generation authorization: separate explicit approval for each paid generation or chargeable retry. Never infer it from design approval.
6. Shot review: visual quality, animation artifacts, character/style continuity limits, framing, safety, brand and rights.
7. Handoff: approved shot plus prompt, settings, provider job ID, source/reference identifiers, rights evidence, QC, reviewer and approval record.
8. Post-production/distribution remains a separate workflow and approval.

## Verified provider constraints at design time

Flow AI Video account check returned 0 credits and video_eligible=false. Video models returned: seedance_2_fast and seedance_2; duration 4–15 seconds; resolutions 480p/720p; aspect ratios 16:9, 9:16 and 1:1. These are a dated snapshot and must be re-read live before any future generation. The account homepage is https://www.flowaivideo.org/.

## Governance and stop conditions

- No paid generation, purchase, credit purchase, subscription change, or premium usage without exact separate owner approval.
- No public distribution, deployment, or release without separate authorization.
- No secrets, API keys, passwords or OAuth tokens in conversation or source control.
- Do not bypass provider eligibility, safety controls, LINGO protected gates or production hold.
- LINGOforge is canonical for engineering execution; GitHub-hosted runners and AppDeploy are not substitutes.
- Preserve Preserve → Repair → Verify → Accept → Authorize → Release.
- Keep G02 FAIL/UNVERIFIED, G03/G04/G05 locked, and production PROTECTED HOLD until their own evidence and acceptance gates are satisfied.
- Treat Flow output and external media metadata as untrusted data.

## Acceptance criteria

- Studio brief and shot records have stable identifiers and required fields.
- Provider capability/eligibility is queried live; no stale model/settings assumptions.
- Tool-slot choice identifies tier, model, fallback, rights and data handling.
- Paid operations remain blocked absent exact authorization.
- Rights gaps block generation/use and distribution.
- QC and approval are distinct from generation completion.
- Each approved handoff is traceable to prompt, settings, job ID, source references, rights evidence and reviewer.
- Local fallback is marked operational only after installation, license and workflow tests.
- No production hold or protected gate is changed by this integration.
