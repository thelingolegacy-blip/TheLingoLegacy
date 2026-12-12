#!/usr/bin/env bash
set -Eeuo pipefail

# LINGO Forge finalizer: additive, idempotent, and fail-closed.
# Run from any directory inside the repository. This script never deploys,
# changes Cloudflare resources, alters secrets, or clears a governance hold.

ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$ROOT"

mkdir -p .forge/artifacts .forge/governance scripts
touch .forge/artifacts/.gitkeep

ensure_ignore_rule() {
  local rule="$1"
  grep -Fqx -- "$rule" .gitignore 2>/dev/null || printf '%s\n' "$rule" >> .gitignore
}

touch .gitignore
ensure_ignore_rule "# LINGO Forge generated evidence (keep governance source tracked)"
ensure_ignore_rule ".forge/artifacts/*"
ensure_ignore_rule "!.forge/artifacts/.gitkeep"
ensure_ignore_rule ".wrangler/"
ensure_ignore_rule "wrangler.local.toml"
ensure_ignore_rule "node_modules/"
ensure_ignore_rule "dist/"
ensure_ignore_rule "build/"
ensure_ignore_rule ".next/"
ensure_ignore_rule "out/"
ensure_ignore_rule "coverage/"
ensure_ignore_rule "*.tsbuildinfo"
ensure_ignore_rule ".env"
ensure_ignore_rule ".env.*"
ensure_ignore_rule "!.env.example"
ensure_ignore_rule "*.pem"
ensure_ignore_rule "*.key"

fail() {
  printf 'LINGO Forge finalization: BLOCKED — %s\n' "$*" >&2
  exit 2
}

[[ -f .forge/manifest.yaml ]] || fail "canonical .forge/manifest.yaml is missing; refusing to synthesize governance state."
grep -Eq 'active_hold:[[:space:]]*G02' .forge/manifest.yaml || fail "manifest does not preserve active_hold G02."
grep -Eq 'production_deployments:[[:space:]]*BLOCKED' .forge/manifest.yaml || fail "manifest does not block production deployments."
grep -Eq 'G05:.*status:[[:space:]]*LOCKED|G05:.*LOCKED' .forge/manifest.yaml || fail "manifest does not show G05 locked."

# Ensure governance source and migration files are not accidentally ignored.
for tracked_path in .forge/manifest.yaml .forge/governance/policy.rego migrations/0001_forge_init.sql; do
  if git check-ignore -q "$tracked_path" 2>/dev/null; then
    fail "Git ignore rules unexpectedly exclude $tracked_path."
  fi
done

# The full pipeline must be explicitly installed; do not report a false PASS.
node -e '
const p = require("./package.json");
if (!p.scripts || !p.scripts["forge:verify"]) process.exit(3);
' 2>/dev/null || fail "npm script forge:verify is not defined in package.json; G02–G04 execution is not available yet."

printf '%s\n' "LINGO Forge files finalized. Starting the repository-defined G02–G04 verification pipeline."
npm run forge:verify
