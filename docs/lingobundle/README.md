# LINGObundle

**Purpose:** a local-first, reproducible toolchain entry point for the canonical THE LINGO LEGACY repository.

Source: `thelingolegacy-blip/TheLingoLegacy`  
Baseline branch: `main`  
Bootstrap branch: `feat/lingobundle-toolchain-bootstrap`

## Toolchain

| Tool | Role | Detection |
|---|---|---|
| Git + local checkout | Source identity, branch and working-tree state | `git` |
| SQLite CLI | Local evidence/index databases; no production data | `sqlite3` |
| Flutter / Dart | Mobile and Dart validation | `flutter`, `dart` |
| Wrangler CLI | Cloudflare configuration and local validation | `wrangler` |
| Supabase CLI | Optional local database stack and migrations | `supabase` |
| Firebase CLI | Firebase project/emulator tooling | `firebase` |
| Docker or Podman | Optional local container runtime | `docker` or `podman` |

The repository currently declares Flutter dependencies in the root `pubspec.yaml`, Firebase emulator configuration in `firebase.json`, Cloudflare Worker routing in `wrangler.jsonc`, and a Node test suite in `package.json`. The root `.firebaserc` selects `lingo-legacy-staging`. LINGObundle reports these facts; it does not change project selection.

## Quick start

From a clean local clone:

```bash
git clone https://github.com/thelingolegacy-blip/TheLingoLegacy.git
cd TheLingoLegacy
bash scripts/lingobundle-doctor.sh
```

Optional strict mode fails if any listed CLI is missing:

```bash
bash scripts/lingobundle-doctor.sh --strict
```

Initialize the local-only SQLite evidence index (requires the SQLite CLI):

```bash
npm run lingobundle:init
```

The database defaults to `.lingobundle/evidence.sqlite3`; override it with `LINGOBUNDLE_DB_PATH`. It stores source commit identifiers, check outcomes, and artifact SHA-256 metadata only—not credentials or production records.

Run the repository's Node tests, including the focused LINGObundle contract tests:

```bash
npm test
node --test scripts/tests/lingobundle.test.mjs
```

Run Flutter checks only after reviewing the app target and installing dependencies:

```bash
flutter pub get
flutter analyze
flutter test
```

Use the repository's existing Firebase and Wrangler configuration for local inspection:

```bash
firebase emulators:exec --only firestore "echo emulator-ready"
wrangler dev --local
```

Supabase CLI is an optional capability. No Supabase project configuration was found at the repository root during bootstrap; do not assume a Supabase project or database is configured. Add a reviewed `supabase/config.toml` and migrations before using `supabase start`.

## Safety boundaries

- The doctor is read-only: it prints tool versions and repository/configuration presence.
- It does not install software, authenticate, read secret values, create databases, start containers, alter cloud resources, or deploy.
- Never commit `.env`, `.dev.vars`, service-account files, tokens, private keys, database passwords, or generated credentials.
- Use local/emulator resources for development. Keep staging and production projects separate.
- Wrangler configuration contains production route declarations. Do not run `wrangler deploy` as part of bootstrap.
- Do not run Firebase deploy, Supabase db push, container image publication, DNS changes, migrations against remote systems, or live payment activation from this bundle.
- Existing release governance remains authoritative: Preserve → Repair → Verify → Accept → Authorize → Release.
- G02 remains FAIL / UNVERIFIED until actual runner execution, logs, and artifact evidence are independently verified. LINGObundle does not bypass this gate.

## Current repository integration facts

- Root Flutter package: `pubspec.yaml`; SDK constraint `>=3.0.0 <4.0.0`.
- Firebase CLI configuration: `firebase.json`; Firestore emulator port `8080`.
- Firebase default project alias: `lingo-legacy-staging`.
- Cloudflare Worker config: `wrangler.jsonc`; production worker name `thelingolegacyv-5`.
- Node engine: `>=20`; test command: `npm test`.
- Supabase CLI config: not present at repository root at bootstrap time.
- Docker application image: intentionally not defined in `docker/README.md`; do not invent an application container runtime.

## Files

- `lingo-bundle.yaml` — machine-readable toolchain and safety contract.
- `scripts/lingobundle-doctor.sh` — read-only environment and checkout diagnostic.
- `scripts/lingobundle-init-local.sh` — local-only SQLite evidence database initializer.
- `docs/lingobundle/evidence-schema.sql` — evidence database schema.
- `scripts/tests/lingobundle.test.mjs` — focused manifest and safety contract tests.

## Acceptance checklist

1. Clone the canonical repository and record the exact commit SHA.
2. Run the doctor in normal and strict modes; retain output as local evidence.
3. Review each missing tool against the intended task; do not install blindly.
4. Run targeted tests only after dependencies are available.
5. Independently inspect logs, generated artifacts, and checksums.
6. Keep all production changes behind existing approval and release gates.
