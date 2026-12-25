#!/usr/bin/env bash
set -u

STRICT=0
if [[ "${1:-}" == "--strict" ]]; then STRICT=1; fi

PASS=0
MISSING=0
WARN=0

section() { printf '\n== %s ==\n' "$1"; }
check_cmd() {
  local label="$1" cmd="$2" version_args="$3"
  if command -v "$cmd" >/dev/null 2>&1; then
    local version
    version="$( "$cmd" $version_args 2>&1 | head -n 1 || true )"
    printf '[FOUND] %-14s %s\n' "$label" "${version:-version unavailable}"
    PASS=$((PASS + 1))
  else
    printf '[MISSING] %-12s command=%s\n' "$label" "$cmd"
    MISSING=$((MISSING + 1))
  fi
}
check_file() {
  local label="$1" path="$2"
  if [[ -f "$path" ]]; then
    printf '[FOUND] %-14s %s\n' "$label" "$path"
    PASS=$((PASS + 1))
  else
    printf '[NOT FOUND] %-10s %s\n' "$label" "$path"
    WARN=$((WARN + 1))
  fi
}

section "LINGObundle"
printf 'Mode: read-only diagnostics; no installs, logins, writes, or deployments.\n'
printf 'Working directory: %s\n' "$PWD"

section "Toolchain"
check_cmd "Git" git "--version"
check_cmd "SQLite" sqlite3 "-version"
check_cmd "Flutter" flutter "--version"
check_cmd "Dart" dart "--version"
check_cmd "Wrangler" wrangler "--version"
check_cmd "Supabase" supabase "--version"
check_cmd "Firebase" firebase "--version"

if command -v docker >/dev/null 2>&1; then
  check_cmd "Docker" docker "--version"
elif command -v podman >/dev/null 2>&1; then
  check_cmd "Podman" podman "--version"
else
  printf '[MISSING] %-12s docker or podman\n' "Containers"
  MISSING=$((MISSING + 1))
fi

section "Repository checkout"
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  printf '[FOUND] Git checkout\n'
  printf '  branch: %s\n' "$(git branch --show-current 2>/dev/null || printf 'detached')"
  printf '  commit: %s\n' "$(git rev-parse HEAD 2>/dev/null || printf 'unknown')"
  if [[ -z "$(git status --porcelain 2>/dev/null)" ]]; then
    printf '  working tree: clean\n'
  else
    printf '  working tree: changes present (not modified by doctor)\n'
    WARN=$((WARN + 1))
  fi
else
  printf '[MISSING] Not inside a Git checkout\n'
  MISSING=$((MISSING + 1))
fi

section "Repository configuration"
check_file "Flutter manifest" "pubspec.yaml"
check_file "Firebase config" "firebase.json"
check_file "Firebase alias" ".firebaserc"
check_file "Cloudflare config" "wrangler.jsonc"
check_file "Node manifest" "package.json"
if [[ -f "supabase/config.toml" ]]; then
  check_file "Supabase config" "supabase/config.toml"
else
  printf '[INFO] Supabase config not present; CLI remains optional until local Supabase setup is reviewed.\n'
  WARN=$((WARN + 1))
fi

section "Summary"
printf 'Found: %d | Missing tools/checkout: %d | Warnings: %d\n' "$PASS" "$MISSING" "$WARN"
if [[ "$STRICT" -eq 1 && "$MISSING" -gt 0 ]]; then
  printf 'STRICT RESULT: FAIL (one or more tools or Git checkout missing).\n'
  exit 1
fi
printf 'RESULT: diagnostics complete. Missing optional tools do not imply repository failure.\n'
exit 0
