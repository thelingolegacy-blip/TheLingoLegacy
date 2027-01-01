-- LINGOtalent MVP schema for Cloudflare D1.
-- Sample/demo rows are inserted only by the labeled seed, never by this migration.
-- Anonymous venting is intentionally absent; see docs/LINGOTALENT.md.

CREATE TABLE IF NOT EXISTS lingotalent_accounts (
  account_id TEXT PRIMARY KEY,
  lingo_subject TEXT NOT NULL UNIQUE,
  handle TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  attested_age INTEGER NOT NULL CHECK (attested_age >= 16),
  age_assurance_level TEXT NOT NULL DEFAULT 'attested'
    CHECK (age_assurance_level IN ('attested', 'document', 'provider')),
  role TEXT NOT NULL DEFAULT 'member'
    CHECK (role IN ('member', 'moderator', 'admin')),
  verified_rater INTEGER NOT NULL DEFAULT 0 CHECK (verified_rater IN (0, 1)),
  verified_poster INTEGER NOT NULL DEFAULT 0 CHECK (verified_poster IN (0, 1)),
  sample INTEGER NOT NULL DEFAULT 0 CHECK (sample IN (0, 1)),
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS lingotalent_profiles (
  account_id TEXT PRIMARY KEY REFERENCES lingotalent_accounts(account_id),
  headline TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  skills_json TEXT NOT NULL DEFAULT '[]',
  credits_json TEXT NOT NULL DEFAULT '[]',
  availability TEXT NOT NULL DEFAULT 'open',
  discoverable INTEGER NOT NULL DEFAULT 0 CHECK (discoverable IN (0, 1)),
  theme_id TEXT NOT NULL DEFAULT 'obsidian',
  background_id TEXT NOT NULL DEFAULT 'crimson-veil',
  background_media_key TEXT,
  sound_id TEXT,
  sound_opt_in INTEGER NOT NULL DEFAULT 0 CHECK (sound_opt_in IN (0, 1)),
  sample INTEGER NOT NULL DEFAULT 0 CHECK (sample IN (0, 1)),
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS lingotalent_follows (
  follower_id TEXT NOT NULL,
  followee_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (follower_id, followee_id)
);

CREATE TABLE IF NOT EXISTS lingotalent_posts (
  post_id TEXT PRIMARY KEY,
  author_id TEXT NOT NULL,
  body TEXT NOT NULL,
  media_key TEXT,
  media_type TEXT,
  content_rating TEXT NOT NULL DEFAULT 'general'
    CHECK (content_rating IN ('general', 'mature')),
  hidden INTEGER NOT NULL DEFAULT 0 CHECK (hidden IN (0, 1)),
  sample INTEGER NOT NULL DEFAULT 0 CHECK (sample IN (0, 1)),
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS lingotalent_likes (
  post_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (post_id, account_id)
);

CREATE TABLE IF NOT EXISTS lingotalent_replies (
  reply_id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL,
  author_id TEXT NOT NULL,
  body TEXT NOT NULL,
  content_rating TEXT NOT NULL DEFAULT 'general'
    CHECK (content_rating IN ('general', 'mature')),
  hidden INTEGER NOT NULL DEFAULT 0 CHECK (hidden IN (0, 1)),
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS lingotalent_ratings (
  rating_id TEXT PRIMARY KEY,
  talent_id TEXT NOT NULL,
  rater_id TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score BETWEEN 1 AND 10),
  note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  UNIQUE (talent_id, rater_id)
);

CREATE TABLE IF NOT EXISTS lingotalent_bookings (
  booking_id TEXT PRIMARY KEY,
  talent_id TEXT NOT NULL,
  poster_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('completed', 'cancelled')),
  sample INTEGER NOT NULL DEFAULT 0 CHECK (sample IN (0, 1)),
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS lingotalent_opportunities (
  opportunity_id TEXT PRIMARY KEY,
  poster_id TEXT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('verified_post', 'public_opening')),
  public_url TEXT,
  pay_to_apply INTEGER NOT NULL DEFAULT 0 CHECK (pay_to_apply = 0),
  content_rating TEXT NOT NULL DEFAULT 'general'
    CHECK (content_rating IN ('general', 'mature')),
  hidden INTEGER NOT NULL DEFAULT 0 CHECK (hidden IN (0, 1)),
  sample INTEGER NOT NULL DEFAULT 0 CHECK (sample IN (0, 1)),
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS lingotalent_applications (
  application_id TEXT PRIMARY KEY,
  opportunity_id TEXT NOT NULL,
  applicant_id TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  UNIQUE (opportunity_id, applicant_id)
);

CREATE TABLE IF NOT EXISTS lingotalent_threads (
  thread_id TEXT PRIMARY KEY,
  account_a TEXT NOT NULL,
  account_b TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  UNIQUE (account_a, account_b)
);

CREATE TABLE IF NOT EXISTS lingotalent_messages (
  message_id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL,
  sender_id TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS lingotalent_reports (
  report_id TEXT PRIMARY KEY,
  reporter_id TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'actioned', 'dismissed')),
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS lingotalent_blocks (
  blocker_id TEXT NOT NULL,
  blocked_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (blocker_id, blocked_id)
);

CREATE TABLE IF NOT EXISTS lingotalent_blocklist (
  entry_id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('term', 'account')),
  value TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS lingotalent_media (
  media_key TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  content_type TEXT NOT NULL,
  byte_size INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS lingotalent_rate_events (
  event_id TEXT PRIMARY KEY,
  account_id TEXT,
  ip TEXT,
  action TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS lingotalent_sessions (
  session_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  preview INTEGER NOT NULL DEFAULT 0 CHECK (preview IN (0, 1)),
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_lingotalent_posts_created
  ON lingotalent_posts (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lingotalent_profiles_discoverable
  ON lingotalent_profiles (discoverable);
CREATE INDEX IF NOT EXISTS idx_lingotalent_reports_status
  ON lingotalent_reports (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lingotalent_rate_events_action
  ON lingotalent_rate_events (action, created_at DESC);
