# LINGO Forge Repository Scaffold — Implementation Status

## Scope delivered in this branch

- Declarative Forge manifest with eight execution departments and the 15-department organizational registry reference.
- G01–G05 gate policy and explicit production block.
- JSON evidence schema.
- CI startup audit tracker and machine-readable G02 hold checklist.
- OPA Rego G02 policy requiring clean bootstrap evidence, canonical runner, all department attestations, security, signed provenance, independent review and human G02-only approval.
- Zero-dependency Node.js Forge CLI with `status` and fail-closed `verify`.
- Eight department execution contracts.
- Hosted bootstrap baseline workflow explicitly marked as non-G02.
- Gatekeeper workflow that verifies local evidence and has no deployment permissions or deployment steps.

## Deliberate limitations

- The hosted bootstrap workflow is a general repository/toolchain diagnostic only. It cannot clear G02.
- The CLI computes hashes of present files but does not claim to validate signatures, trust roots, artifact download provenance, or reviewer independence.
- G02 remains HOLD until the canonical self-hosted runner meets every predicate in `docs/G02-ACCEPTANCE-CONTRACT.md`.
- Department contracts describe required evidence; they do not fabricate outputs or claim every stack is installed.
- No production deployment, DNS/Worker route, Firebase production, Supabase, payment, secret, billing or data mutation is performed by this scaffold.

## Validation planned

Run `node --check packages/forge-cli/bin/forge.mjs` and `node --test packages/forge-cli/test/forge.test.mjs` in CI. YAML/OPA semantic validation and full multi-stack department pipelines remain follow-up implementation tasks.
