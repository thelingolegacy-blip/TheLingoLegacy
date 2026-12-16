# LINGO WARP — Skill Registry

**Document:** LLG-SKILLS-MASTER-001  
**Status:** DEFINED / NOT YET RUNTIME-ADMITTED  
**Canonical module:** `lingoassister`  
**Execution authority:** LINGOforge admitted workers only  
**Evidence:** LINGOtrace and independently retrievable provider records

## Purpose

This is the canonical skill registry for LINGO agents, workers, bots, human operators and product teams. It defines capabilities independently from proficiency levels. The registry is a source specification; it does not claim that any skill is trained, admitted, certified or active.

## Structure

```text
lingoassister/
  skills/
    README.md
    registry.json
    registry.schema.json
    skill-record.schema.json
    proficiency-levels.json
    current/                 # accepted current skill definitions and releases
    history/                 # immutable superseded versions and change records
    future/                  # proposals not yet admitted to the canonical registry
    templates/
      skill.template.md
      assessment.template.json
      training-record.template.json
      evolution-proposal.template.md
  training/
    README.md
    engine.mjs
    engine.test.mjs
    records/                 # generated, access-controlled training records
```

## Naming

- Skill record: `SKL-####-short-name-vMAJOR.MINOR.PATCH.md`
- Registry snapshot: `LLG-SKILLS-REGISTRY-vMAJOR.MINOR.PATCH.json`
- Assessment: `ASM-SKL-####-learner-reference-YYYYMMDD.json`
- Training record: `TRN-SKL-####-learner-reference-YYYYMMDD.json`
- Evolution proposal: `EVO-SKL-####-vNEXT.md`
- Historical snapshots are immutable; corrections create a new version and supersession link.

## Skill families

- **A — Intelligence, orchestration and continuous work:** 11 skills
- **B — Discovery, gap detection and evolution:** 10 skills
- **C — Failure analysis and resilience:** 10 skills
- **D — Engineering and product development:** 27 skills
- **E — Security, identity and governance:** 10 skills
- **F — Research and knowledge:** 10 skills
- **G — Quality engineering and verification:** 10 skills
- **H — Business and operations:** 10 skills
- **I — Creative, media and brand production:** 10 skills
- **M — Skill-system design, training and assurance:** 10 skills
- **M — Skill-system meta-capabilities:** architecture, training, trainer training, assessment, certification, audit, evolution, dependency management, retirement and registry management.
- **Continuous working steward:** `SKL-0001`, the always-on continuity and progress discipline.

## Admission and training

Use the lifecycle in `../training/README.md`. Each skill requires its own admission test, evidence and independent review. A learner can hold different proficiency levels in different skills. A test handshake is never a live handshake. Certification does not grant production authority.

## Delegated admission authority

The Founder/CEO delegates skill definition, training, assessment and skill-level admission decisions to LINGO WARP, subject to the registry's measurable tests, evidence requirements and independent review. LINGO WARP may reject weak skills, require remediation, evolve definitions and admit qualified capabilities. This delegation does not grant production release authority, permit self-review, or override G01–G05.

## Governance

- Preserve the accepted stack and current repository architecture.
- Reconcile existing specifications before adding capabilities.
- Do not introduce a second architecture, top-level repository tree or provider substitution.
- Keep TEST and LIVE evidence explicitly separate.
- Keep production, payment, identity and destructive operations fail-closed.
- Do not mark a skill ACTIVE or CERTIFIED based on documentation alone.
