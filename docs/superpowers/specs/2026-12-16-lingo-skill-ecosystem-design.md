# LINGO Skill Ecosystem — Architecture and Governance Specification

**Status:** Approved direction; implementation not yet accepted  
**Decision date:** 2026-12-16  
**Canonical source:** LINGO Core — `thelingolegacy-blip/TheLingoLegacy`  
**Controlled registry/execution authority:** LINGOforge  
**Observability/evidence authority:** LINGOtrace  
**Scope:** 60 modular skills plus master orchestration, shared contracts, validation and deployment controls

## 1. Purpose

Establish a reusable, governed skill ecosystem that helps THE LINGO LEGACY plan, operate, create, market, engineer, research, inspect, verify, restore, train and communicate across its portfolio. Skills are documented capabilities and operating procedures. A skill definition is not itself an agent, permission, credential, deployed service, or proof of execution.

## 2. Approved deployment architecture

- **LINGO Core is the canonical home and source of truth.** Versioned skill definitions, specifications, test scenarios, policy, release history and acceptance evidence originate here.
- **LINGOforge is the only controlled registry, admission, execution, validation, orchestration and deployment authority.** It consumes reviewed Core revisions; it does not fork policy or silently rewrite canonical source.
- **LINGOtrace captures execution provenance, run correlation, logs, artifacts, quality signals, root-cause analysis and incident timelines.**
- GitHub is source control and review infrastructure only. GitHub-hosted runners and AppDeploy are not execution foundations. LINGOforge-managed isolated workers are the intended execution substrate.
- No skill is operational merely because its directory, SKILL.md, registry record, or PR exists.
- Core-to-Forge promotion is version-pinned, checksum-verified, policy-checked and auditable. A failed or unavailable verification fails closed.

## 3. Governance and release sequence

Preserve → Inventory → Repair → Build missing components → Restore → Verify → Independently accept → Human-authorize → Release.

The repository acceptance chain remains SOURCE → EXECUTION → EVIDENCE → INDEPENDENT VERIFICATION → ACCEPTANCE → AUTHORIZATION → PROMOTION.

G02 remains BLOCKED/UNVERIFIED until its existing acceptance contract is satisfied. G03/G04/G05 remain subject to their own gates. This skill initiative does not waive, replace, or satisfy any existing gate. Production remains PROTECTED HOLD.

Agents and skills may inspect, draft, build on approved isolated workspaces, test in approved non-production environments, and prepare review evidence. They cannot approve their own work, authorize their own release, or expand their permissions. Human authorization is separate, explicit, scoped, and recorded.

## 4. Studio operating model

LINGO STUDIO COMMAND is the entertainment and creative-operations control surface, informed by the broad operational pattern of a vertically integrated, creator-led studio campus. It is an original LINGO system and must not copy another studio's proprietary identity, layouts, marks, trade dress, or confidential operating procedures.

Command domains:
1. Studio Command — slate, capacity, schedules, stage allocation, budgets, approvals and executive reporting.
2. Production Engine — development, pre-production, production, post, delivery and archive.
3. Creative Intelligence — concepts, scripts, story development, visual language, sound and audience fit.
4. Marketing Command — campaign strategy, advertising, flyers, trailers, social adaptations and performance.
5. Talent & Academy — casting, crew, training, admissions, speech and skills assessment.
6. Asset & Rights Vault — IP ownership, chain of title, licenses, releases, consent, usage limits and provenance.
7. Distribution Command — platform packaging, delivery specs, release calendars, localization and partner handoff.
8. Performance Intelligence — audience, campaign, production, cost, schedule and revenue measurement.

The ten-stage LINGO Studios campus and its existing production workflows remain additive and preserved. The skill ecosystem connects to the campus; it does not replace or duplicate the stages, timeline, production desks, consent workflow, or existing studio prototype.

## 5. Skill catalogue (60)

