# Forge CLI — Client Spine evidence commands

These commands are implemented in the existing canonical Forge CLI package. They do not create a separate control plane.

## Evidence generation

Generate a new, unsigned SHA-256 manifest for an explicit list of repository-relative files:

```sh
node packages/forge-cli/bin/forge.mjs evidence-generate \
  --candidate-id client-spine-v2.1-candidate-001 \
  --repository thelingolegacy-blip/TheLingoLegacy \
  --commit-sha <full-40-character-commit-sha> \
  --files packages/forge-cli/bin/forge.mjs,packages/forge-cli/lib/client-spine-evidence.mjs \
  --output .forge/evidence/candidates/client-spine-v2.1-candidate-001/evidence-bundle.json
```

The output is created with exclusive file creation. It will not overwrite an existing manifest. Paths must be repository-relative, regular files, unique, free of NUL bytes, symlink components, and traversal segments. Repository identity must be an exact owner/name pair.

## Evidence verification

Verify the exact manifest and referenced files without modifying them:

```sh
node packages/forge-cli/bin/forge.mjs evidence-verify \
  --manifest .forge/evidence/candidates/client-spine-v2.1-candidate-001/evidence-bundle.json
```

A successful result is named `PASS_INTEGRITY_ONLY`. It confirms only that the listed local file sizes and SHA-256 digests match the unsigned manifest. It does not establish:
- LINGOforge worker admission or trusted execution;
- source repository/commit authenticity beyond the declared fields;
- protected signing or signer identity;
- attestation provenance or artifact storage immutability;
- independent reviewer acceptance;
- G01–G05 gate acceptance or release authorization.

The verifier is read-only. A failed verification exits nonzero and reports the mismatch. It never repairs or regenerates evidence.

## Tests

The package test command includes 18 authored positive and negative evidence/pipeline tests across the evidence-integrity, evidence-hardening and pipeline suites. These tests are authored, not yet recorded as passed:

```sh
npm --prefix packages/forge-cli test
```

Run this only in the admitted LINGOforge environment when collecting trusted execution evidence. The latest six GitHub Actions jobs failed before runner allocation (runner_id=0, no runner name, no job steps); they did not execute the test suite. A local run is diagnostic only and cannot satisfy G02/G03.

## Security and scope

- No provider APIs, Wrangler, Cloudflare, Firebase, payment, deployment, rollback or D1 recovery commands are called.
- No secrets are required or accepted by these commands.
- No canonical gate state is modified.
- SHA-256 is an integrity digest, not a digital signature.

## Read-only pipeline precheck

The structured precheck reports every stage and always distinguishes local checksum integrity from trusted execution:

```sh
node packages/forge-cli/bin/forge.mjs pipeline-verify \
  --manifest-path .forge/manifest.yaml \
  --evidence-manifest .forge/evidence/candidates/client-spine-v2.1-candidate-001/evidence-bundle.json
```

It emits JSON to stdout only and does not write a report or contact providers. The current implementation intentionally returns `BLOCKED` because it does not yet integrate authenticated LINGOforge worker provenance, protected signing, independent acceptance, or release authorization. It records canonical manifest presence and digest only; it does not claim semantic YAML validation. This command is a diagnostic precheck, not a gate evaluator.

The structured report contract is defined in `packages/forge-cli/schemas/client-spine-pipeline-report.schema.json`. The precheck emits that shape, but semantic schema validation of the emitted report remains a separate test/validation task; do not infer that merely storing the schema means it has been enforced.
