import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createLingotalentHandler } from './handler.mjs';
import { createMemoryMedia, createSqliteAdapter } from './sql-store.mjs';
import { seedSampleData } from './seed.mjs';
import { computeTalentScore } from './ratings.mjs';
import { containsSexualContent, inferContentRating } from './policy.mjs';

const schema = readFileSync(new URL('../../migrations/lingotalent/0001_init.sql', import.meta.url), 'utf8');
const visualSchema = readFileSync(new URL('../../migrations/lingotalent/0003_profile_visuals.sql', import.meta.url), 'utf8');

async function setup(envOverrides = {}) {
  const db = new DatabaseSync(':memory:');
  db.exec(schema);
  db.exec(visualSchema);
  const store = createSqliteAdapter(db);
  await seedSampleData(store);
  const env = {
    LINGOTALENT_PREVIEW_IDENTITY: 'true',
    LINGOTALENT_PREVIEW_SECRET: 'preview-secret-value',
    LINGO_ENVIRONMENT: 'preview',
    CANONICAL_DOMAIN: 'preview.thelingolegacy.com',
    ...envOverrides,
  };
  const handler = createLingotalentHandler({ store, media: createMemoryMedia(), env });
  return { store, env, handler };
}

async function call(handler, path, { method = 'GET', token, body, headers = {} } = {}) {
  const requestHeaders = { ...headers };
  if (token) requestHeaders.authorization = `Bearer ${token}`;
  if (body && !requestHeaders['content-type']) requestHeaders['content-type'] = 'application/json';
  const response = await handler(new Request(`https://preview.thelingolegacy.com${path}`, {
    method,
    headers: requestHeaders,
    body: body ? JSON.stringify(body) : undefined,
  }));
  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : await response.arrayBuffer();
  return { status: response.status, payload };
}

async function previewLogin(handler, handle) {
  const result = await call(handler, '/api/lingotalent/preview/session', { method: 'POST', body: { handle } });
  assert.equal(result.status, 200, JSON.stringify(result.payload));
  return result.payload.token;
}

test('status keeps LINGO ID gated and anonymous venting off', async () => {
  const { handler } = await setup({ LINGOTALENT_PREVIEW_IDENTITY: 'false' });
  const { status, payload } = await call(handler, '/api/lingotalent/status');
  assert.equal(status, 200);
  assert.equal(payload.identity.public_login, 'gated');
  assert.equal(payload.anonymous_venting.enabled, false);
  assert.equal(payload.flags.anonymousVenting, false);
  assert.equal(payload.flags.productionHold, true);
});

test('preview identity is rejected when the flag is off', async () => {
  const { handler } = await setup({ LINGOTALENT_PREVIEW_IDENTITY: 'false' });
  const result = await call(handler, '/api/lingotalent/preview/session', { method: 'POST', body: { handle: 'mira.voss' } });
  assert.equal(result.status, 403);
  assert.equal(result.payload.code, 'LINGO_ID_GATED');
});

test('preview identity cannot activate on the production host flag', async () => {
  const { handler } = await setup({
    LINGOTALENT_PREVIEW_IDENTITY: 'true',
    CANONICAL_DOMAIN: 'thelingolegacy.com',
    LINGO_ENVIRONMENT: 'production',
  });
  const result = await call(handler, '/api/lingotalent/preview/session', { method: 'POST', body: { handle: 'mira.voss' } });
  assert.equal(result.status, 403);
});

test('mutations without a session fail closed', async () => {
  const { handler } = await setup();
  const result = await call(handler, '/api/lingotalent/posts', { method: 'POST', body: { body: 'Hello from the feed' } });
  assert.equal(result.status, 401);
});

test('feed hides mature sample posts from the under-18 account by default', async () => {
  const { handler } = await setup();
  const teen = await previewLogin(handler, 'jordan.hale');
  const adult = await previewLogin(handler, 'public.member');
  const teenFeed = await call(handler, '/api/lingotalent/feed', { token: teen });
  const adultFeed = await call(handler, '/api/lingotalent/feed', { token: adult });
  assert.equal(teenFeed.status, 200);
  assert.equal(teenFeed.payload.under_18_filter, true);
  assert.equal(teenFeed.payload.posts.some((post) => post.content_rating === 'mature'), false);
  assert.equal(adultFeed.payload.posts.some((post) => post.content_rating === 'mature'), true);
});

