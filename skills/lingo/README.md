# LINGO Skill Ecosystem

Canonical source: `thelingolegacy-blip/TheLingoLegacy`. Scope: 61 specialist modules plus one master router.

- `SKILL.md`: master router.
- `catalog.json`: machine-readable modules with triggers, operating contracts, outputs, quality checks and guardrails.

A committed source module is not runtime-installed or admitted. Forge distribution and activation require separate reviewed integration and approval. Validate with `node scripts/validate-lingo-skill-registry.mjs` and `node --test tests/lingo-skill-registry.test.mjs`. Static validation does not replace behavioral pressure tests or independent acceptance.
