-- LINGO MEDIA INTAKE & BROADCAST GATE v1.0
-- Additive D1 migration. Apply only to a dedicated staging database after review.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS media_upload_sessions (
  session_id TEXT PRIMARY KEY,
  owner_principal_id TEXT NOT NULL,
  token_sha256 TEXT NOT NULL UNIQUE CHECK (length(token_sha256) = 64),
  declared_media_type TEXT NOT NULL CHECK (declared_media_type IN ('video/mp4','video/webm')),
  declared_byte_length INTEGER NOT NULL CHECK (declared_byte_length > 0 AND declared_byte_length <= 26214400),
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','CONSUMED','EXPIRED','REVOKED')),
  expires_at INTEGER NOT NULL,
  consumed_at INTEGER,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS media_inspection_results (
  asset_id TEXT PRIMARY KEY REFERENCES media_assets(asset_id),
  detected_media_type TEXT NOT NULL,
  byte_length INTEGER NOT NULL CHECK (byte_length > 0),
  sha256 TEXT NOT NULL CHECK (length(sha256) = 64),
  integrity_status TEXT NOT NULL CHECK (integrity_status IN ('PASS','FAIL','UNVERIFIED')),
  malware_status TEXT NOT NULL CHECK (malware_status IN ('CLEAN','DETECTED','UNVERIFIED')),
  duration_seconds REAL,
  width INTEGER,
  height INTEGER,
  aspect_ratio REAL,
  c2pa_status TEXT NOT NULL CHECK (c2pa_status IN ('VERIFIED','INVALID','NOT_PRESENT','UNSUPPORTED','UNVERIFIED')),
  c2pa_manifest_hash TEXT,
  inspector_version TEXT NOT NULL,
  inspected_at INTEGER NOT NULL DEFAULT (unixepoch()),
  CHECK (duration_seconds IS NULL OR duration_seconds > 0),
  CHECK (width IS NULL OR width > 0),
  CHECK (height IS NULL OR height > 0),
  CHECK (aspect_ratio IS NULL OR aspect_ratio > 0),
  CHECK (c2pa_status != 'VERIFIED' OR (c2pa_manifest_hash IS NOT NULL AND length(c2pa_manifest_hash) = 64))
);

CREATE TABLE IF NOT EXISTS media_moderation_cases (
  case_id TEXT PRIMARY KEY,
  asset_id TEXT NOT NULL UNIQUE REFERENCES media_assets(asset_id),
  submission_id TEXT REFERENCES tv_submissions(submission_id),
  owner_principal_id TEXT NOT NULL,
  case_status TEXT NOT NULL DEFAULT 'OPEN' CHECK (case_status IN ('OPEN','IN_REVIEW','APPROVED','REJECTED','ESCALATED','WITHDRAWN')),
  automated_safety_status TEXT NOT NULL DEFAULT 'UNVERIFIED' CHECK (automated_safety_status IN ('SAFE','REVIEW_REQUIRED','BLOCKED','UNVERIFIED')),
  child_safety_status TEXT NOT NULL DEFAULT 'UNVERIFIED' CHECK (child_safety_status IN ('CLEAR','BLOCKED','UNVERIFIED')),
  rights_status TEXT NOT NULL DEFAULT 'UNVERIFIED' CHECK (rights_status IN ('VERIFIED','REJECTED','UNVERIFIED')),
  reviewer_principal_id TEXT,
  reviewer_reason_code TEXT,
  reviewer_notes TEXT,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  reviewed_at INTEGER
);

CREATE TABLE IF NOT EXISTS media_moderation_events (
  event_id TEXT PRIMARY KEY,
  case_id TEXT NOT NULL REFERENCES media_moderation_cases(case_id),
  actor_principal_id TEXT,
  event_type TEXT NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('ALLOW','DENY','PENDING','APPROVE','REJECT','ESCALATE')),
  reason_code TEXT,
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS media_approval_receipts (
  receipt_id TEXT PRIMARY KEY,
  asset_id TEXT NOT NULL UNIQUE REFERENCES media_assets(asset_id),
  case_id TEXT NOT NULL UNIQUE REFERENCES media_moderation_cases(case_id),
  submission_id TEXT REFERENCES tv_submissions(submission_id),
  reviewer_principal_id TEXT NOT NULL,
  inspection_sha256 TEXT NOT NULL CHECK (length(inspection_sha256) = 64),
  approval_policy_version TEXT NOT NULL,
  approved_at INTEGER NOT NULL DEFAULT (unixepoch()),
  receipt_sha256 TEXT NOT NULL UNIQUE CHECK (length(receipt_sha256) = 64)
);

CREATE INDEX IF NOT EXISTS media_sessions_owner_expiry ON media_upload_sessions(owner_principal_id, status, expires_at);
CREATE INDEX IF NOT EXISTS media_cases_status_created ON media_moderation_cases(case_status, created_at);
CREATE INDEX IF NOT EXISTS media_events_case_time ON media_moderation_events(case_id, created_at);

-- A receipt can only be minted for a human-approved case with safe automation,
-- verified rights, clean integrity/malware inspection, and a real inspection record.
CREATE TRIGGER IF NOT EXISTS media_receipt_requires_all_gates
BEFORE INSERT ON media_approval_receipts
BEGIN
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM media_moderation_cases c
    JOIN media_inspection_results i ON i.asset_id = c.asset_id
    WHERE c.case_id = NEW.case_id
      AND c.asset_id = NEW.asset_id
      AND c.case_status = 'APPROVED'
      AND c.reviewer_principal_id = NEW.reviewer_principal_id
      AND c.automated_safety_status = 'SAFE'
      AND c.child_safety_status = 'CLEAR'
      AND c.rights_status = 'VERIFIED'
      AND i.integrity_status = 'PASS'
      AND i.malware_status = 'CLEAN'
      AND i.duration_seconds IS NOT NULL
      AND i.width IS NOT NULL AND i.height IS NOT NULL
      AND i.c2pa_status NOT IN ('INVALID','UNVERIFIED')
      AND i.sha256 = NEW.inspection_sha256
  ) THEN RAISE(ABORT, 'approval receipt requires all verified gates') END;
