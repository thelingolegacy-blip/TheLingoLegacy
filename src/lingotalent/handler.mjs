import { readRuntimeFlags } from './flags.mjs';
import {
  ACCENT_LIBRARY,
  BACKGROUND_LIBRARY,
  BADGE_LIBRARY,
  FRAME_LIBRARY,
  REPORT_REASONS,
  SOUND_LIBRARY,
  THEME_LIBRARY,
  assertAllowedText,
  canViewMature,
  containsPayToApplyLanguage,
  filterByAge,
  inferContentRating,
  isUnder18,
  isValidHandle,
  normalizeHandle,
} from './policy.mjs';
import { clampScore, computeTalentScore, rankScoreboard } from './ratings.mjs';
import { issuePreviewToken, randomId, resolveIdentity, sha256Hex } from './identity.mjs';
import { SAMPLE_ACCOUNTS, SAMPLE_NOTICE, seedSampleData } from './seed.mjs';

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
};

const RATE_LIMITS = Object.freeze({
  rating: { windowMs: 60 * 60 * 1000, max: 20 },
  post: { windowMs: 60 * 60 * 1000, max: 30 },
  reply: { windowMs: 60 * 60 * 1000, max: 60 },
  dm: { windowMs: 60 * 60 * 1000, max: 40 },
  report: { windowMs: 60 * 60 * 1000, max: 15 },
  apply: { windowMs: 60 * 60 * 1000, max: 20 },
  preview: { windowMs: 60 * 60 * 1000, max: 30 },
});

const MAX_JSON_BYTES = 16 * 1024;
const MAX_MEDIA_BYTES = 8 * 1024 * 1024;
const ALLOWED_MEDIA = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'video/mp4', 'video/webm']);

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

function clientIp(request) {
  return String(request.headers.get('cf-connecting-ip') || '').trim().slice(0, 64) || 'unknown';
}

async function readJson(request, maxBytes = MAX_JSON_BYTES) {
  const contentType = String(request.headers.get('content-type') || '').split(';', 1)[0].trim().toLowerCase();
  if (contentType !== 'application/json') return { ok: false, status: 415, error: 'Content-Type must be application/json.' };
  const raw = await request.arrayBuffer();
  if (raw.byteLength > maxBytes) return { ok: false, status: 413, error: 'Request body is too large.' };
  try {
    const value = JSON.parse(new TextDecoder().decode(raw));
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return { ok: false, status: 400, error: 'JSON request body must be an object.' };
    }
    return { ok: true, value };
  } catch {
    return { ok: false, status: 400, error: 'Request body must contain valid JSON.' };
  }
}

