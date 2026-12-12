# LINGO LEGACY CLI

One TypeScript command engine, two entry points:

- `lingo` — standalone CLI
- `gh lingo` — GitHub CLI extension shim

## Requirements

- Node.js 20+
- npm
- Git
- GitHub CLI (`gh`) for repository commands
- Optional: Wrangler and Supabase CLI for their respective diagnostics

## Build and use

```sh
cd packages/lingo-cli
npm install
npm run build
npm link
lingo help
```

From the repository root, after building, use the GitHub CLI extension shim:

```sh
gh extension install .
gh lingo help
```

The extension launcher is `gh-lingo` at the repository root and delegates to the shared compiled TypeScript engine.

## Commands

`init`, `status`, `doctor`, `repair`, `github`, `g02`, `cloudflare`, `supabase`, `liquidators`, `verify`, `report`, `release`.\n\nThe `liquidators` diagnostic recognizes the Bots, Workers, Hosts, and Supervisors role map. It reports whether `LINGO_LIQUIDATORS_URL` and `LINGO_LIQUIDATORS_TOKEN` are present without displaying secrets. It does not claim runtime connectivity or start/assign agents.

## Safety contract

Read-only by default. `repair --apply` is limited to `git fetch --all --prune`. No command dispatches workflows, admits/enables runners, modifies secrets, deploys, changes DNS, processes payments, or releases production. The release command only evaluates explicit environment gate declarations and never performs a release. G02 workflow existence or a queued run is not proof of runner admission.
