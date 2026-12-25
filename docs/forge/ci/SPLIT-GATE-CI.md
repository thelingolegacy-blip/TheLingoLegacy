# LINGO Forge Split-Gate CI

**Status:** Implementation scaffold; execution host and immutable base-image digest are operator-provisioned.  
**G02:** HOLD. This pipeline has no G02-clearance or production-deployment authority.

## Purpose

Run repository tests in a network-isolated Docker container from a clean, exact Git commit. Capture build output, test logs, a structured run report and a SHA-256 manifest. This is a portable Forge execution lane and does not depend on GitHub Actions runner admission.

## Prerequisites

- Linux Forge host with Docker Engine and Git.
- A clean clone of `thelingolegacy-blip/TheLingoLegacy`.
- An approved official Node.js 20+ Debian-based OCI image (with the `node` user, Bash and coreutils), referenced by immutable digest (not a mutable tag).
- A storage destination with access controls and retention appropriate for build evidence.

Do not place PATs, deploy credentials, Firebase service-account keys, database passwords or production secrets in the image, repository, command line, or evidence bundle.

## Run

Resolve and verify the approved image digest out-of-band, then run:

```bash
export CI_BASE_IMAGE='node:20-bookworm-slim@sha256:<APPROVED_64_HEX_DIGEST>'
export EXPECTED_COMMIT_SHA='<40-character-source-commit-sha>'
bash scripts/forge-ci/run.sh
```

The placeholder is intentionally not a usable digest. The operator must supply a real, verified digest and record its provenance. The script rejects tag-only image references, dirty worktrees and SHA mismatches.

The runner builds `Dockerfile.ci`, executes the image with networking disabled and a read-only root filesystem, then verifies the generated manifest. The container runs the repository's existing `npm test` script and the Forge CLI syntax/unit tests. Test failures are preserved in the evidence directory and return a nonzero exit.

## Evidence

Each run produces:

- `docker-build.log`
- `container-console.log`
- `repository-tests.log`
- `forge-cli-syntax.log`
- `forge-cli-tests.log`
- `run-report.json`
- `SHA256SUMS.txt`
- `checksum-verification.log`
- `host-metadata.txt`

Keep each run immutable. Verify the manifest against the downloaded artifact bytes after transfer to the evidence store. Never regenerate a manifest over altered evidence.

## Three-run acceptance protocol

1. Select one exact commit SHA and record it in the run register.
2. Run the script three separate times from fresh, clean checkouts of that same SHA.
3. Require exit code zero on all three runs; do not use retries to turn a failed run into a pass.
4. Verify each run's SHA-256 manifest independently after retrieval.
5. Compare source SHA, image digest, toolchain versions, test outcomes and logs across all runs.
6. Have an independent reviewer record acceptance or rejection.

This three-run result is a deterministic container-CI baseline only. It does not satisfy the dedicated G02 runner assignment, successful G02 sentinel, numeric job ID/steps, G02 logs, signed provenance verification, department evidence, or the independent G02 acceptance contract.

## GitHub status reporting

An optional status reporter is included at `scripts/forge-ci/post-status.sh`. To enable it, set `FORGE_POST_GITHUB_STATUS=true`, `GITHUB_REPOSITORY`, and provide `GITHUB_TOKEN` from the host secret manager. The credential must have commit-status write permission only. The runner posts `success` or `failure` to the exact tested SHA after artifact checksum verification. Never store the credential in Git, Docker build arguments, image layers, logs or evidence. Status reporting does not grant deployment permissions or change branch protection.

## Security boundaries

- No network access from the test container.
- Read-only container root; temporary scratch space only.
- No privileged Docker socket mounted inside the test container.
- No production credentials.
- Build host remains responsible for image provenance, isolation, patching, backup and operator access.
- This scaffold does not create a runner host, register GitHub runners, sign provenance, upload evidence to external storage, or configure GitHub branch protection.

## G02 and release

The Forge manifest and gate policy remain authoritative. This lane cannot alter `.forge/manifest.yaml`, clear G02, promote production, update DNS/routes, or authorize payments. G02 stays HOLD until the complete acceptance contract is independently satisfied and a human release authorization is recorded.
