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
