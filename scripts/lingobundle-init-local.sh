#!/usr/bin/env bash
set -euo pipefail

if ! command -v sqlite3 >/dev/null 2>&1; then
  printf 'SQLite CLI (sqlite3) is required. No files were created.\n' >&2
  exit 127
fi

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
SCHEMA_FILE="$REPO_ROOT/docs/lingobundle/evidence-schema.sql"
if [[ ! -s "$SCHEMA_FILE" ]]; then
  printf 'LINGObundle evidence schema is missing: %s\n' "$SCHEMA_FILE" >&2
  exit 1
fi

DB_PATH="${LINGOBUNDLE_DB_PATH:-.lingobundle/evidence.sqlite3}"
DB_DIR="$(dirname "$DB_PATH")"
mkdir -p "$DB_DIR"
umask 077

sqlite3 "$DB_PATH" < "$SCHEMA_FILE"

printf 'Initialized local LINGObundle evidence database: %s\n' "$DB_PATH"
printf 'Local metadata only. Do not store credentials, tokens, personal data, or production records.\n'