### A. Executive intelligence and operations
1. `lingo-warp-command` — portfolio orchestration, priorities, dependencies, decision records and work routing.
2. `lingo-studio-command` — studio slate, facilities, production capacity and operational management.
3. `lingo-executive-intelligence` — executive briefs, scenario analysis, risk and decision support.
4. `lingo-first-principles` — decomposition, constraint analysis, cost curves, measurable goals, bottleneck removal and rapid validation using publicly observable first-principles business/engineering methods; no impersonation or claims to speak as Elon Musk.
5. `lingo-brand-builder` — audience trust, brand extensions, partnerships, commercialization and disciplined execution using broadly observable creator/entrepreneur operating principles; no impersonation or claims to speak as Mark Wahlberg.
6. `lingo-project-director` — scope, milestones, dependencies, owners and acceptance.
7. `lingo-resource-manager` — capacity, facilities, people, inventory and budget planning.
8. `lingo-continuous-improvement` — measurable retrospectives, corrective actions and learning loops.

### B. Creative and studio production
9. `lingo-creative-director` — concept development and creative coherence.
10. `lingo-screenplay-studio` — scripts, outlines, dialogue and revision.
11. `lingo-film-tv-production` — production planning, call sheets, crew and stage operations.
12. `lingo-animation-director` — animation development, storyboards, asset and shot continuity.
13. `lingo-commercial-production` — branded content, spots and deliverable control.
14. `lingo-virtual-production` — virtual stages, previs, realtime environments and integration.
15. `lingo-cinematography` — shot design, lens/camera planning, lighting and coverage.
16. `lingo-audio-production` — music, sound design, recording, mix and masters.
17. `lingo-post-production` — editorial, VFX, color, captions, mastering and QC.
18. `lingo-voice-and-performance` — casting, direction, recording, performance notes and consent.

### C. Advertising, marketing and promotion
19. `lingo-advertising-director` — advertising strategy, creative briefs and campaign governance.
20. `lingo-flyer-designer` — print/digital flyers, hierarchy, production specs and proofing.
21. `lingo-campaign-builder` — integrated campaign plans, channel sequencing and asset matrices.
22. `lingo-social-media-growth` — platform-native content calendars, community and growth tests.
23. `lingo-commercial-copywriter` — ad copy, headlines, CTAs, scripts and variants.
24. `lingo-product-launch` — launch readiness, offer architecture, messaging and release coordination.
25. `lingo-brand-identity` — identity systems, brand consistency and asset governance.
26. `lingo-audience-intelligence` — audience research, segmentation and insight validation.
27. `lingo-ad-performance-optimizer` — measurement, attribution, experiments and optimization.
28. `lingo-promotion-distribution` — channel plans, partner delivery, metadata and campaign trafficking.

### D. Engineering and technical operations
29. `lingo-engineering-director` — technical strategy, architecture and engineering governance.
30. `lingo-prompt-engineer` — prompt design, evaluation, versioning and injection resistance.
31. `lingo-code-inspector` — code review, maintainability, correctness and security inspection.
32. `lingo-system-debugger` — reproducible diagnosis, root cause and regression prevention.
33. `lingo-configuration-manager` — environment configuration, drift detection and safe changes.
34. `lingo-sync-and-merge` — source synchronization, conflict analysis and protected merge preparation.
35. `lingo-cache-manager` — cache policy, freshness, invalidation and consistency.
36. `lingo-network-diagnostics` — connectivity, DNS, TLS, routing and service diagnostics.
37. `lingo-performance-optimizer` — profiling, latency, throughput, cost and resource efficiency.
38. `lingo-forge-execution` — LINGOforge worker admission, isolated runs, reproducibility and artifacts.
39. `lingo-trace-intelligence` — distributed tracing, event correlation, incident reconstruction and evidence.

### E. Research, crawling and knowledge
40. `lingo-research-director` — research questions, source strategy and synthesis.
41. `lingo-web-crawler` — authorized crawl planning, robots/terms review, rate limits and crawl evidence.
42. `lingo-competitive-intelligence` — lawful competitor research and sourced comparison.
43. `lingo-source-verification` — claim checking, provenance, freshness and confidence.
44. `lingo-data-inspector` — schema, quality, completeness, anomalies and lineage.
45. `lingo-knowledge-memory` — governed knowledge capture, retrieval, correction, retention and provenance.
46. `lingo-content-extraction` — permitted document/page extraction, structure and minimization.
47. `lingo-archive-intelligence` — archival indexing, version history, retention and retrieval.