END;

CREATE TRIGGER IF NOT EXISTS media_receipts_no_update
BEFORE UPDATE ON media_approval_receipts
BEGIN SELECT RAISE(ABORT, 'media approval receipts are immutable'); END;
CREATE TRIGGER IF NOT EXISTS media_receipts_no_delete
BEFORE DELETE ON media_approval_receipts
BEGIN SELECT RAISE(ABORT, 'media approval receipts are immutable'); END;

-- No queue entry can become eligible without a matching immutable approval receipt.
CREATE TRIGGER IF NOT EXISTS rotation_requires_media_receipt_insert
BEFORE INSERT ON rotation_queue
WHEN NEW.status = 'ACTIVE'
BEGIN
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM tv_submissions s
    JOIN media_approval_receipts r ON r.asset_id = s.asset_id
    JOIN media_assets a ON a.asset_id = s.asset_id
    WHERE s.submission_id = NEW.submission_id
      AND s.submission_status IN ('APPROVED','ACTIVE')
      AND a.moderation_status = 'APPROVED'
      AND a.rights_status = 'APPROVED'
  ) THEN RAISE(ABORT, 'broadcast eligibility requires verified media approval receipt') END;
END;

CREATE TRIGGER IF NOT EXISTS rotation_requires_media_receipt_update
BEFORE UPDATE OF status ON rotation_queue
WHEN NEW.status = 'ACTIVE'
BEGIN
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM tv_submissions s
    JOIN media_approval_receipts r ON r.asset_id = s.asset_id
    JOIN media_assets a ON a.asset_id = s.asset_id
    WHERE s.submission_id = NEW.submission_id
      AND s.submission_status IN ('APPROVED','ACTIVE')
      AND a.moderation_status = 'APPROVED'
      AND a.rights_status = 'APPROVED'
  ) THEN RAISE(ABORT, 'broadcast eligibility requires verified media approval receipt') END;
END;

CREATE TRIGGER IF NOT EXISTS media_asset_identity_immutable
BEFORE UPDATE OF asset_id, owner_principal_id, r2_object_key, sha256 ON media_assets
BEGIN SELECT RAISE(ABORT, 'media asset identity and content digest are immutable'); END;

CREATE TRIGGER IF NOT EXISTS media_moderation_events_no_update
BEFORE UPDATE ON media_moderation_events
BEGIN SELECT RAISE(ABORT, 'moderation events are append-only'); END;
CREATE TRIGGER IF NOT EXISTS media_moderation_events_no_delete
BEFORE DELETE ON media_moderation_events
BEGIN SELECT RAISE(ABORT, 'moderation events are append-only'); END;
