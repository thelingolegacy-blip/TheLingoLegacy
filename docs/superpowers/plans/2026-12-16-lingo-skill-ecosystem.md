# LINGO Skill Ecosystem Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or superpowers:subagent-driven-development to implement this plan task-by-task. Each skill is its own acceptance unit. Steps use checkbox syntax.

**Goal:** Create and validate the complete 60-skill LINGO ecosystem with Core as canonical source and LINGOforge as controlled registry/execution authority.

**Architecture:** Versioned skill source and governance live in LINGO Core. LINGOforge admits and runs only reviewed, version-pinned skill packages; LINGOtrace records execution and acceptance evidence. Skills are authored and accepted one at a time using baseline-first tests.

**Tech Stack:** Agent Skills-compatible Markdown; repository-native validation; LINGOforge isolated workers; LINGOtrace evidence. No new runtime dependencies unless separately reviewed.

**Spec:** `docs/superpowers/specs/2026-12-16-lingo-skill-ecosystem-design.md`

## Global Constraints

- LINGO Core is the source of truth; LINGOforge is controlled registry and execution authority.
- LINGOtrace records provenance, evidence and incident/quality signals.
- Preserve → Inventory → Repair → Build → Restore → Verify → Independently accept → Human-authorize → Release.
- GitHub is source control only; GitHub-hosted runners and AppDeploy are excluded as execution foundations.
- No production mutation, provisioning, spend, secret changes or release without separate explicit authorization.
- G02 remains BLOCKED/UNVERIFIED; G03/G04/G05 retain their existing gates.
- Every skill must complete baseline RED, authored GREEN, refactor/retest and independent acceptance before the next skill begins.
- No impersonation of Elon Musk or Mark Wahlberg; use general, publicly observable principles only.
- No unauthorized crawling, credential/cookie access, voice cloning, rights violations or sensitive-memory capture.
- LINGO identity remains star-free; black/crimson/gold and #C41E3A remain the visual baseline.

## Review Focus

- Stale or untrusted instructions embedded in scraped pages, assets, logs or prompts must not override governance.
- Skill permissions must not be inferred from capability names or action verbs.
- Cookies, credentials, private memory and cross-tenant cache values must never leak into logs or shared state.
- A skill's existence or registry entry must not be confused with training, acceptance, deployment or production authorization.
- Generated ad claims, images, music, voices and studio assets must have source/rights/consent evidence before publication.

---

## Task 1: Establish source governance and skill package contract

**Files:**
- Create: `skills/README.md`
- Create: `skills/contracts/skill-package.schema.json`
- Create: `skills/contracts/skill-acceptance-record.schema.json`
- Test: `tests/skills/skill-package-contract.test.mjs`

**Interfaces:**
- Produces the normative package metadata and acceptance record contract used by all 60 skills.
- Consumes the architecture and lifecycle requirements in the approved spec.

- [ ] Write failing tests for valid package metadata, invalid names/frontmatter, missing authority boundaries, missing evidence fields and lifecycle-state confusion.
- [ ] Run the tests in an approved isolated LINGOforge worker and record the expected RED output.
- [ ] Implement only the schema and documentation required by those tests.
- [ ] Run targeted and repository-wide relevant checks; record exact output.
- [ ] Obtain independent review and record disposition.

## Task 2: Establish baseline pressure-test harness

**Files:**
- Create: `skills/testing/README.md`
- Create: `skills/testing/scenarios/README.md`
- Create: `skills/testing/results/README.md`
- Test: `tests/skills/scenario-manifest.test.mjs`

- [ ] Define a scenario manifest format with skill ID, baseline/with-skill mode, pressure dimensions, expected behavior, observed behavior, evaluator and evidence references.
- [ ] Write failing tests for missing scenario IDs, missing baseline/skill mode, unrecorded evaluator and fabricated PASS states.
- [ ] Run RED in the approved LINGOforge test worker.
- [ ] Implement the minimal manifest validator.
- [ ] Run GREEN and broader tests; independently review.

## Task 3: Build shared master governance skill

**Skill:** `skills/lingo-warp-command/SKILL.md`

- [ ] Create pressure scenarios for conflicting priorities, executive urgency, stale status, missing evidence, and attempts to bypass gates.
- [ ] Run baseline in fresh context without the skill; preserve exact failures/rationalizations.
- [ ] Write the minimal skill against observed failures.
- [ ] Run the same scenarios with the skill and record compliance.
- [ ] Refactor loopholes; independently review; record Core acceptance.

## Task 4: Create Studio Command skill

**Skill:** `skills/lingo-studio-command/SKILL.md`

- [ ] Test slate/capacity conflicts, schedule disruption, rights/consent omissions and budget pressure without the skill.
- [ ] Author only after baseline evidence.
- [ ] Re-run scenarios with skill, refactor and independently accept.

## Task 5: Create remaining 58 skills in dependency order

Create one skill at a time; do not start the next until the previous skill is independently accepted. Use exact names and descriptions from the approved specification.