function parseJsonArray(value) {
  try {
    const parsed = JSON.parse(value || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function publicAccount(row) {
  if (!row) return null;
  return {
    account_id: row.account_id,
    handle: row.handle,
    display_name: row.display_name,
    role: row.role,
    verified_rater: Boolean(row.verified_rater),
    verified_poster: Boolean(row.verified_poster),
    sample: Boolean(row.sample),
    attested_age_band: Number(row.attested_age) < 18 ? '16-17' : '18+',
    age_assurance_level: row.age_assurance_level,
  };
}

async function blocklistTerms(store) {
  const rows = await store.all("SELECT value FROM lingotalent_blocklist WHERE kind = 'term'");
  return rows.map((row) => row.value);
}

async function blockedAccountIds(store) {
  const rows = await store.all("SELECT value FROM lingotalent_blocklist WHERE kind = 'account'");
  return new Set(rows.map((row) => row.value));
}

async function isBlockedPair(store, a, b) {
  if (!a || !b) return false;
  const row = await store.first(
    `SELECT blocker_id FROM lingotalent_blocks
     WHERE (blocker_id = ? AND blocked_id = ?) OR (blocker_id = ? AND blocked_id = ?)`,
    [a, b, b, a],
  );
  return Boolean(row);
}

async function enforceRateLimit(store, { accountId, ip, action }) {
  const limit = RATE_LIMITS[action];
  if (!limit) return { ok: true };
  const since = Date.now() - limit.windowMs;
  const row = await store.first(
    `SELECT COUNT(*) AS count FROM lingotalent_rate_events
     WHERE action = ? AND created_at >= ? AND (account_id = ? OR ip = ?)`,
    [action, since, accountId || '', ip || ''],
  );
  if (Number(row?.count || 0) >= limit.max) {
    return { ok: false, status: 429, error: 'Too many requests. Try again later.' };
  }
  await store.run(
    'INSERT INTO lingotalent_rate_events (event_id, account_id, ip, action, created_at) VALUES (?, ?, ?, ?, ?)',
    [randomId('rate'), accountId || null, ip || null, action, Date.now()],
  );
  return { ok: true };
}

async function loadAccountBySubject(store, subject) {
  return store.first('SELECT * FROM lingotalent_accounts WHERE lingo_subject = ?', [subject]);
}

async function loadAccountById(store, accountId) {
  return store.first('SELECT * FROM lingotalent_accounts WHERE account_id = ?', [accountId]);
}

async function loadAccountByHandle(store, handle) {
  return store.first('SELECT * FROM lingotalent_accounts WHERE handle = ?', [handle]);
}

async function requireAccount(request, env, store) {
  const identity = await resolveIdentity(request, env, store);
  if (!identity.ok) return identity;
  const account = identity.accountId
    ? await loadAccountById(store, identity.accountId)
    : await loadAccountBySubject(store, identity.subject);
  return { ok: true, identity, account };
}

async function scoreForTalent(store, talentId) {
  const ratings = await store.all('SELECT * FROM lingotalent_ratings WHERE talent_id = ?', [talentId]);
  const raterIds = [...new Set(ratings.map((rating) => rating.rater_id))];
  const ratersById = new Map();
  for (const raterId of raterIds) {
    const rater = await loadAccountById(store, raterId);
    if (rater) ratersById.set(raterId, rater);
  }
  const bookings = await store.all('SELECT * FROM lingotalent_bookings WHERE talent_id = ?', [talentId]);
  return computeTalentScore({ talentId, ratings, ratersById, bookings });
}

async function profilePayload(store, account, viewer) {
  const profile = await store.first('SELECT * FROM lingotalent_profiles WHERE account_id = ?', [account.account_id]);
  if (!profile) return null;
  if (!profile.discoverable && viewer?.account_id !== account.account_id && viewer?.role !== 'moderator' && viewer?.role !== 'admin') {
    return null;
  }
  const blocked = await blockedAccountIds(store);
  if (blocked.has(account.account_id) && viewer?.account_id !== account.account_id) return null;
  const score = profile.discoverable ? await scoreForTalent(store, account.account_id) : null;
  return {
    account: publicAccount(account),
    headline: profile.headline,
    bio: profile.bio,
    skills: parseJsonArray(profile.skills_json),
    credits: parseJsonArray(profile.credits_json),
    availability: profile.availability,
    discoverable: Boolean(profile.discoverable),
    theme_id: profile.theme_id,
    background_id: profile.background_id,
    background_kind: profile.background_kind || 'image',
    background_media_key: profile.background_media_key,
    accent_id: profile.accent_id || 'crimson',
    frame_id: profile.frame_id || 'gold-line',
    badge_id: profile.badge_id || 'none',
    sound_id: profile.sound_id,
    sound_opt_in: Boolean(profile.sound_opt_in),
    sample: Boolean(profile.sample || account.sample),
    score,
  };
}

async function decoratePost(store, post, viewer) {
  const author = await loadAccountById(store, post.author_id);
  const likes = await store.first('SELECT COUNT(*) AS count FROM lingotalent_likes WHERE post_id = ?', [post.post_id]);
  const replies = await store.all(
    'SELECT * FROM lingotalent_replies WHERE post_id = ? AND hidden = 0 ORDER BY created_at ASC',
    [post.post_id],
  );
  const liked = viewer
    ? Boolean(await store.first('SELECT post_id FROM lingotalent_likes WHERE post_id = ? AND account_id = ?', [post.post_id, viewer.account_id]))
    : false;
  const visibleReplies = [];
  for (const reply of replies) {
    if (viewer && await isBlockedPair(store, viewer.account_id, reply.author_id)) continue;
    const replyAuthor = await loadAccountById(store, reply.author_id);
    visibleReplies.push({
      reply_id: reply.reply_id,
      body: reply.body,
      content_rating: reply.content_rating,
      created_at: reply.created_at,
      author: publicAccount(replyAuthor),
    });
  }
  return {
    post_id: post.post_id,
    body: post.body,
    media_key: post.media_key,
    media_type: post.media_type,
    content_rating: post.content_rating,
    sample: Boolean(post.sample),
    created_at: post.created_at,
    like_count: Number(likes?.count || 0),
    liked,
    author: publicAccount(author),
    replies: filterByAge(visibleReplies, viewer, { matureFilterOn: isUnder18(viewer) }),
  };
}

export function createLingotalentHandler({ store, media, env }) {
  return async function handle(request) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const flags = readRuntimeFlags(env);
    if (!flags.enabled) return json({ ok: false, code: 'LINGOTALENT_DISABLED', error: 'LINGOtalent is disabled.' }, 503);

    if (request.method === 'GET' && path === '/api/lingotalent/status') {
      return json({
        ok: true,
        product: 'LINGOtalent',
        route: '/lingotalent/',
        flags,
        identity: {
          provider: 'LINGO ID',
          public_login: 'gated',
          preview_identity: flags.previewIdentity,
        },
        sample_notice: SAMPLE_NOTICE,
        anonymous_venting: {
          enabled: false,
          placeholder: true,
          note: 'Anonymous venting is not in the MVP.',
        },
        later_phases: ['LINGO inbox/email', 'calls', 'licensed payouts such as Stripe Connect', 'anonymous mode'],
      });
    }

    if (request.method === 'GET' && path === '/api/lingotalent/library') {
      return json({
        ok: true,
        sounds: SOUND_LIBRARY,
        themes: THEME_LIBRARY,
        backgrounds: BACKGROUND_LIBRARY,
        accents: ACCENT_LIBRARY,
        frames: FRAME_LIBRARY,
        badges: BADGE_LIBRARY,
        sound_autoplay: false,
        ui_sound_default: false,
      });
    }

    if (request.method === 'POST' && path === '/api/lingotalent/preview/session') {
      if (!flags.previewIdentity) {
        return json({
          ok: false,
          code: 'LINGO_ID_GATED',
          error: 'LINGO ID public login is gated. Preview sessions are available only on a local or isolated preview run.',
          lingo_id: '/lingo-id/',
        }, 403);
      }
      const limited = await enforceRateLimit(store, { ip: clientIp(request), action: 'preview' });
      if (!limited.ok) return json({ ok: false, error: limited.error }, limited.status);
      const parsed = await readJson(request);
      if (!parsed.ok) return json({ ok: false, error: parsed.error }, parsed.status);
      const handle = normalizeHandle(parsed.value.handle);
      const sample = SAMPLE_ACCOUNTS.find((account) => account.handle === handle);
      if (!sample) return json({ ok: false, error: 'Preview sign-in is limited to labeled SAMPLE accounts.' }, 400);
      const account = await loadAccountById(store, sample.account_id);
      if (!account) return json({ ok: false, error: 'Sample account is not seeded.' }, 503);
      const secret = String(env.LINGOTALENT_PREVIEW_SECRET || '');
      if (secret.length < 16) return json({ ok: false, error: 'Preview secret is not configured.' }, 503);
      const expiresAt = Date.now() + 8 * 60 * 60 * 1000;
      const token = await issuePreviewToken(secret, account.account_id, expiresAt);
      await store.run(
        'INSERT INTO lingotalent_sessions (session_id, account_id, token_hash, preview, expires_at, created_at) VALUES (?, ?, ?, 1, ?, ?)',
        [randomId('sess'), account.account_id, await sha256Hex(token), expiresAt, Date.now()],
      );
      return json({
        ok: true,
        preview: true,
        token,
        expires_at: expiresAt,
        account: publicAccount(account),
        notice: 'SAMPLE preview session. This is not public LINGO ID login.',
      });
    }

    if (request.method === 'POST' && path === '/api/lingotalent/attest') {
      const identity = await resolveIdentity(request, env, store);
      if (!identity.ok) return json({ ok: false, code: identity.code, error: 'LINGO ID session required.', lingo_id: '/lingo-id/' }, identity.status);
      const existing = identity.accountId
        ? await loadAccountById(store, identity.accountId)
        : await loadAccountBySubject(store, identity.subject);
      if (existing) return json({ ok: true, account: publicAccount(existing) });
      const parsed = await readJson(request);
      if (!parsed.ok) return json({ ok: false, error: parsed.error }, parsed.status);
      const age = Number(parsed.value.attested_age);
      if (!Number.isInteger(age) || age < 16) {
        return json({ ok: false, code: 'AGE_GATE', error: 'LINGOtalent is for members 16 and older.' }, 403);
      }
      const handle = normalizeHandle(parsed.value.handle);
      const displayName = String(parsed.value.display_name || handle).trim().slice(0, 48);
      if (!isValidHandle(handle)) return json({ ok: false, error: 'Choose a handle with letters, numbers, dots, or dashes.' }, 400);
      if (await loadAccountByHandle(store, handle)) return json({ ok: false, error: 'That handle is taken.' }, 409);
      const accountId = randomId('acct');
      await store.run(
        `INSERT INTO lingotalent_accounts
          (account_id, lingo_subject, handle, display_name, attested_age, age_assurance_level, role, verified_rater, verified_poster, sample, created_at)
         VALUES (?, ?, ?, ?, ?, 'attested', 'member', 0, 0, 0, ?)`,
        [accountId, identity.subject, handle, displayName, age, Date.now()],
      );
      await store.run(
        `INSERT INTO lingotalent_profiles
          (account_id, headline, bio, skills_json, credits_json, availability, discoverable, theme_id, background_id, sound_opt_in, sample, updated_at)
         VALUES (?, '', '', '[]', '[]', 'open', 0, 'obsidian', 'crimson-veil', 0, 0, ?)`,
        [accountId, Date.now()],
      );
      const account = await loadAccountById(store, accountId);
      return json({
        ok: true,
        account: publicAccount(account),
        age_assurance_level: 'attested',
        stronger_checks: 'document and provider checks can be plugged in later without changing this attestation record.',
      }, 201);
    }

    const mediaMatch = path.match(/^\/api\/lingotalent\/media\/([A-Za-z0-9._-]+)$/);
    if (request.method === 'GET' && mediaMatch) {
      const object = await media.get(mediaMatch[1]);
      if (!object) return json({ ok: false, error: 'Media not found.' }, 404);
      return new Response(object.bytes, {
        status: 200,
        headers: {
          'content-type': object.contentType,
          'cache-control': 'private, max-age=60',
          'x-content-type-options': 'nosniff',
        },
      });
    }

    const auth = await requireAccount(request, env, store);
    const viewer = auth.ok ? auth.account : null;

    if (request.method === 'GET' && path === '/api/lingotalent/me') {
      if (!auth.ok) return json({ ok: false, code: auth.code, error: 'LINGO ID session required.', lingo_id: '/lingo-id/' }, auth.status);
      if (!viewer) return json({ ok: false, code: 'ATTESTATION_REQUIRED', error: 'Age attestation is required before using LINGOtalent.' }, 409);
      return json({
        ok: true,
        account: publicAccount(viewer),
        under_18: isUnder18(viewer),
        mature_filter_default: isUnder18(viewer),
        profile: await profilePayload(store, viewer, viewer),
      });
    }

    if (!auth.ok && request.method !== 'GET') {
      return json({ ok: false, code: auth.code, error: 'LINGO ID session required.', lingo_id: '/lingo-id/' }, auth.status);
    }
    if (auth.ok && !viewer && request.method !== 'GET') {
      return json({ ok: false, code: 'ATTESTATION_REQUIRED', error: 'Age attestation is required before using LINGOtalent.' }, 409);
    }

    if (request.method === 'GET' && path === '/api/lingotalent/feed') {
      const matureFilterOn = !(viewer && !isUnder18(viewer) && url.searchParams.get('mature') === 'show');
      const posts = await store.all('SELECT * FROM lingotalent_posts WHERE hidden = 0 ORDER BY created_at DESC LIMIT 50');
      const blocked = await blockedAccountIds(store);
      const decorated = [];
      for (const post of posts) {
        if (blocked.has(post.author_id)) continue;
        if (viewer && await isBlockedPair(store, viewer.account_id, post.author_id)) continue;
        decorated.push(await decoratePost(store, post, viewer));
      }
      return json({
        ok: true,
        sample_notice: SAMPLE_NOTICE,
        under_18_filter: Boolean(viewer && isUnder18(viewer) && matureFilterOn),
        posts: filterByAge(decorated, viewer, { matureFilterOn: viewer && !isUnder18(viewer) ? matureFilterOn : true }),
      });
    }

    if (request.method === 'POST' && path === '/api/lingotalent/posts') {
      const limited = await enforceRateLimit(store, { accountId: viewer.account_id, ip: clientIp(request), action: 'post' });
      if (!limited.ok) return json({ ok: false, error: limited.error }, limited.status);
      const parsed = await readJson(request);
      if (!parsed.ok) return json({ ok: false, error: parsed.error }, parsed.status);
      const terms = await blocklistTerms(store);
      const allowed = assertAllowedText(parsed.value.body, { terms, field: 'Post' });
      if (!allowed.ok) return json({ ok: false, code: allowed.code, error: allowed.error }, 400);
      const rating = inferContentRating(allowed.value, parsed.value.content_rating);
      if (isUnder18(viewer) && rating === 'mature') {
        return json({ ok: false, code: 'UNDER_18_MATURE', error: 'Accounts under 18 cannot publish mature posts.' }, 403);
      }
      const postId = randomId('post');
      await store.run(
        `INSERT INTO lingotalent_posts (post_id, author_id, body, media_key, media_type, content_rating, hidden, sample, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 0, 0, ?)`,
        [postId, viewer.account_id, allowed.value, parsed.value.media_key || null, parsed.value.media_type || null, rating, Date.now()],
      );
      const post = await store.first('SELECT * FROM lingotalent_posts WHERE post_id = ?', [postId]);
      return json({ ok: true, post: await decoratePost(store, post, viewer) }, 201);
    }

    const likeMatch = path.match(/^\/api\/lingotalent\/posts\/([A-Za-z0-9._-]+)\/like$/);
    if (request.method === 'POST' && likeMatch) {
      const post = await store.first('SELECT * FROM lingotalent_posts WHERE post_id = ? AND hidden = 0', [likeMatch[1]]);
      if (!post) return json({ ok: false, error: 'Post not found.' }, 404);
      await store.run(
        'INSERT OR IGNORE INTO lingotalent_likes (post_id, account_id, created_at) VALUES (?, ?, ?)',
        [post.post_id, viewer.account_id, Date.now()],
      );
      return json({ ok: true });
    }

    const replyMatch = path.match(/^\/api\/lingotalent\/posts\/([A-Za-z0-9._-]+)\/replies$/);
    if (request.method === 'POST' && replyMatch) {
      const limited = await enforceRateLimit(store, { accountId: viewer.account_id, ip: clientIp(request), action: 'reply' });
      if (!limited.ok) return json({ ok: false, error: limited.error }, limited.status);
      const post = await store.first('SELECT * FROM lingotalent_posts WHERE post_id = ? AND hidden = 0', [replyMatch[1]]);
      if (!post) return json({ ok: false, error: 'Post not found.' }, 404);
      if (await isBlockedPair(store, viewer.account_id, post.author_id)) {
        return json({ ok: false, error: 'You cannot reply to this account.' }, 403);
      }
      const parsed = await readJson(request);
      if (!parsed.ok) return json({ ok: false, error: parsed.error }, parsed.status);
      const allowed = assertAllowedText(parsed.value.body, { terms: await blocklistTerms(store), field: 'Reply' });
      if (!allowed.ok) return json({ ok: false, code: allowed.code, error: allowed.error }, 400);
      const rating = inferContentRating(allowed.value, parsed.value.content_rating);
      if (isUnder18(viewer) && rating === 'mature') {
        return json({ ok: false, code: 'UNDER_18_MATURE', error: 'Accounts under 18 cannot publish mature replies.' }, 403);
      }
      const replyId = randomId('reply');
      await store.run(
        `INSERT INTO lingotalent_replies (reply_id, post_id, author_id, body, content_rating, hidden, created_at)
         VALUES (?, ?, ?, ?, ?, 0, ?)`,
        [replyId, post.post_id, viewer.account_id, allowed.value, rating, Date.now()],
      );
      return json({ ok: true, reply_id: replyId }, 201);
    }

    if (request.method === 'POST' && path === '/api/lingotalent/follow') {
      const parsed = await readJson(request);
      if (!parsed.ok) return json({ ok: false, error: parsed.error }, parsed.status);
      const target = await loadAccountByHandle(store, normalizeHandle(parsed.value.handle));
      if (!target) return json({ ok: false, error: 'Account not found.' }, 404);
      if (target.account_id === viewer.account_id) return json({ ok: false, error: 'You cannot follow yourself.' }, 400);
      await store.run(
        'INSERT OR IGNORE INTO lingotalent_follows (follower_id, followee_id, created_at) VALUES (?, ?, ?)',
        [viewer.account_id, target.account_id, Date.now()],
      );
      return json({ ok: true });
    }

    if (request.method === 'POST' && path === '/api/lingotalent/media') {
      const contentType = String(request.headers.get('content-type') || '').split(';', 1)[0].trim().toLowerCase();
      if (!ALLOWED_MEDIA.has(contentType)) return json({ ok: false, error: 'Unsupported media type.' }, 415);
      const bytes = Buffer.from(await request.arrayBuffer());
      if (!bytes.length || bytes.length > MAX_MEDIA_BYTES) return json({ ok: false, error: 'Media must be between 1 byte and 8 MB.' }, 413);
      const key = randomId('media');
      await media.put(key, bytes, contentType);
      await store.run(
        'INSERT INTO lingotalent_media (media_key, owner_id, content_type, byte_size, created_at) VALUES (?, ?, ?, ?, ?)',
        [key, viewer.account_id, contentType, bytes.length, Date.now()],
      );
      return json({ ok: true, media_key: key, media_type: contentType, url: `/api/lingotalent/media/${key}` }, 201);
    }

    if (request.method === 'PUT' && path === '/api/lingotalent/profile') {
      const parsed = await readJson(request);
      if (!parsed.ok) return json({ ok: false, error: parsed.error }, parsed.status);
      const terms = await blocklistTerms(store);
      const headline = String(parsed.value.headline || '').slice(0, 120);
      const bio = String(parsed.value.bio || '').slice(0, 800);
      for (const [field, value] of [['Headline', headline], ['Bio', bio]]) {
        if (!value) continue;
        const allowed = assertAllowedText(value, { terms, field });
        if (!allowed.ok) return json({ ok: false, code: allowed.code, error: allowed.error }, 400);
      }
      const skills = Array.isArray(parsed.value.skills) ? parsed.value.skills.map((item) => String(item).slice(0, 40)).slice(0, 12) : [];
      const credits = Array.isArray(parsed.value.credits) ? parsed.value.credits.map((item) => String(item).slice(0, 80)).slice(0, 12) : [];
      const themeId = THEME_LIBRARY.some((theme) => theme.id === parsed.value.theme_id) ? parsed.value.theme_id : 'obsidian';
      const background = BACKGROUND_LIBRARY.find((item) => item.id === parsed.value.background_id) || BACKGROUND_LIBRARY[0];
      const soundId = SOUND_LIBRARY.some((sound) => sound.id === parsed.value.sound_id) ? parsed.value.sound_id : null;
      const soundOptIn = parsed.value.sound_opt_in === true ? 1 : 0;
      const discoverable = parsed.value.discoverable === true ? 1 : 0;
      const accentId = ACCENT_LIBRARY.some((item) => item.id === parsed.value.accent_id) ? parsed.value.accent_id : 'crimson';
      const frameId = FRAME_LIBRARY.some((item) => item.id === parsed.value.frame_id) ? parsed.value.frame_id : 'gold-line';
      const badgeId = BADGE_LIBRARY.some((item) => item.id === parsed.value.badge_id) ? parsed.value.badge_id : 'none';
      let mediaKey = parsed.value.background_media_key || null;
      if (background.kind === 'upload') {
        if (!mediaKey) return json({ ok: false, error: 'Upload a background image before saving that theme.' }, 400);
        const owned = await store.first(
          'SELECT media_key FROM lingotalent_media WHERE media_key = ? AND owner_id = ?',
          [mediaKey, viewer.account_id],
        );
        if (!owned) return json({ ok: false, error: 'Background upload was not found for this account.' }, 403);
      } else {
        mediaKey = null;
      }
      await store.run(
        `UPDATE lingotalent_profiles SET headline = ?, bio = ?, skills_json = ?, credits_json = ?, availability = ?,
          discoverable = ?, theme_id = ?, background_id = ?, background_kind = ?, background_media_key = ?,
          accent_id = ?, frame_id = ?, badge_id = ?, sound_id = ?, sound_opt_in = ?, updated_at = ?
         WHERE account_id = ?`,
        [headline, bio, JSON.stringify(skills), JSON.stringify(credits), String(parsed.value.availability || 'open').slice(0, 24),
          discoverable, themeId, background.id, background.kind, mediaKey, accentId, frameId, badgeId, soundId, soundOptIn, Date.now(), viewer.account_id],
      );
      return json({ ok: true, profile: await profilePayload(store, viewer, viewer) });
    }

    const profileMatch = path.match(/^\/api\/lingotalent\/profiles\/([a-z0-9._-]+)$/);
    if (request.method === 'GET' && profileMatch) {
      const account = await loadAccountByHandle(store, profileMatch[1]);
      if (!account) return json({ ok: false, error: 'Profile not found.' }, 404);
      const payload = await profilePayload(store, account, viewer);
      if (!payload) return json({ ok: false, error: 'Profile not found.' }, 404);
      return json({ ok: true, profile: payload, sample_notice: payload.sample ? SAMPLE_NOTICE : undefined });
    }

    if (request.method === 'GET' && path === '/api/lingotalent/discover') {
      const query = String(url.searchParams.get('q') || '').trim().toLowerCase();
      if (query.length > 40) return json({ ok: false, error: 'Search is too long.' }, 400);
      const rows = await store.all(
        `SELECT a.*, p.headline, p.skills_json, p.discoverable, p.sample AS profile_sample
         FROM lingotalent_profiles p
         JOIN lingotalent_accounts a ON a.account_id = p.account_id
         WHERE p.discoverable = 1`,
      );
      const blocked = await blockedAccountIds(store);
      const results = [];
      for (const row of rows) {
        if (blocked.has(row.account_id)) continue;
        if (viewer && await isBlockedPair(store, viewer.account_id, row.account_id)) continue;
        const haystack = `${row.handle} ${row.display_name} ${row.headline} ${row.skills_json}`.toLowerCase();
        if (query && !haystack.includes(query)) continue;
        results.push({
          account: publicAccount(row),
          headline: row.headline,
          skills: parseJsonArray(row.skills_json),
          sample: Boolean(row.sample || row.profile_sample),
        });
      }
      return json({
        ok: true,
        discoverable_only: true,
        covert_search: false,
        results,
        sample_notice: SAMPLE_NOTICE,
      });
    }

    if (request.method === 'GET' && path === '/api/lingotalent/scoreboard') {
      const rows = await store.all(
        `SELECT a.* FROM lingotalent_profiles p
         JOIN lingotalent_accounts a ON a.account_id = p.account_id
         WHERE p.discoverable = 1`,
      );
      const entries = [];
      for (const account of rows) {
        const score = await scoreForTalent(store, account.account_id);
        entries.push({
          account: publicAccount(account),
          handle: account.handle,
          ...score,
          sample: Boolean(account.sample),
        });
      }
      return json({ ok: true, scoreboard: rankScoreboard(entries), sample_notice: SAMPLE_NOTICE });
    }

    const scoreMatch = path.match(/^\/api\/lingotalent\/scoreboard\/([a-z0-9._-]+)$/);
    if (request.method === 'GET' && scoreMatch) {
      const account = await loadAccountByHandle(store, scoreMatch[1]);
      if (!account) return json({ ok: false, error: 'Talent not found.' }, 404);
      const profile = await store.first('SELECT discoverable FROM lingotalent_profiles WHERE account_id = ?', [account.account_id]);
      if (!profile?.discoverable) return json({ ok: false, error: 'Talent not found.' }, 404);
      return json({ ok: true, score: await scoreForTalent(store, account.account_id), account: publicAccount(account) });
    }

    if (request.method === 'POST' && path === '/api/lingotalent/ratings') {
      const limited = await enforceRateLimit(store, { accountId: viewer.account_id, ip: clientIp(request), action: 'rating' });
      if (!limited.ok) return json({ ok: false, error: limited.error }, limited.status);
      const parsed = await readJson(request);
      if (!parsed.ok) return json({ ok: false, error: parsed.error }, parsed.status);
      const talent = await loadAccountByHandle(store, normalizeHandle(parsed.value.handle));
      if (!talent) return json({ ok: false, error: 'Talent not found.' }, 404);
      const profile = await store.first('SELECT discoverable FROM lingotalent_profiles WHERE account_id = ?', [talent.account_id]);
      if (!profile?.discoverable) return json({ ok: false, error: 'Only opted-in talent can be rated.' }, 404);
      if (talent.account_id === viewer.account_id) return json({ ok: false, code: 'SELF_RATING', error: 'You cannot rate yourself.' }, 400);
      const score = clampScore(parsed.value.score);
      if (!score) return json({ ok: false, error: 'Score must be an integer from 1 to 10.' }, 400);
      const existing = await store.first(
        'SELECT rating_id FROM lingotalent_ratings WHERE talent_id = ? AND rater_id = ?',
        [talent.account_id, viewer.account_id],
      );
      if (existing) return json({ ok: false, code: 'ALREADY_RATED', error: 'One rating per rater per talent.' }, 409);
      await store.run(
        'INSERT INTO lingotalent_ratings (rating_id, talent_id, rater_id, score, note, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [randomId('rating'), talent.account_id, viewer.account_id, score, String(parsed.value.note || '').slice(0, 240), Date.now()],
      );
      return json({ ok: true, score: await scoreForTalent(store, talent.account_id) }, 201);
    }

    if (request.method === 'GET' && path === '/api/lingotalent/compare') {
      const left = await loadAccountByHandle(store, normalizeHandle(url.searchParams.get('a')));
      const right = await loadAccountByHandle(store, normalizeHandle(url.searchParams.get('b')));
      if (!left || !right) return json({ ok: false, error: 'Choose two opted-in talent profiles.' }, 400);
      const leftProfile = await profilePayload(store, left, viewer);
      const rightProfile = await profilePayload(store, right, viewer);
      if (!leftProfile?.discoverable || !rightProfile?.discoverable) {
        return json({ ok: false, error: 'Compare is limited to opted-in talent.' }, 404);
      }
      return json({ ok: true, left: leftProfile, right: rightProfile });
    }

    if (request.method === 'GET' && path === '/api/lingotalent/opportunities') {
      const rows = await store.all('SELECT * FROM lingotalent_opportunities WHERE hidden = 0 ORDER BY created_at DESC');
      const matureFilterOn = !(viewer && !isUnder18(viewer));
      const items = [];
      for (const row of rows) {
        const poster = row.poster_id ? await loadAccountById(store, row.poster_id) : null;
        items.push({
          opportunity_id: row.opportunity_id,
          title: row.title,
          body: row.body,
          kind: row.kind,
          public_url: row.public_url,
          label: row.kind === 'public_opening'
            ? 'Public opening — not a LINGO partnership'
            : 'Verified poster — not an official studio partner',
          pay_to_apply: false,
          talent_never_pays: true,
          content_rating: row.content_rating,
          sample: Boolean(row.sample),
          poster: publicAccount(poster),
          created_at: row.created_at,
        });
      }
      return json({
        ok: true,
        opportunities: filterByAge(items, viewer, { matureFilterOn }),
        protections: ['Talent never pays to apply', 'Report fake casting', 'No official studio partnerships'],
        sample_notice: SAMPLE_NOTICE,
      });
    }

    if (request.method === 'POST' && path === '/api/lingotalent/opportunities') {
      if (!viewer.verified_poster) {
        return json({ ok: false, code: 'VERIFIED_POSTER_REQUIRED', error: 'Only verified posters can publish opportunities.' }, 403);
      }
      const parsed = await readJson(request);
      if (!parsed.ok) return json({ ok: false, error: parsed.error }, parsed.status);
      const title = String(parsed.value.title || '').trim();
      const body = String(parsed.value.body || '').trim();
      const allowedTitle = assertAllowedText(title, { terms: await blocklistTerms(store), field: 'Title' });
      const allowedBody = assertAllowedText(body, { terms: await blocklistTerms(store), field: 'Opportunity' });
      if (!allowedTitle.ok) return json({ ok: false, error: allowedTitle.error }, 400);
      if (!allowedBody.ok) return json({ ok: false, error: allowedBody.error }, 400);
      if (containsPayToApplyLanguage(`${title} ${body}`) || parsed.value.pay_to_apply) {
        return json({ ok: false, code: 'PAY_TO_APPLY_FORBIDDEN', error: 'Talent never pays to apply.' }, 400);
      }
      const opportunityId = randomId('opp');
      await store.run(
        `INSERT INTO lingotalent_opportunities
          (opportunity_id, poster_id, title, body, kind, public_url, pay_to_apply, content_rating, hidden, sample, created_at)
         VALUES (?, ?, ?, ?, 'verified_post', NULL, 0, ?, 0, 0, ?)`,
        [opportunityId, viewer.account_id, allowedTitle.value, allowedBody.value, inferContentRating(`${title} ${body}`, parsed.value.content_rating), Date.now()],
      );
      return json({ ok: true, opportunity_id: opportunityId }, 201);
    }

    const applyMatch = path.match(/^\/api\/lingotalent\/opportunities\/([A-Za-z0-9._-]+)\/apply$/);
    if (request.method === 'POST' && applyMatch) {
      const limited = await enforceRateLimit(store, { accountId: viewer.account_id, ip: clientIp(request), action: 'apply' });
      if (!limited.ok) return json({ ok: false, error: limited.error }, limited.status);
      const opportunity = await store.first('SELECT * FROM lingotalent_opportunities WHERE opportunity_id = ? AND hidden = 0', [applyMatch[1]]);
      if (!opportunity) return json({ ok: false, error: 'Opportunity not found.' }, 404);
      const parsed = await readJson(request);
      if (!parsed.ok) return json({ ok: false, error: parsed.error }, parsed.status);
      if (parsed.value.payment || parsed.value.fee) {
        return json({ ok: false, code: 'PAY_TO_APPLY_FORBIDDEN', error: 'Talent never pays to apply.' }, 400);
      }
      await store.run(
        'INSERT OR IGNORE INTO lingotalent_applications (application_id, opportunity_id, applicant_id, note, created_at) VALUES (?, ?, ?, ?, ?)',
        [randomId('app'), opportunity.opportunity_id, viewer.account_id, String(parsed.value.note || '').slice(0, 400), Date.now()],
      );
      return json({ ok: true, paid: false });
    }

    if (request.method === 'GET' && path === '/api/lingotalent/messages') {
      const threads = await store.all(
        'SELECT * FROM lingotalent_threads WHERE account_a = ? OR account_b = ? ORDER BY created_at DESC',
        [viewer.account_id, viewer.account_id],
      );
      const payload = [];
      for (const thread of threads) {
        const otherId = thread.account_a === viewer.account_id ? thread.account_b : thread.account_a;
        if (await isBlockedPair(store, viewer.account_id, otherId)) continue;
        const other = await loadAccountById(store, otherId);
        const messages = await store.all(
          'SELECT * FROM lingotalent_messages WHERE thread_id = ? ORDER BY created_at ASC',
          [thread.thread_id],
        );
        payload.push({
          thread_id: thread.thread_id,
          with: publicAccount(other),
          real_identity: true,
          messages: messages.map((message) => ({
            message_id: message.message_id,
            sender_id: message.sender_id,
            body: message.body,
            created_at: message.created_at,
          })),
        });
      }
      return json({ ok: true, anonymous: false, threads: payload });
    }

    if (request.method === 'POST' && path === '/api/lingotalent/messages') {
      const limited = await enforceRateLimit(store, { accountId: viewer.account_id, ip: clientIp(request), action: 'dm' });
      if (!limited.ok) return json({ ok: false, error: limited.error }, limited.status);
      const parsed = await readJson(request);
      if (!parsed.ok) return json({ ok: false, error: parsed.error }, parsed.status);
      const target = await loadAccountByHandle(store, normalizeHandle(parsed.value.handle));
      if (!target) return json({ ok: false, error: 'Account not found.' }, 404);
      if (target.account_id === viewer.account_id) return json({ ok: false, error: 'You cannot message yourself.' }, 400);
      if (await isBlockedPair(store, viewer.account_id, target.account_id)) {
        return json({ ok: false, error: 'Messaging is blocked for this account.' }, 403);
      }
      const allowed = assertAllowedText(parsed.value.body, { terms: await blocklistTerms(store), field: 'Message' });
      if (!allowed.ok) return json({ ok: false, code: allowed.code, error: allowed.error }, 400);
      const [accountA, accountB] = [viewer.account_id, target.account_id].sort();
      let thread = await store.first(
        'SELECT * FROM lingotalent_threads WHERE account_a = ? AND account_b = ?',
        [accountA, accountB],
      );
      if (!thread) {
        const threadId = randomId('thread');
        await store.run(
          'INSERT INTO lingotalent_threads (thread_id, account_a, account_b, created_at) VALUES (?, ?, ?, ?)',
          [threadId, accountA, accountB, Date.now()],
        );
        thread = { thread_id: threadId };
      }
      const messageId = randomId('msg');
      await store.run(
        'INSERT INTO lingotalent_messages (message_id, thread_id, sender_id, body, created_at) VALUES (?, ?, ?, ?, ?)',
        [messageId, thread.thread_id, viewer.account_id, allowed.value, Date.now()],
      );
      return json({ ok: true, thread_id: thread.thread_id, message_id: messageId, real_identity: true }, 201);
    }

    if (request.method === 'POST' && path === '/api/lingotalent/reports') {
      const limited = await enforceRateLimit(store, { accountId: viewer.account_id, ip: clientIp(request), action: 'report' });
      if (!limited.ok) return json({ ok: false, error: limited.error }, limited.status);
      const parsed = await readJson(request);
      if (!parsed.ok) return json({ ok: false, error: parsed.error }, parsed.status);
      if (!REPORT_REASONS.includes(parsed.value.reason)) return json({ ok: false, error: 'Unknown report reason.' }, 400);
      const reportId = randomId('report');
      await store.run(
        `INSERT INTO lingotalent_reports (report_id, reporter_id, target_type, target_id, reason, details, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'open', ?)`,
        [reportId, viewer.account_id, String(parsed.value.target_type || 'post').slice(0, 24), String(parsed.value.target_id || '').slice(0, 64), parsed.value.reason, String(parsed.value.details || '').slice(0, 400), Date.now()],
      );
      if (parsed.value.reason === 'sexual_content' && parsed.value.target_type === 'post') {
        await store.run('UPDATE lingotalent_posts SET hidden = 1, content_rating = ? WHERE post_id = ?', ['mature', parsed.value.target_id]);
      }
      return json({ ok: true, report_id: reportId, queued: true }, 201);
    }

    if (request.method === 'POST' && path === '/api/lingotalent/blocks') {
      const parsed = await readJson(request);
      if (!parsed.ok) return json({ ok: false, error: parsed.error }, parsed.status);
      const target = await loadAccountByHandle(store, normalizeHandle(parsed.value.handle));
      if (!target) return json({ ok: false, error: 'Account not found.' }, 404);
      await store.run(
        'INSERT OR IGNORE INTO lingotalent_blocks (blocker_id, blocked_id, created_at) VALUES (?, ?, ?)',
        [viewer.account_id, target.account_id, Date.now()],
      );
      return json({ ok: true });
    }

    if (path.startsWith('/api/lingotalent/moderation')) {
      if (!viewer || (viewer.role !== 'moderator' && viewer.role !== 'admin')) {
        return json({ ok: false, error: 'Moderator role required.' }, 403);
      }
      if (request.method === 'GET' && path === '/api/lingotalent/moderation/queue') {
        const reports = await store.all("SELECT * FROM lingotalent_reports WHERE status = 'open' ORDER BY created_at ASC");
        return json({ ok: true, reports });
      }
      if (request.method === 'POST' && path === '/api/lingotalent/moderation/resolve') {
        const parsed = await readJson(request);
        if (!parsed.ok) return json({ ok: false, error: parsed.error }, parsed.status);
        const status = parsed.value.status === 'dismissed' ? 'dismissed' : 'actioned';
        await store.run('UPDATE lingotalent_reports SET status = ? WHERE report_id = ?', [status, parsed.value.report_id]);
        if (parsed.value.hide_post_id) {
          await store.run('UPDATE lingotalent_posts SET hidden = 1 WHERE post_id = ?', [parsed.value.hide_post_id]);
        }
        if (parsed.value.block_term) {
          await store.run(
            'INSERT INTO lingotalent_blocklist (entry_id, kind, value, reason, created_at) VALUES (?, ?, ?, ?, ?)',
            [randomId('block'), 'term', String(parsed.value.block_term).slice(0, 80), 'moderator blocklist', Date.now()],
          );
        }
        return json({ ok: true });
      }
    }

    if (request.method === 'POST' && path === '/api/lingotalent/admin/seed-sample') {
      if (!flags.previewIdentity) return json({ ok: false, error: 'Sample seed is limited to preview runs.' }, 403);
      return json({ ok: true, ...(await seedSampleData(store)) });
    }

    return json({ ok: false, error: 'LINGOtalent route not found.' }, 404);
  };
}

export async function handleLingotalentRequest(request, env, adapters) {
  const handler = createLingotalentHandler({ ...adapters, env });
  return handler(request);
}