test('sexual content is rejected and mature language can be flagged', async () => {
  assert.equal(containsSexualContent('explicit sexual content'), true);
  assert.equal(inferContentRating('this rehearsal was damn intense'), 'mature');
  const { handler } = await setup();
  const token = await previewLogin(handler, 'public.member');
  const blocked = await call(handler, '/api/lingotalent/posts', {
    method: 'POST',
    token,
    body: { body: 'This post contains sexual content' },
  });
  assert.equal(blocked.status, 400);
  assert.equal(blocked.payload.code, 'SEXUAL_CONTENT_FORBIDDEN');
});

test('discover returns only opted-in talent and profiles stay hidden otherwise', async () => {
  const { handler } = await setup();
  const discover = await call(handler, '/api/lingotalent/discover');
  assert.equal(discover.payload.discoverable_only, true);
  assert.equal(discover.payload.results.some((row) => row.account.handle === 'riley.poster'), false);
  assert.equal(discover.payload.results.some((row) => row.account.handle === 'mira.voss'), true);
  const hidden = await call(handler, '/api/lingotalent/profiles/riley.poster');
  assert.equal(hidden.status, 404);
});

test('ratings enforce one vote, no self-rating, and explain the score', async () => {
  const { handler } = await setup();
  const mira = await previewLogin(handler, 'mira.voss');
  const member = await previewLogin(handler, 'jordan.hale');
  const self = await call(handler, '/api/lingotalent/ratings', {
    method: 'POST', token: mira, body: { handle: 'mira.voss', score: 10 },
  });
  assert.equal(self.status, 400);
  assert.equal(self.payload.code, 'SELF_RATING');
  const first = await call(handler, '/api/lingotalent/ratings', {
    method: 'POST', token: member, body: { handle: 'andre.cole', score: 7 },
  });
  assert.equal(first.status, 201);
  assert.ok(first.payload.score.why.length > 0);
  const second = await call(handler, '/api/lingotalent/ratings', {
    method: 'POST', token: member, body: { handle: 'andre.cole', score: 9 },
  });
  assert.equal(second.status, 409);
});

test('score weighting prefers verified raters and completed bookings', () => {
  const now = Date.now();
  const ratersById = new Map([
    ['verified', { verified_rater: 1, created_at: now - 86400000 * 30 }],
    ['plain', { verified_rater: 0, created_at: now - 86400000 * 30 }],
    ['booked', { verified_rater: 0, created_at: now - 86400000 * 30 }],
  ]);
  const result = computeTalentScore({
    talentId: 'talent',
    now,
    ratersById,
    bookings: [{ talent_id: 'talent', poster_id: 'booked', status: 'completed' }],
    ratings: [
      { talent_id: 'talent', rater_id: 'verified', score: 10, created_at: now },
      { talent_id: 'talent', rater_id: 'plain', score: 4, created_at: now },
      { talent_id: 'talent', rater_id: 'booked', score: 9, created_at: now },
    ],
  });
  assert.ok(result.weighted_score > result.raw_average);
  assert.match(result.why.join(' '), /Verified raters/);
});

test('opportunity board labels public openings and forbids pay-to-apply', async () => {
  const { handler } = await setup();
  const board = await call(handler, '/api/lingotalent/opportunities');
  assert.equal(board.status, 200);
  assert.equal(board.payload.opportunities.every((item) => item.pay_to_apply === false), true);
  assert.equal(board.payload.opportunities.some((item) => /not a LINGO partnership/.test(item.label)), true);
  const poster = await previewLogin(handler, 'riley.poster');
  const paid = await call(handler, '/api/lingotalent/opportunities', {
    method: 'POST',
    token: poster,
    body: { title: 'Paid listing', body: 'Talent must pay an application fee' },
  });
  assert.equal(paid.status, 400);
  const member = await previewLogin(handler, 'public.member');
  const denied = await call(handler, '/api/lingotalent/opportunities', {
    method: 'POST',
    token: member,
    body: { title: 'Unverified call', body: 'A general casting note' },
  });
  assert.equal(denied.status, 403);
});

