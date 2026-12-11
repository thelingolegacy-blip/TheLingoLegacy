PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS bundle_runs (
  run_id TEXT PRIMARY KEY,
  source_repository TEXT NOT NULL,
  source_commit TEXT NOT NULL,
  started_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  operator_label TEXT,
  outcome TEXT NOT NULL DEFAULT 'RECORDED'
    CHECK (outcome IN ('RECORDED','PASS','FAIL','BLOCKED'))
);
CREATE TABLE IF NOT EXISTS checks (
  check_id INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id TEXT NOT NULL REFERENCES bundle_runs(run_id) ON DELETE CASCADE,
  check_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PASS','FAIL','WARN','SKIP')),
  detail TEXT,
  checked_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS artifacts (
  artifact_id INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id TEXT NOT NULL REFERENCES bundle_runs(run_id) ON DELETE CASCADE,
  artifact_name TEXT NOT NULL,
  sha256 TEXT NOT NULL CHECK (length(sha256) = 64),
  relative_path TEXT NOT NULL,
  recorded_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_checks_run_id ON checks(run_id);
CREATE INDEX IF NOT EXISTS idx_artifacts_run_id ON artifacts(run_id);
