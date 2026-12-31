# LINGO Skill Ecosystem

Canonical source: `thelingolegacy-blip/TheLingoLegacy`. Scope: 61 standalone specialist skills plus one master router.

- `SKILL.md`: master router.
- `catalog.json`: machine-readable catalogue, operating contracts and exact file paths.
- `<skill-name>/SKILL.md`: independently discoverable Agent Skill definition.

A committed source skill is not runtime-installed or admitted. Forge distribution and activation require separate reviewed integration and approval. Validate with `node scripts/validate-lingo-skill-registry.mjs` and `node --test tests/lingo-skill-registry.test.mjs`. Static validation does not replace behavioral pressure tests or independent acceptance.

## Operational overlay

The nine [Operations Rooms](operations-rooms/README.md), [LINGO RECALL](operations-rooms/LINGO-RECALL.md) and SPIDI-LINGO KNOTS reuse the canonical catalog and preserve the 61-specialist count. They are source-level routing and record templates, not runtime admission. Validate with `python3 skills/lingo/operations-rooms/knots.py validate` and run the local tests from that directory. Never commit populated private registers to the public repository.
