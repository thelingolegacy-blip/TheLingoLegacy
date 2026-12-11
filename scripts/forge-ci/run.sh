#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || {
  echo "ERROR: run this script from a Git working tree." >&2; exit 2;
}
cd "$ROOT"

: "${CI_BASE_IMAGE:?Set CI_BASE_IMAGE to a Node 20+ image pinned by @sha256:<64-hex-digest>}"
if [[ ! "$CI_BASE_IMAGE" =~ @sha256:[a-f0-9]{64}$ ]]; then
  echo "ERROR: CI_BASE_IMAGE must end in @sha256:<64 lowercase hex characters>." >&2
  exit 2
fi
if [[ "$(id -u)" -eq 0 ]]; then echo "ERROR: do not run Forge CI as root." >&2; exit 2; fi
command -v docker >/dev/null || { echo "ERROR: Docker is required on the Forge host." >&2; exit 2; }
command -v sha256sum >/dev/null || { echo "ERROR: sha256sum is required." >&2; exit 2; }

EXPECTED="${EXPECTED_COMMIT_SHA:-$(git rev-parse HEAD)}"
ACTUAL="$(git rev-parse HEAD)"
if [[ "$EXPECTED" != "$ACTUAL" ]]; then
  echo "ERROR: checkout SHA mismatch: expected $EXPECTED, found $ACTUAL" >&2
  exit 2
fi
if [[ -n "$(git status --porcelain)" ]]; then
  echo "ERROR: working tree is dirty; use a clean, exact-commit checkout." >&2
  exit 2
fi

RUN_ID="${FORGE_RUN_ID:-local-$(date -u +%Y%m%dT%H%M%SZ)-$$}"
if [[ ! "$RUN_ID" =~ ^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$ ]]; then
  echo "ERROR: FORGE_RUN_ID must be 1-128 safe filename characters (letters, digits, dot, underscore, hyphen) and start with a letter or digit." >&2
  exit 2
fi

EVIDENCE_ROOT="${FORGE_EVIDENCE_DIR:-$ROOT/.lingobundle/split-gate}"
mkdir -p "$EVIDENCE_ROOT"
EVIDENCE_ROOT="$(cd "$EVIDENCE_ROOT" && pwd -P)"
EVIDENCE="$EVIDENCE_ROOT/$RUN_ID"
if [[ -e "$EVIDENCE" || -L "$EVIDENCE" ]]; then
  echo "ERROR: evidence run path already exists; choose a unique FORGE_RUN_ID: $EVIDENCE" >&2
  exit 2
fi
(umask 077 && mkdir "$EVIDENCE")

IMAGE="lingo-forge-ci:${ACTUAL:0:12}"
printf 'source_sha=%s\nrun_id=%s\nbase_image=%s\n' "$ACTUAL" "$RUN_ID" "$CI_BASE_IMAGE" > "$EVIDENCE/host-metadata.txt"

docker build --pull --build-arg "CI_BASE_IMAGE=$CI_BASE_IMAGE" -f Dockerfile.ci -t "$IMAGE" . 2>&1 | tee "$EVIDENCE/docker-build.log"
IMAGE_ID="$(docker image inspect --format '{{.Id}}' "$IMAGE")"
printf 'image_id=%s\n' "$IMAGE_ID" >> "$EVIDENCE/host-metadata.txt"

set +e
docker run --rm --network=none --read-only \
  --tmpfs /tmp:rw,nosuid,nodev,size=1g \
  --user "$(id -u):$(id -g)" \
  --mount "type=bind,src=$EVIDENCE,dst=/evidence" \
  --env "HOME=/tmp/forge-home" \
  --env "SOURCE_COMMIT_SHA=$ACTUAL" \
  --env "FORGE_RUN_ID=$RUN_ID" \
  --env "FORGE_BASE_IMAGE=$CI_BASE_IMAGE" \
  "$IMAGE" 2>&1 | tee "$EVIDENCE/container-console.log"
RUN_EXIT=${PIPESTATUS[0]}
set -e

printf 'container_exit_code=%s\n' "$RUN_EXIT" >> "$EVIDENCE/host-metadata.txt"
(
  cd "$EVIDENCE"
  find . -maxdepth 1 -type f ! -name SHA256SUMS.txt ! -name checksum-verification.log -printf '%f\n' | LC_ALL=C sort | while IFS= read -r file; do sha256sum "$file"; done > SHA256SUMS.txt
)
(cd "$EVIDENCE" && sha256sum -c SHA256SUMS.txt) | tee "$EVIDENCE/checksum-verification.log"

echo "Evidence directory: $EVIDENCE"
echo "Source commit: $ACTUAL"
echo "Container exit: $RUN_EXIT"

if [[ "${FORGE_POST_GITHUB_STATUS:-false}" == "true" ]]; then
  export SOURCE_COMMIT_SHA="$ACTUAL"
  export FORGE_STATUS="failure"
  if [[ "$RUN_EXIT" -eq 0 ]]; then FORGE_STATUS="success"; fi
  bash scripts/forge-ci/post-status.sh
fi
exit "$RUN_EXIT"
