# LINGO Skill Ecosystem

Canonical source: `thelingolegacy-blip/TheLingoLegacy`. Scope: 61 standalone specialist skills plus one master router.

- `SKILL.md`: master router.
- `catalog.json`: machine-readable catalogue, operating contracts and exact file paths.
- `<skill-name>/SKILL.md`: independently discoverable Agent Skill definition.

A committed source skill is not runtime-installed or admitted. Forge distribution and activation require separate reviewed integration and approval. Validate with `node scripts/validate-lingo-skill-registry.mjs` and `node --test tests/lingo-skill-registry.test.mjs`. Static validation does not replace behavioral pressure tests or independent acceptance.
