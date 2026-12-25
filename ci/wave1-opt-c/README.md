# Wave 1 Option C — isolated container + commit status

This track does not use GitHub Actions. It runs the exact candidate checkout in a disposable Docker container, then reports the terminal result to the GitHub Commit Status API.

## Preconditions

- Docker Engine on a trusted external host.
- Checkout at the exact candidate commit; `git rev-parse HEAD` must equal `OPT_C_SHA`.
- A short-lived GitHub token scoped to this repository with **Commit statuses: read/write** and **Contents: read**.
- Do not pass the token into the container. The host reporter alone uses it.

## Run

```bash
export GITHUB_REPOSITORY=thelingolegacy-blip/TheLingoLegacy
export OPT_C_SHA="$(git rev-parse HEAD)"
export GITHUB_TOKEN="..." # supply via secure secret injection, never commit it
bash ci/wave1-opt-c/run-and-report.sh
```

The reporter posts `pending`, builds the image, runs the verification with network disabled, then posts `success` only when the complete script exits zero. Any build/test failure posts `failure`. It validates repository and SHA before posting.

## Acceptance boundary

The verification runs the repository Node test suite, Forge CLI unit tests, and read-only Forge status while asserting the checked-in G02 and production holds. It does not execute G02, create runner admission, establish signed provenance, or authorize deployment. A successful commit status is an external CI result—not independent G02 acceptance.

Do not add `forge/wave1-opt-c` to protected-branch required checks until the external host has run this exact SHA repeatedly and the status reporter and execution evidence have been independently reviewed.
