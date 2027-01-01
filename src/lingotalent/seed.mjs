/**
 * SAMPLE / DEMO data for LINGOtalent.
 * Every row is labeled sample=1. These are fictional preview accounts,
 * not real people, partners, or live bookings.
 */
export const SAMPLE_NOTICE = 'SAMPLE DATA — fictional preview accounts, not real talent or partners.';

const SAMPLE_ACCOUNTS = [
  {
    account_id: 'sample_mira',
    lingo_subject: 'preview:sample_mira',
    handle: 'mira.voss',
    display_name: 'Mira Voss (SAMPLE)',
    attested_age: 27,
    role: 'member',
    verified_rater: 1,
    verified_poster: 0,
    profile: {
      headline: 'SAMPLE · screen and stage performer',
      bio: 'Fictional preview portfolio for LINGOtalent. Not a real booking profile.',
      skills: ['screen acting', 'voice', 'stage combat'],
      credits: ['SAMPLE short: Night Ledger', 'SAMPLE workshop: City Stage'],
      availability: 'open',
      discoverable: 1,
      theme_id: 'crimson',
      background_id: 'aurora-stage',
      sound_id: 'legacy-chime',
      sound_opt_in: 0,
    },
  },
  {
    account_id: 'sample_andre',
    lingo_subject: 'preview:sample_andre',
    handle: 'andre.cole',
    display_name: 'Andre Cole (SAMPLE)',
    attested_age: 31,
    role: 'member',
    verified_rater: 1,
    verified_poster: 0,
    profile: {
      headline: 'SAMPLE · music director and pianist',
      bio: 'Fictional preview musician. Sample scores only.',
      skills: ['piano', 'arrangement', 'music direction'],
      credits: ['SAMPLE session: Gold Line EP'],
      availability: 'limited',
      discoverable: 1,
      theme_id: 'goldline',
      background_id: 'gold-atelier',
      sound_id: 'studio-pulse',
      sound_opt_in: 0,
    },
  },
  {
    account_id: 'sample_jordan',
    lingo_subject: 'preview:sample_jordan',
    handle: 'jordan.hale',
    display_name: 'Jordan Hale (SAMPLE)',
    attested_age: 17,
    role: 'member',
    verified_rater: 0,
    verified_poster: 0,
    profile: {
      headline: 'SAMPLE · teen creator, mature filter on',
      bio: 'Fictional 17-year-old preview account used to demonstrate the under-18 filter.',
      skills: ['illustration'],
      credits: ['SAMPLE zine: After School Lines'],
      availability: 'open',
      discoverable: 1,
      theme_id: 'obsidian',
      background_id: 'night-grid',
      sound_id: null,
      sound_opt_in: 0,
    },
  },
  {
    account_id: 'sample_riley',
    lingo_subject: 'preview:sample_riley',
    handle: 'riley.poster',
    display_name: 'Riley Poster (SAMPLE)',
    attested_age: 34,
    role: 'member',
    verified_rater: 1,
    verified_poster: 1,
    profile: {
      headline: 'SAMPLE · verified opportunity poster',
      bio: 'Fictional verified poster. Not a studio partner.',
      skills: ['casting coordination'],
      credits: [],
      availability: 'closed',
      discoverable: 0,
      theme_id: 'royal',
      background_id: 'night-grid',
      sound_id: null,
      sound_opt_in: 0,
    },
  },
  {
    account_id: 'sample_mod',
    lingo_subject: 'preview:sample_mod',
    handle: 'mod.preview',
    display_name: 'Preview Moderator (SAMPLE)',
    attested_age: 29,
    role: 'moderator',
    verified_rater: 1,
    verified_poster: 0,
    profile: {
      headline: 'SAMPLE · moderation preview',
      bio: 'Fictional moderator account for the report queue.',
      skills: [],
      credits: [],
      availability: 'closed',
      discoverable: 0,
      theme_id: 'obsidian',
      background_id: 'night-grid',
      sound_id: null,
      sound_opt_in: 0,
    },
  },
  {
    account_id: 'sample_public',
    lingo_subject: 'preview:sample_public',
    handle: 'public.member',
    display_name: 'Public Member (SAMPLE)',
    attested_age: 22,
    role: 'member',
    verified_rater: 0,
    verified_poster: 0,
    profile: {
      headline: 'SAMPLE · audience member',
      bio: 'Fictional adult member used to rate talent and send DMs in preview.',
      skills: [],
      credits: [],
      availability: 'closed',
      discoverable: 0,
      theme_id: 'obsidian',
      background_id: 'crimson-veil',
      sound_id: null,
      sound_opt_in: 0,
    },
  },
];