### F. Quality, security and restoration
48. `lingo-independent-auditor` — independent evidence review and findings.
49. `lingo-verification-engine` — acceptance predicates, test evidence and gate evaluation.
50. `lingo-security-guardian` — threat modeling, least privilege, secure defaults and incident safeguards.
51. `lingo-privacy-compliance` — data minimization, purpose limitation, consent and privacy review.
52. `lingo-recovery-and-repair` — preserve-first diagnosis, repair and controlled restoration.
53. `lingo-release-acceptance` — release packets, provenance, approval and promotion controls.
54. `lingo-rights-and-consent` — IP, chain of title, talent releases, licenses and usage restrictions.
55. `lingo-disaster-recovery` — backup, restore rehearsals, continuity and recovery evidence.

### G. Training and communications
56. `lingo-academy-instructor` — curriculum, lesson design, admission and competency assessment.
57. `lingo-speech-trainer` — pronunciation, diction, delivery and consent-based speech training.
58. `lingo-language-interpreter` — multilingual interpretation, localization and uncertainty disclosure.
59. `lingo-agent-training` — agent onboarding, permissions, drills and verified capability assessment.
60. `lingo-knowledge-transfer` — handoffs, runbooks, operator guides and continuity.

## 6. Shared skill contract

Every skill must contain:
- valid Agent Skills frontmatter: lowercase hyphenated name matching its directory; description begins with "Use when..." and states concrete triggers;
- purpose, non-goals, authority boundaries and prerequisites;
- trigger conditions and explicit exclusions;
- required inputs, outputs and evidence fields;
- ordered workflow with decision rules and escalation;
- allowed tools/actions and permission tier;
- privacy, security, copyright, rights, consent and data-retention constraints relevant to its domain;
- quality/acceptance criteria, failure handling and recovery;
- one strong practical example and quick-reference material;
- version, owner, dependencies, change history and acceptance record.

Common capability verbs (think, interpret, verify, check, build, create, design, generate, learn, inspect, audit, repair, synchronize, merge, optimize, communicate) are not blanket permissions. A skill may perform an action only when its specific permission contract, available tool and user authorization allow it.

## 7. Cross-cutting safety requirements

- Crawling/scraping: only authorized sources and lawful access; honor robots directives and terms where applicable, rate limits, attribution, retention limits and opt-outs. No bypassing access controls.
- Cookies/session data: no credential harvesting, session theft, secret logging or reuse outside authorized scope. Treat cookies as sensitive credentials.
- Cache: define TTL, key scope, invalidation, stale-data behavior and privacy isolation. Never cache secrets or cross-tenant private data in shared keys.
- Memory: record provenance, confidence, timestamp, purpose and correction path; respect retention and deletion controls. Do not store sensitive secrets.
- Speech/voice: require performer consent and rights; distinguish synthetic from recorded voice; no unauthorized voice cloning.
- Web research: distinguish verified facts, estimates and inference; cite sources and freshness.
- Ads/flyers: accurate claims, approved offers, rights-cleared assets, platform/print specifications, legible copy, accessible contrast and tracked CTA. LINGO visual baseline: black/crimson/gold, Crimson Shadow #C41E3A; no stars or star glyphs in LINGO identity assets.
- Rights: track asset origin, creator, owner, license, territory, term, media, exclusivity, restrictions and releases.
- Security: least privilege, environment separation, audit logs, redaction and fail-closed defaults.
- Memory and scraping do not grant permission to access personal accounts or restricted datasets.

## 8. Advertising and flyer production package

When commissioned, the advertising workflow produces a traceable package:
1. approved brief, objective, audience and offer;
2. source/claim and rights check;
3. creative concept and messaging hierarchy;
4. headline, body copy, CTA and variants;
5. master flyer/design brief with size, bleed, safe area, typography and export specs;
6. platform adaptations and crop-safe variants;
7. optional short-form video/ad storyboard and voiceover script;
8. distribution schedule, tracking plan and KPI definitions;
9. preflight checklist, human approval and final asset manifest.

