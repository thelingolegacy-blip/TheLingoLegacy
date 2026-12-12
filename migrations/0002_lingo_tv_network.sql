-- LINGO TV + AITV Community Hub — staging-first network schema.
-- This migration is NOT applied to any remote database by this commit.
-- Channels start PLANNED; uploads start QUARANTINED; paid rotation and ads start disabled.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS tv_channels (
  channel_id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  genre TEXT NOT NULL,
  lifecycle_status TEXT NOT NULL DEFAULT 'PLANNED'
    CHECK (lifecycle_status IN ('PLANNED','READY','ACTIVE','PAUSED','RETIRED')),
  stream_hls_url TEXT,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS media_assets (
  asset_id TEXT PRIMARY KEY,
  owner_principal_id TEXT NOT NULL,
  r2_object_key TEXT NOT NULL UNIQUE,
  sha256 TEXT NOT NULL CHECK (length(sha256) = 64),
  media_type TEXT NOT NULL CHECK (media_type IN ('video/mp4','video/webm')),
  byte_length INTEGER NOT NULL CHECK (byte_length > 0 AND byte_length <= 26214400),
  moderation_status TEXT NOT NULL DEFAULT 'QUARANTINED'
    CHECK (moderation_status IN ('QUARANTINED','PENDING_REVIEW','APPROVED','REJECTED','LOCKED')),
  c2pa_status TEXT NOT NULL DEFAULT 'UNVERIFIED'
    CHECK (c2pa_status IN ('UNVERIFIED','VERIFIED','INVALID','NOT_PRESENT')),
  rights_status TEXT NOT NULL DEFAULT 'UNVERIFIED'
    CHECK (rights_status IN ('UNVERIFIED','APPROVED','REJECTED')),
  duration_seconds INTEGER,
  width INTEGER,
  height INTEGER,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  reviewed_at INTEGER,
  reviewed_by TEXT
);

CREATE TABLE IF NOT EXISTS tv_submissions (
  submission_id TEXT PRIMARY KEY,
  asset_id TEXT NOT NULL UNIQUE REFERENCES media_assets(asset_id),
  channel_id TEXT NOT NULL REFERENCES tv_channels(channel_id),
  creator_principal_id TEXT NOT NULL,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 120),
  description TEXT NOT NULL DEFAULT '' CHECK (length(description) <= 2000),
  rotation_tier TEXT NOT NULL DEFAULT 'COMMUNITY_FREE'
    CHECK (rotation_tier IN ('COMMUNITY_FREE','CREATOR_PRO','PRIME_ROTATION')),
  submission_status TEXT NOT NULL DEFAULT 'PENDING_REVIEW'
    CHECK (submission_status IN ('PENDING_REVIEW','APPROVED','REJECTED','ACTIVE','COMPLETED','LOCKED')),
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  approved_at INTEGER,
  approved_by TEXT
);