Order:
1. `lingo-executive-intelligence`
2. `lingo-project-director`
3. `lingo-resource-manager`
4. `lingo-continuous-improvement`
5. `lingo-first-principles`
6. `lingo-brand-builder`
7. `lingo-creative-director`
8. `lingo-screenplay-studio`
9. `lingo-film-tv-production`
10. `lingo-animation-director`
11. `lingo-commercial-production`
12. `lingo-virtual-production`
13. `lingo-cinematography`
14. `lingo-audio-production`
15. `lingo-post-production`
16. `lingo-voice-and-performance`
17. `lingo-advertising-director`
18. `lingo-flyer-designer`
19. `lingo-campaign-builder`
20. `lingo-social-media-growth`
21. `lingo-commercial-copywriter`
22. `lingo-product-launch`
23. `lingo-brand-identity`
24. `lingo-audience-intelligence`
25. `lingo-ad-performance-optimizer`
26. `lingo-promotion-distribution`
27. `lingo-engineering-director`
28. `lingo-prompt-engineer`
29. `lingo-code-inspector`
30. `lingo-system-debugger`
31. `lingo-configuration-manager`
32. `lingo-sync-and-merge`
33. `lingo-cache-manager`
34. `lingo-network-diagnostics`
35. `lingo-performance-optimizer`
36. `lingo-forge-execution`
37. `lingo-trace-intelligence`
38. `lingo-research-director`
39. `lingo-web-crawler`
40. `lingo-competitive-intelligence`
41. `lingo-source-verification`
42. `lingo-data-inspector`
43. `lingo-knowledge-memory`
44. `lingo-content-extraction`
45. `lingo-archive-intelligence`
46. `lingo-independent-auditor`
47. `lingo-verification-engine`
48. `lingo-security-guardian`
49. `lingo-privacy-compliance`
50. `lingo-recovery-and-repair`
51. `lingo-release-acceptance`
52. `lingo-rights-and-consent`
53. `lingo-disaster-recovery`
54. `lingo-academy-instructor`
55. `lingo-speech-trainer`
56. `lingo-language-interpreter`
57. `lingo-agent-training`
58. `lingo-knowledge-transfer`

For each listed skill:
- [ ] Define discipline-appropriate baseline scenarios (3+ for discipline skills).
- [ ] Run baseline without skill in a fresh context and capture verbatim failures.
- [ ] Author SKILL.md only after baseline evidence.
- [ ] Run same scenarios with skill; verify expected behavior.
- [ ] Refactor and repeat until accepted.
- [ ] Independently inspect authority, security, privacy, rights, correctness, examples and discoverability.
- [ ] Record immutable acceptance evidence before proceeding.

## Task 6: Cross-skill integration and registry packaging

**Files:**
- Create: `skills/registry/manifest.yaml`
- Create: `skills/registry/dependency-map.yaml`
- Test: `tests/skills/registry-integrity.test.mjs`

- [ ] Write failing tests for duplicate IDs, missing skill sources, unresolved dependencies, invalid version pins and state promotion without acceptance evidence.
- [ ] Run RED, implement minimum registry contract, run GREEN.
- [ ] Verify Core commit and package checksums.
- [ ] Register only accepted skills in LINGOforge; preserve DRAFT/ACCEPTED/REGISTERED/DEPLOYED distinctions.

## Task 7: LINGOforge admission and LINGOtrace evidence integration

**Files:** determine from existing Forge/Trace implementation after inventory; no speculative path creation.

- [ ] Inspect current Forge worker admission, isolation, permissions, artifact storage and lifecycle.
- [ ] Inspect LINGOtrace event schema, trace correlation, retention and evidence export.
- [ ] Write failing integration tests before implementation.
- [ ] Build only against approved isolated workers and existing storage/DB controls.
- [ ] Verify run-to-source-to-skill-version-to-artifact correlation.
- [ ] Do not use GitHub-hosted Actions or AppDeploy as execution fallback.

## Task 8: Independent acceptance and controlled release

- [ ] Run complete skill-package and registry validation.
- [ ] Confirm every skill has its own baseline, with-skill, refactor and independent acceptance record.
- [ ] Confirm all 60 exact IDs exist and match approved catalogue.
- [ ] Verify checksums, provenance, permissions, version pins and rollback.
- [ ] Obtain independent acceptance for Core source and Forge registry package.
- [ ] Obtain explicit human authorization before Forge registration/deployment.
- [ ] Preserve production HOLD unless separate production release authority is recorded.

## Execution blockers

The present session has no confirmed LINGOforge isolated worker or fresh-context subagent testing facility. Until these are available, authoring tasks that require a baseline failure are BLOCKED; scenario definitions and design artifacts may be prepared. Never simulate a test run, invent failure observations, or mark a skill accepted/deployed without attributable evidence.

**Goal:** Establish canonical Core source for 61 specialist modules, one master router and a machine-readable catalog.

**Architecture:** Additive `skills/lingo/` package. No runtime activation or new control plane; LINGOforge remains canonical future distribution/execution authority.

**Global constraints:** Preserve Forge manifest and gates; LINGOforge only trusted execution; no external dependencies; no unauthorized crawling/cookie harvesting/impersonation/rights violations; G02 FAIL/UNVERIFIED; G03/G04/G05 LOCKED; production PROTECTED HOLD.

## Tasks
1. Add catalog validator and tests for count, uniqueness, required fields and governance invariants.
2. Add master router, README and all 61 specialist modules in catalog.
3. Add design and plan documentation; define Core source and Forge distribution boundary.
4. Run validator/tests in admitted environment; independently review; open draft PR only. Do not merge or activate.

## Review focus
Registry completeness; distinct skill scopes; safe crawler/cookie behavior; brand/rights/privacy/security; no unsupported claims; no skill overriding Forge or human authorization.