A text prompt or design brief is not a rendered flyer. A preview is not a print-ready export. Verify final bytes, dimensions, color mode, resolution, bleed, font handling, links/QR targets and checksum before delivery.

## 9. Skill creation and acceptance protocol

Use test-driven skill authoring. For each skill independently:
1. Define 3+ realistic pressure scenarios for discipline skills; define application/edge-case scenarios for technique skills and retrieval/gap scenarios for reference skills.
2. Run baseline scenarios without the candidate skill in a fresh agent context. Record exact failure behavior and rationalizations. Do not invent a baseline result.
3. Write the smallest skill that addresses observed failure modes.
4. Run the same scenarios with the skill; verify compliance and output shape.
5. Refactor loopholes and rerun until acceptance criteria are met.
6. Independently review frontmatter, discoverability, scope, authority, security, correctness and examples.
7. Record source SHA, skill version, scenario IDs, runner identity, logs, artifact checksums, verifier, result and limitations.
8. Promote Core revision to LINGOforge registry only after verification and explicit authorization; keep operational state separate from draft/accepted/registered/deployed labels.

No batching around this gate: complete and accept one skill before beginning the next. No untested skill is deployed.

**Current execution constraint:** the available session has no confirmed LINGOforge isolated worker or fresh-context subagent test facility. Until that execution capability is established, scenario definitions and design work may be prepared, but a skill cannot pass the mandatory baseline/with-skill test or be marked deployed. Do not substitute GitHub-hosted runners or AppDeploy.

## 10. Skill lifecycle states

DRAFT → BASELINE-TESTED → AUTHORED → SKILL-TESTED → INDEPENDENTLY-ACCEPTED → CORE-APPROVED → FORGE-REGISTERED → FORGE-DEPLOYED.

Any failed test returns the skill to REPAIR. Missing evidence yields BLOCKED/UNKNOWN, never PASS. Deployment and production activation remain separate.

## 11. Non-goals

- No imitation of a living person's exact voice, identity, private methods or endorsement.
- No proprietary Tyler Perry Studios cloning; use only high-level public business/operational inspiration.
- No autonomous production release, financial commitment, purchase, credential creation, data deletion or infrastructure provisioning.
- No crawler or cookie behavior that bypasses access controls.
- No claim that all 60 skills exist, are trained, are installed or are operational until each is separately evidenced.
# LINGO Skill Ecosystem — Design Specification

**Decision:** Canonical home = Core repository. Scope = 61 specialist modules plus one master router.

## Approaches
1. Core as source of truth, Forge as future controlled distribution — selected; one reviewed source while preserving Forge execution authority.
2. Forge registry as source of truth — rejected; Forge is execution/control plane, not competing source repository.
3. Duplicate source in Core and Forge — rejected; creates drift and ambiguous ownership.

## Architecture
- `skills/lingo/SKILL.md`: master router.
- `skills/lingo/catalog.json`: 61 specialist modules with triggers, operating contracts, outputs, quality checks and guardrails.
- `skills/lingo/README.md`: usage and lifecycle.
- `scripts/validate-lingo-skill-registry.mjs` and `tests/lingo-skill-registry.test.mjs`: zero-dependency static checks.

## Governance
LINGO WARP coordinates; LINGOforge remains canonical engineering/build/test/automation/orchestration/release execution; LINGOtrace provides observability/evidence correlation; GitHub stores reviewed source. Skills grant no permissions. Human authorization remains mandatory.

Tyler Perry Studios informs high-level campus integration and production operations only. Publicly observable principles associated with Elon Musk and Mark Wahlberg are abstracted as first-principles engineering and disciplined brand-building; no voice, likeness, impersonation or endorsement is created.

## Lifecycle
DRAFT → STRUCTURALLY_VALIDATED → PRESSURE_TESTED → INDEPENDENTLY_REVIEWED → ACCEPTED → FORGE_DISTRIBUTION_APPROVED → INSTALLED/ADMITTED. Each transition requires evidence. Source files do not equal behavioral testing, Forge integration or runtime installation.

## Known limitation
No admitted independent skill-pressure-test runner has been established. Behavioral pressure testing and independent acceptance remain BLOCKED/NOT RUN.
