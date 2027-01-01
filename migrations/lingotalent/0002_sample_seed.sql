-- SAMPLE / DEMO seed for LINGOtalent preview databases only.
-- These rows are fictional. They are not real people, partners, or bookings.
-- Do not apply this file to a production database.

INSERT OR IGNORE INTO lingotalent_accounts
  (account_id, lingo_subject, handle, display_name, attested_age, age_assurance_level, role, verified_rater, verified_poster, sample, created_at)
VALUES
  ('sample_mira', 'preview:sample_mira', 'mira.voss', 'Mira Voss (SAMPLE)', 27, 'attested', 'member', 1, 0, 1, 1767225600000),
  ('sample_andre', 'preview:sample_andre', 'andre.cole', 'Andre Cole (SAMPLE)', 31, 'attested', 'member', 1, 0, 1, 1767225600000),
  ('sample_jordan', 'preview:sample_jordan', 'jordan.hale', 'Jordan Hale (SAMPLE)', 17, 'attested', 'member', 0, 0, 1, 1767225600000),
  ('sample_riley', 'preview:sample_riley', 'riley.poster', 'Riley Poster (SAMPLE)', 34, 'attested', 'member', 1, 1, 1, 1767225600000),
  ('sample_mod', 'preview:sample_mod', 'mod.preview', 'Preview Moderator (SAMPLE)', 29, 'attested', 'moderator', 1, 0, 1, 1767225600000),
  ('sample_public', 'preview:sample_public', 'public.member', 'Public Member (SAMPLE)', 22, 'attested', 'member', 0, 0, 1, 1767225600000);