test('DMs require real identity and reports enter the moderation queue', async () => {
  const { handler } = await setup();
  const member = await previewLogin(handler, 'public.member');
  const dm = await call(handler, '/api/lingotalent/messages', {
    method: 'POST',
    token: member,
    body: { handle: 'mira.voss', body: 'SAMPLE hello from a real preview identity.' },
  });
  assert.equal(dm.status, 201);
  assert.equal(dm.payload.real_identity, true);
  const inbox = await call(handler, '/api/lingotalent/messages', { token: member });
  assert.equal(inbox.payload.anonymous, false);
  const report = await call(handler, '/api/lingotalent/reports', {
    method: 'POST',
    token: member,
    body: { target_type: 'opportunity', target_id: 'sample_opp_1', reason: 'fake_casting', details: 'SAMPLE report' },
  });
  assert.equal(report.status, 201);
  const moderator = await previewLogin(handler, 'mod.preview');
  const queue = await call(handler, '/api/lingotalent/moderation/queue', { token: moderator });
  assert.equal(queue.status, 200);
  assert.equal(queue.payload.reports.some((item) => item.reason === 'fake_casting'), true);
});

test('profile customization stores theme and keeps sound opt-in', async () => {
  const { handler } = await setup();
  const token = await previewLogin(handler, 'mira.voss');
  const updated = await call(handler, '/api/lingotalent/profile', {
    method: 'PUT',
    token,
    body: {
      headline: 'SAMPLE · updated headline',
      bio: 'Fictional preview portfolio.',
      skills: ['screen acting'],
      credits: ['SAMPLE short'],
      availability: 'open',
      discoverable: true,
      theme_id: 'goldline',
      background_id: 'aurora-stage',
      accent_id: 'cue',
      frame_id: 'crimson-ring',
      badge_id: 'open-for-hire',
      sound_id: 'house-lights',
      sound_opt_in: false,
    },
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.payload.profile.theme_id, 'goldline');
  assert.equal(updated.payload.profile.background_id, 'aurora-stage');
  assert.equal(updated.payload.profile.background_kind, 'animated');
  assert.equal(updated.payload.profile.accent_id, 'cue');
  assert.equal(updated.payload.profile.frame_id, 'crimson-ring');
  assert.equal(updated.payload.profile.badge_id, 'open-for-hire');
  assert.equal(updated.payload.profile.sound_opt_in, false);
});

test('compare is limited to opted-in talent', async () => {
  const { handler } = await setup();
  const compared = await call(handler, '/api/lingotalent/compare?a=mira.voss&b=andre.cole');
  assert.equal(compared.status, 200);
  assert.equal(compared.payload.left.account.handle, 'mira.voss');
  const blocked = await call(handler, '/api/lingotalent/compare?a=mira.voss&b=riley.poster');
  assert.equal(blocked.status, 404);
});

test('likes, replies, follows, and apply work for a signed-in sample member', async () => {
  const { handler } = await setup();
  const token = await previewLogin(handler, 'public.member');
  const like = await call(handler, '/api/lingotalent/posts/sample_post_1/like', { method: 'POST', token, body: {} });
  assert.equal(like.status, 200);
  const reply = await call(handler, '/api/lingotalent/posts/sample_post_1/replies', {
    method: 'POST', token, body: { body: 'SAMPLE reply from the preview member.' },
  });
  assert.equal(reply.status, 201);
  const follow = await call(handler, '/api/lingotalent/follow', {
    method: 'POST', token, body: { handle: 'mira.voss' },
  });
  assert.equal(follow.status, 200);
  const apply = await call(handler, '/api/lingotalent/opportunities/sample_opp_1/apply', {
    method: 'POST', token, body: { note: 'SAMPLE application' },
  });
  assert.equal(apply.status, 200);
  assert.equal(apply.payload.paid, false);
});
