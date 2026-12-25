#!/usr/bin/env bash
set -Eeuo pipefail

: "${GITHUB_TOKEN:?Provide a short-lived GitHub credential with commit-status write permission only.}"
: "${GITHUB_REPOSITORY:?Set GITHUB_REPOSITORY=owner/repository.}"
: "${SOURCE_COMMIT_SHA:?Set SOURCE_COMMIT_SHA to the exact 40-character tested commit.}"
: "${FORGE_STATUS:?Set FORGE_STATUS to success, failure, error, or pending.}"

if [[ ! "$SOURCE_COMMIT_SHA" =~ ^[a-f0-9]{40}$ ]]; then
  echo "ERROR: SOURCE_COMMIT_SHA must be a full 40-character SHA." >&2; exit 2
fi
case "$FORGE_STATUS" in success|failure|error|pending) ;; *) echo "ERROR: invalid FORGE_STATUS." >&2; exit 2 ;; esac
if [[ ! "$GITHUB_REPOSITORY" =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]]; then
  echo "ERROR: invalid GITHUB_REPOSITORY." >&2; exit 2
fi
command -v curl >/dev/null || { echo "ERROR: curl is required." >&2; exit 2; }

DESCRIPTION="LINGO Forge isolated container CI: $FORGE_STATUS"
PAYLOAD="{\"state\":\"$FORGE_STATUS\",\"context\":\"lingo-forge/split-gate\",\"description\":\"$DESCRIPTION\"}"
printf 'header = "Authorization: Bearer %s"\nheader = "Accept: application/vnd.github+json"\nheader = "X-GitHub-Api-Version: 2022-11-28"\n' "$GITHUB_TOKEN" |
  curl --config - --silent --show-error --fail \
    --request POST \
    "https://api.github.com/repos/$GITHUB_REPOSITORY/statuses/$SOURCE_COMMIT_SHA" \
    --header "Content-Type: application/json" \
    --data "$PAYLOAD" \
    --output /dev/null
echo "Posted $FORGE_STATUS status for $GITHUB_REPOSITORY@$SOURCE_COMMIT_SHA."
