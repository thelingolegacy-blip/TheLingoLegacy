#!/usr/bin/env bash
set -Eeuo pipefail

: "${GITHUB_TOKEN:?Set a short-lived token with commit-status write and repository contents read}"
: "${GITHUB_REPOSITORY:?Set GITHUB_REPOSITORY}"
: "${OPT_C_SHA:?Set OPT_C_SHA to the exact candidate commit SHA}"

[[ "$GITHUB_REPOSITORY" == "thelingolegacy-blip/TheLingoLegacy" ]] || { echo "Unexpected repository." >&2; exit 2; }
[[ "$OPT_C_SHA" =~ ^[0-9a-f]{40}$ ]] || { echo "OPT_C_SHA must be a 40-character commit SHA." >&2; exit 2; }
[[ "$(git rev-parse HEAD)" == "$OPT_C_SHA" ]] || { echo "Checkout HEAD does not match OPT_C_SHA." >&2; exit 2; }

API="https://api.github.com/repos/$GITHUB_REPOSITORY/statuses/$OPT_C_SHA"
CONTEXT="forge/wave1-opt-c"
post_status() {
  local state="$1" description="$2"
  local payload
  payload="$(printf '{"state":"%s","context":"%s","description":"%s"}' "$state" "$CONTEXT" "$description")"
  curl --fail --silent --show-error --request POST "$API" \
    --header "Accept: application/vnd.github+json" \
    --header "Authorization: Bearer $GITHUB_TOKEN" \
    --header "X-GitHub-Api-Version: 2022-11-28" \
    --header "Content-Type: application/json" \
    --data-binary "$payload" >/dev/null
}
post_status pending "Running isolated Wave 1 verification; G02 remains held"

image="lingo-wave1-option-c:$OPT_C_SHA"
state="failure"
description="Isolated Wave 1 verification failed"
cleanup() { docker image rm "$image" >/dev/null 2>&1 || true; }
trap cleanup EXIT

if docker build --pull --file ci/wave1-opt-c/Dockerfile --tag "$image" . &&
   docker run --rm --network none --env GATE_G02_HOLD=true --env GITHUB_REPOSITORY="$GITHUB_REPOSITORY" --env GITHUB_SHA="$OPT_C_SHA" "$image"; then
  state="success"
  description="Wave 1 verification passed; G02 remains held"
fi

post_status "$state" "$description"
echo "COMMIT_STATUS=$state context=$CONTEXT sha=$OPT_C_SHA"
[[ "$state" == "success" ]]