export async function seedSampleData(store, now = Date.now()) {
  const existing = await store.first('SELECT account_id FROM lingotalent_accounts WHERE sample = 1 LIMIT 1');
  if (existing) return { seeded: false, notice: SAMPLE_NOTICE };

  for (const account of SAMPLE_ACCOUNTS) {
    await store.run(
      `INSERT INTO lingotalent_accounts
        (account_id, lingo_subject, handle, display_name, attested_age, age_assurance_level, role, verified_rater, verified_poster, sample, created_at)
       VALUES (?, ?, ?, ?, ?, 'attested', ?, ?, ?, 1, ?)`,
      [account.account_id, account.lingo_subject, account.handle, account.display_name, account.attested_age, account.role, account.verified_rater, account.verified_poster, now - 86400000 * 20],
    );
    const profile = account.profile;
    await store.run(
      `INSERT INTO lingotalent_profiles
        (account_id, headline, bio, skills_json, credits_json, availability, discoverable, theme_id, background_id, sound_id, sound_opt_in, sample, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
      [account.account_id, profile.headline, profile.bio, JSON.stringify(profile.skills), JSON.stringify(profile.credits), profile.availability, profile.discoverable, profile.theme_id, profile.background_id, profile.sound_id, profile.sound_opt_in, now],
    );
  }

  await store.run(
    `UPDATE lingotalent_profiles SET background_kind = 'animated', accent_id = 'crimson', frame_id = 'gold-line', badge_id = 'open-for-hire' WHERE account_id = 'sample_mira'`,
  );
  await store.run(
    `UPDATE lingotalent_profiles SET background_id = 'amber-gradient', background_kind = 'gradient', accent_id = 'gold', frame_id = 'ivory-plate', badge_id = 'verified-craft' WHERE account_id = 'sample_andre'`,
  );

  await store.run(
    `INSERT INTO lingotalent_posts (post_id, author_id, body, content_rating, sample, created_at)
     VALUES (?, ?, ?, 'general', 1, ?)`,
    ['sample_post_1', 'sample_mira', 'SAMPLE: Reel notes from a fictional night shoot. Talent gets seen here first.', now - 3600000],
  );
  await store.run(
    `INSERT INTO lingotalent_posts (post_id, author_id, body, content_rating, sample, created_at)
     VALUES (?, ?, ?, 'mature', 1, ?)`,
    ['sample_post_mature', 'sample_andre', 'SAMPLE mature theme: a dark rehearsal scene with harsh language, no sexual content.', now - 1800000],
  );
  await store.run(
    `INSERT INTO lingotalent_ratings (rating_id, talent_id, rater_id, score, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    ['sample_rating_1', 'sample_mira', 'sample_andre', 9, 'SAMPLE rating', now - 7200000],
  );
  await store.run(
    `INSERT INTO lingotalent_ratings (rating_id, talent_id, rater_id, score, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    ['sample_rating_2', 'sample_mira', 'sample_public', 8, 'SAMPLE rating', now - 7000000],
  );
  await store.run(
    `INSERT INTO lingotalent_bookings (booking_id, talent_id, poster_id, status, sample, created_at)
     VALUES (?, ?, ?, 'completed', 1, ?)`,
    ['sample_booking_1', 'sample_mira', 'sample_riley', now - 86400000],
  );
  await store.run(
    `INSERT INTO lingotalent_ratings (rating_id, talent_id, rater_id, score, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    ['sample_rating_3', 'sample_mira', 'sample_riley', 9, 'SAMPLE completed-booking rating', now - 6800000],
  );
  await store.run(
    `INSERT INTO lingotalent_ratings (rating_id, talent_id, rater_id, score, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    ['sample_rating_4', 'sample_andre', 'sample_mira', 8, 'SAMPLE rating', now - 6600000],
  );
  await store.run(
    `INSERT INTO lingotalent_opportunities
      (opportunity_id, poster_id, title, body, kind, public_url, pay_to_apply, content_rating, sample, created_at)
     VALUES (?, ?, ?, ?, 'verified_post', NULL, 0, 'general', 1, ?)`,
    ['sample_opp_1', 'sample_riley', 'SAMPLE: paid table-read for original short', 'Fictional verified-poster call. Talent never pays to apply. Not a studio partnership.', now - 5400000],
  );
  await store.run(
    `INSERT INTO lingotalent_opportunities
      (opportunity_id, poster_id, title, body, kind, public_url, pay_to_apply, content_rating, sample, created_at)
     VALUES (?, NULL, ?, ?, 'public_opening', ?, 0, 'general', 1, ?)`,
    ['sample_opp_public', 'SAMPLE public opening link', 'Clearly labeled public listing. Not a LINGO partner and not an official studio relationship.', 'https://example.com/public-opening-sample', now - 5000000],
  );
  await store.run(
    `INSERT INTO lingotalent_blocklist (entry_id, kind, value, reason, created_at)
     VALUES (?, 'term', ?, ?, ?)`,
    ['sample_block_1', 'sexual solicitation', 'Owner policy: no sexual content', now],
  );

  return { seeded: true, notice: SAMPLE_NOTICE, accounts: SAMPLE_ACCOUNTS.map((account) => account.handle) };
}

export { SAMPLE_ACCOUNTS };