CREATE TABLE IF NOT EXISTS rotation_queue (
  submission_id TEXT PRIMARY KEY REFERENCES tv_submissions(submission_id),
  channel_id TEXT NOT NULL REFERENCES tv_channels(channel_id),
  rotation_weight INTEGER NOT NULL DEFAULT 1 CHECK (rotation_weight BETWEEN 1 AND 100),
  plays_remaining INTEGER NOT NULL DEFAULT 0 CHECK (plays_remaining >= 0),
  status TEXT NOT NULL DEFAULT 'PENDING_GATE'
    CHECK (status IN ('PENDING_GATE','ACTIVE','COMPLETED','LOCKED')),
  last_played_at INTEGER,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS sponsored_ads (
  ad_id TEXT PRIMARY KEY,
  sponsor_principal_id TEXT NOT NULL,
  sponsor_name TEXT NOT NULL,
  campaign_title TEXT NOT NULL,
  r2_ad_key TEXT NOT NULL,
  target_genre TEXT,
  target_geo_zip TEXT,
  slot_tier TEXT NOT NULL CHECK (slot_tier IN ('STANDARD','PRIMETIME','TAKEOVER')),
  impressions_purchased INTEGER NOT NULL CHECK (impressions_purchased > 0),
  impressions_delivered INTEGER NOT NULL DEFAULT 0 CHECK (impressions_delivered >= 0),
  campaign_status TEXT NOT NULL DEFAULT 'PENDING_APPROVAL'
    CHECK (campaign_status IN ('PENDING_APPROVAL','APPROVED','ACTIVE','PAUSED','COMPLETED','LOCKED')),
  payment_status TEXT NOT NULL DEFAULT 'NOT_REQUIRED'
    CHECK (payment_status IN ('NOT_REQUIRED','PENDING','VERIFIED','REFUNDED','FAILED')),
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS community_hub_posts (
  post_id TEXT PRIMARY KEY,
  submission_id TEXT NOT NULL UNIQUE REFERENCES tv_submissions(submission_id),
  creator_principal_id TEXT NOT NULL,
  moderation_status TEXT NOT NULL DEFAULT 'PENDING_REVIEW'
    CHECK (moderation_status IN ('PENDING_REVIEW','APPROVED','REJECTED','HIDDEN')),
  upvotes INTEGER NOT NULL DEFAULT 0 CHECK (upvotes >= 0),
  featured_rank INTEGER NOT NULL DEFAULT 0 CHECK (featured_rank >= 0),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS community_votes (
  post_id TEXT NOT NULL REFERENCES community_hub_posts(post_id),
  voter_principal_id TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (post_id, voter_principal_id)
);

CREATE TABLE IF NOT EXISTS boost_ledger_entries (
  entry_id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES community_hub_posts(post_id),
  principal_id TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('EARNED','PROMOTIONAL')),
  amount INTEGER NOT NULL CHECK (amount > 0 AND amount <= 1000),
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS broadcast_claims (
  claim_id TEXT PRIMARY KEY,
  channel_id TEXT NOT NULL REFERENCES tv_channels(channel_id),
  submission_id TEXT REFERENCES tv_submissions(submission_id),
  ad_id TEXT REFERENCES sponsored_ads(ad_id),
  status TEXT NOT NULL DEFAULT 'LEASED'
    CHECK (status IN ('LEASED','DELIVERED','EXPIRED','FAILED')),
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE UNIQUE INDEX IF NOT EXISTS one_live_broadcast_claim_per_channel
  ON broadcast_claims(channel_id) WHERE status = 'LEASED';

CREATE TABLE IF NOT EXISTS delivery_events (
  delivery_id TEXT PRIMARY KEY,
  claim_id TEXT NOT NULL UNIQUE REFERENCES broadcast_claims(claim_id),
  channel_id TEXT NOT NULL,
  submission_id TEXT,
  ad_id TEXT,
  delivered_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS lingo_tv_audit_events (
  event_id TEXT PRIMARY KEY,
  actor_principal_id TEXT,
  event_type TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('ALLOW','DENY','PENDING','APPROVE','REJECT')),
  correlation_id TEXT NOT NULL,
  details_json TEXT NOT NULL DEFAULT '{}',
  occurred_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS lingo_tv_idempotency (
  principal_id TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  request_sha256 TEXT NOT NULL,
  response_json TEXT,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  expires_at INTEGER NOT NULL,
  PRIMARY KEY (principal_id, idempotency_key)
);

CREATE INDEX IF NOT EXISTS tv_submissions_channel_status
  ON tv_submissions(channel_id, submission_status, created_at);
CREATE INDEX IF NOT EXISTS rotation_queue_eligible
  ON rotation_queue(channel_id, status, rotation_weight DESC, last_played_at);
CREATE INDEX IF NOT EXISTS sponsored_ads_eligible
  ON sponsored_ads(campaign_status, payment_status, slot_tier, impressions_delivered);
CREATE INDEX IF NOT EXISTS hub_feed_rank
  ON community_hub_posts(moderation_status, featured_rank DESC, upvotes DESC);
CREATE INDEX IF NOT EXISTS broadcast_claim_expiry
  ON broadcast_claims(status, expires_at);
CREATE INDEX IF NOT EXISTS tv_audit_correlation
  ON lingo_tv_audit_events(correlation_id, occurred_at);

CREATE TRIGGER IF NOT EXISTS lingo_tv_audit_no_update
BEFORE UPDATE ON lingo_tv_audit_events
BEGIN SELECT RAISE(ABORT, 'LINGO TV audit events are append-only'); END;
CREATE TRIGGER IF NOT EXISTS lingo_tv_audit_no_delete
BEFORE DELETE ON lingo_tv_audit_events
BEGIN SELECT RAISE(ABORT, 'LINGO TV audit events are append-only'); END;

INSERT OR IGNORE INTO tv_channels (channel_id, slug, title, genre, lifecycle_status) VALUES
  ('ch-ai-cinema', 'ai-cinema', 'AI Cinema & Drama', 'AI Cinema', 'PLANNED'),
  ('ch-sci-fi', 'sci-fi', 'Sci-Fi & Fantasy Worlds', 'Sci-Fi', 'PLANNED'),
  ('ch-indie-rotation', 'indie-rotation', 'Indie Creator Rotation', 'Indie Rotation', 'PLANNED'),
  ('ch-ai-music', 'ai-music', 'AI Music & Audiovisuals', 'Music', 'PLANNED');
