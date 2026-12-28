-- Isolated staging migration; do not apply to existing production D1.
CREATE TABLE ambient_jobs (
 id TEXT PRIMARY KEY, owner_id TEXT, anon_hash TEXT UNIQUE,
 audience TEXT NOT NULL CHECK(audience IN ('shared','campus','legacy')),
 job_type TEXT NOT NULL CHECK(job_type IN ('read_sync','podcast_brief','qa_pack','batch_voice','format_clean','corridor_pack_build','field_log_export','voice_wakeup_route')),
 mode TEXT NOT NULL CHECK(mode='local_byo'),
 provider TEXT NOT NULL CHECK(provider IN ('local','web_speech','byok')),
 input_ref TEXT NOT NULL CHECK(input_ref='ephemeral://client'),
 status TEXT NOT NULL CHECK(status IN ('queued','running','done','failed','expired')),
 expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL,
 CHECK((owner_id IS NULL)!=(anon_hash IS NULL))
);
CREATE INDEX ambient_owner ON ambient_jobs(owner_id,created_at);
CREATE INDEX ambient_expiry ON ambient_jobs(expires_at);
CREATE TABLE ambient_outbox (
 job_id TEXT PRIMARY KEY REFERENCES ambient_jobs(id) ON DELETE CASCADE,
 sent_at INTEGER, acknowledged_at INTEGER, attempts INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE ambient_rate (bucket TEXT PRIMARY KEY, count INTEGER NOT NULL, expires_at INTEGER NOT NULL);
CREATE TABLE ambient_wake_nonces (nonce TEXT PRIMARY KEY, expires_at INTEGER NOT NULL);
