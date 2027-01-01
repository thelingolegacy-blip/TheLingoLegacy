-- Profile visual kit for LINGOtalent. Safe to apply after 0001.
ALTER TABLE lingotalent_profiles ADD COLUMN accent_id TEXT NOT NULL DEFAULT 'crimson';
ALTER TABLE lingotalent_profiles ADD COLUMN frame_id TEXT NOT NULL DEFAULT 'gold-line';
ALTER TABLE lingotalent_profiles ADD COLUMN badge_id TEXT NOT NULL DEFAULT 'none';
ALTER TABLE lingotalent_profiles ADD COLUMN background_kind TEXT NOT NULL DEFAULT 'image';
