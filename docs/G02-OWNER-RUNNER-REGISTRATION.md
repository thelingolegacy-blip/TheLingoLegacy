# G02 owner runner registration

This is the repository-side setup for the dedicated G02 runner. It does not register the machine, clear G02, or authorize a production deploy.

G02 stays **FAIL / UNVERIFIED** until a real runner executes the sentinel and an independent reviewer accepts the evidence in `docs/G02-ACCEPTANCE-CONTRACT.md`.

## Canonical identity

| Item | Required value |
|---|---|
| Repository | `thelingolegacy-blip/TheLingoLegacy` |
| Runner name | `lingo-legacy-g02` |
| Labels | `self-hosted`, `linux`, `x64`, `lingo-g02` |
| Scope | Repository runner. This account is a personal user, so do not pass `--runnergroup`. |
| Host | Dedicated Linux x64 machine owned by the repository owner |

Do not remove `lingo-g02`. Do not substitute `ubuntu-latest` to make a queued job look healthy.

Several G02 workflows currently keep the canonical labels and also set `if: ${{ false }}`. That hold stays in place. Registering the runner does not lift it.

## What the owner must do

1. On the dedicated Linux x64 machine, confirm Docker, Git, and GitHub CLI are installed.
2. Sign in with GitHub CLI as a repository administrator: `gh auth login`.
3. Open **Settings → Actions → Runners**:  
   https://github.com/thelingolegacy-blip/TheLingoLegacy/settings/actions/runners
4. If `lingo-legacy-g02` is already listed, repair that registration. Do not create a second runner with the same name.
5. From a checkout of this repository, review `ops/github-runner/README.md` and `docs/G02-SELF-HOSTED-RUNNER-RECOVERY.md`.
6. Request a short-lived registration token from the Settings page or with:  
   `gh api --method POST repos/thelingolegacy-blip/TheLingoLegacy/actions/runners/registration-token`
7. Configure the runner with the exact name and labels above. Keep the token off chat, logs, and git.
8. Start the runner service and leave it online.

The existing container helper is:

```bash
cd ops/github-runner
bash ./bootstrap.sh
```

That helper expects the older recovery branch named in its README. Prefer the current `main` runner docs if the helper and this file disagree, and keep the labels above either way.

## What to check afterward

- The runner appears **Idle** or **Online** in repository Settings.
- Its labels are exactly `self-hosted`, `linux`, `x64`, and `lingo-g02`.
- The runner name is `lingo-legacy-g02`.
- A later, separately authorized sentinel run shows `runner_id > 0`, instantiated steps, retrievable logs, and the required evidence artifact.
- G02 remains HOLD until that evidence is independently reviewed. A queued job is not a pass.

## What this repository will not do

- It will not register the owner’s machine.
- It will not mark G02 PASS.
- It will not deploy production.
