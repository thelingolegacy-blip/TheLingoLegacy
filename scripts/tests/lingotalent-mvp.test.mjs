import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { test } from 'node:test';
import worker from '../../worker.js';
import { createLingotalentHandler } from '../../src/lingotalent/handler.mjs';
import {
  LINGOTALENT_POLICY, ageBand, canViewMature, checkContent, filterByAge, hasStrongLanguage, validateOpportunity,
} from '../../src/lingotalent/policy.mjs';
import { PRIOR_MEAN, PRIOR_WEIGHT, computeTalentScore, parseScore, rankTalents } from '../../src/lingotalent/ratings.mjs';
import { SAMPLE_OPPORTUNITIES, SAMPLE_TALENTS } from '../../src/lingotalent/seed.mjs';
import { createMemoryStore } from '../../src/lingotalent/store.mjs';

const root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const NOW = Date.UTC(2026, 11, 20, 12, 0, 0);

function setup() {
  const store = createMemoryStore();
  return { store, handle: createLingotalentHandler({ store, now: () => NOW }) };
}
const get = (handle, path, age, headers = {}) => handle(new Request('https://thelingolegacy.com' + path, {
  headers: { ...(age === undefined ? {} : { 'x-lingotalent-age': String(age) }), ...headers },
}));
const post = (handle, path, body, { age, rater, type = 'application/json' } = {}) => handle(new Request('https://thelingolegacy.com' + path, {
  method: 'POST',
  headers: { 'content-type': type, ...(age === undefined ? {} : { 'x-lingotalent-age': String(age) }), ...(rater ? { 'x-lingotalent-rater': rater } : {}) },
  body: typeof body === 'string' ? body : JSON.stringify(body),
}));

// ---------------- Age gate and under-18 filter ----------------

test('age bands: under 16 and unknown are blocked, 16-17 minor, 18+ adult', () => {
  assert.equal(ageBand(undefined), 'blocked');
  assert.equal(ageBand('abc'), 'blocked');
  assert.equal(ageBand(15), 'blocked');
  assert.equal(ageBand(16), 'minor');
  assert.equal(ageBand('17'), 'minor');
  assert.equal(ageBand(18), 'adult');
  assert.equal(ageBand(34), 'adult');
  assert.equal(ageBand(-3), 'blocked');
  assert.equal(ageBand(16.5), 'blocked');
});

test('mature content is visible only to adults; the under-18 filter has no opt-out', () => {
  assert.equal(canViewMature(17), false);
  assert.equal(canViewMature(18), true);
  const items = [{ id: 1, content_rating: 'general' }, { id: 2, content_rating: 'mature' }];
  assert.deepEqual(filterByAge(items, 16).map((i) => i.id), [1]);
  assert.deepEqual(filterByAge(items, 40).map((i) => i.id), [1, 2]);
  assert.equal(LINGOTALENT_POLICY.minAge, 16);
  assert.equal(LINGOTALENT_POLICY.matureAge, 18);
});

test('API refuses missing age and under-16 visitors', async () => {
  const { handle } = setup();
  const missing = await get(handle, '/api/lingotalent/talents');
  assert.equal(missing.status, 403);
  assert.equal((await missing.json()).code, 'AGE_REQUIRED');
  const young = await get(handle, '/api/lingotalent/talents', 15);
  assert.equal(young.status, 403);
  assert.equal((await young.json()).code, 'AGE_UNDER_16');
});

test('16-17 visitors get mature profiles, credits, media, comments and opportunities filtered', async () => {
  const { handle } = setup();
  const minorList = await (await get(handle, '/api/lingotalent/talents', 17)).json();
  const adultList = await (await get(handle, '/api/lingotalent/talents', 25)).json();
  assert.equal(minorList.mature_filter, true);
  assert.ok(minorList.talents.every((t) => t.content_rating !== 'mature'));
  assert.equal(adultList.talents.length, minorList.talents.length + minorList.hidden_mature);
  assert.ok(minorList.hidden_mature >= 1);

  assert.equal((await get(handle, '/api/lingotalent/talents/nia-brooks', 17)).status, 404);
  assert.equal((await get(handle, '/api/lingotalent/talents/nia-brooks', 18)).status, 200);

  const minorProfile = await (await get(handle, '/api/lingotalent/talents/mira-voss', 16)).json();
  assert.ok(minorProfile.talent.credits.every((c) => c.content_rating !== 'mature'));
  assert.ok(minorProfile.talent.media.every((m) => m.content_rating !== 'mature'));
  const adultProfile = await (await get(handle, '/api/lingotalent/talents/mira-voss', 30)).json();
  assert.ok(adultProfile.talent.credits.some((c) => c.content_rating === 'mature'));

  const minorRatings = await (await get(handle, '/api/lingotalent/talents/nia-brooks/ratings', 17)).json();
  assert.equal(minorRatings.ok, false);

  const minorOpps = await (await get(handle, '/api/lingotalent/opportunities', 17)).json();
  assert.ok(minorOpps.opportunities.every((o) => o.content_rating !== 'mature'));
  const board = await (await get(handle, '/api/lingotalent/scoreboard', 17)).json();
  assert.ok(board.scoreboard.every((t) => t.content_rating !== 'mature'));
});

test('strong-language comments are accepted but tagged mature and hidden from minors', async () => {
  const { handle } = setup();
  const res = await post(handle, '/api/lingotalent/talents/andre-cole/ratings', { score: 8, comment: 'Damn good piano work, shit was flawless.' }, { age: 30, rater: 'rater-profanity-1' });
  assert.equal(res.status, 201);
  const adult = await (await get(handle, '/api/lingotalent/talents/andre-cole/ratings', 30)).json();
  assert.ok(adult.ratings.some((r) => /Damn good/.test(r.comment) && r.content_rating === 'mature'));
  const minor = await (await get(handle, '/api/lingotalent/talents/andre-cole/ratings', 17)).json();
  assert.ok(minor.ratings.every((r) => !/Damn good/.test(r.comment)));
  assert.equal(hasStrongLanguage('Damn good'), true);
});

// ---------------- Content policy and filter ----------------

test('content filter blocks sexual content, including simple obfuscation', () => {
  for (const text of ['sexy pics', 's.e.x scene', 'p0rn', 'send nudes', 'NUDITY', 'onlyfans link', 'explicit content']) {
    assert.equal(checkContent(text).allowed, false, text);
  }
});

test('content filter allows R-rated language and innocent words containing flagged letters', () => {
  for (const text of ['damn good set', 'this shit was hilarious as hell', 'fuck yes, great crowd work', 'Essex', 'Sussex', 'analysis', 'classic', 'assessment', 'Scunthorpe']) {
    assert.equal(checkContent(text).allowed, true, text);
  }
  assert.equal(LINGOTALENT_POLICY.sexualContentAllowed, false);
  assert.equal(LINGOTALENT_POLICY.profanityAllowed, true);
});

test('policy flags keep venting, DMs, paid applications and partnerships off', () => {
  assert.equal(LINGOTALENT_POLICY.anonymousVenting, false);
  assert.equal(LINGOTALENT_POLICY.directMessages, false);
  assert.equal(LINGOTALENT_POLICY.talentPaysToApply, false);
  assert.equal(LINGOTALENT_POLICY.realCompanyPartnerships, false);
  assert.equal(LINGOTALENT_POLICY.route, '/lingotalent/');
});

// ---------------- Ratings: validation ----------------

test('score parsing accepts whole numbers 1-10 only', () => {
  assert.equal(parseScore(1), 1);
  assert.equal(parseScore('10'), 10);
  for (const bad of [0, 11, 5.5, '5.5', -1, 'abc', null, undefined, '', true, '1e1']) assert.equal(parseScore(bad), null, String(bad));
});

test('POST rating validates score, comment, rater and fields', async () => {
  const { handle } = setup();
  const path = '/api/lingotalent/talents/andre-cole/ratings';
  assert.equal((await post(handle, path, { score: 11 }, { age: 30, rater: 'rater-validate-1' })).status, 422);
  assert.equal((await post(handle, path, { score: 0 }, { age: 30, rater: 'rater-validate-1' })).status, 422);
  assert.equal((await post(handle, path, { score: 7.5 }, { age: 30, rater: 'rater-validate-1' })).status, 422);
  assert.equal((await post(handle, path, {}, { age: 30, rater: 'rater-validate-1' })).status, 422);
  assert.equal((await post(handle, path, { score: 7 }, { age: 30 })).status, 422);
  assert.equal((await post(handle, path, { score: 7 }, { age: 30, rater: 'x' })).status, 422);
  assert.equal((await post(handle, path, { score: 7, comment: 'a'.repeat(281) }, { age: 30, rater: 'rater-validate-1' })).status, 422);
  assert.equal((await post(handle, path, { score: 7, comment: '<b>hi</b>' }, { age: 30, rater: 'rater-validate-1' })).status, 422);
  assert.equal((await post(handle, path, { score: 7, admin: true }, { age: 30, rater: 'rater-validate-1' })).status, 400);
  assert.equal((await post(handle, path, '{bad json', { age: 30, rater: 'rater-validate-1' })).status, 400);
  assert.equal((await post(handle, path, [1, 2], { age: 30, rater: 'rater-validate-1' })).status, 400);
  assert.equal((await post(handle, path, { score: 7 }, { age: 30, rater: 'rater-validate-1', type: 'text/plain' })).status, 415);
  assert.equal((await post(handle, path, { score: 7, comment: 'x'.repeat(5000) }, { age: 30, rater: 'rater-validate-1' })).status, 413);
  const sexual = await post(handle, path, { score: 7, comment: 'sexy performance' }, { age: 30, rater: 'rater-validate-1' });
  assert.equal(sexual.status, 422);
  assert.equal((await sexual.json()).code, 'SEXUAL_CONTENT_BLOCKED');
  assert.equal((await post(handle, '/api/lingotalent/talents/nobody-here/ratings', { score: 7 }, { age: 30, rater: 'rater-validate-1' })).status, 404);
  assert.equal((await post(handle, path, { score: 7 }, { age: 15, rater: 'rater-validate-1' })).status, 403);
  assert.equal((await post(handle, path, { score: 7 }, { rater: 'rater-validate-1' })).status, 403);
});

test('self-rating is refused', async () => {
  const { handle } = setup();
  const res = await post(handle, '/api/lingotalent/talents/mira-voss/ratings', { score: 10 }, { age: 30, rater: 'mira-voss' });
  assert.equal(res.status, 403);
  assert.equal((await res.json()).code, 'SELF_RATING');
});

test('everyone 16+ can rate, and a second rating from the same rater replaces the first', async () => {
  const { handle } = setup();
  const path = '/api/lingotalent/talents/sana-okafor/ratings';
  const before = await (await get(handle, '/api/lingotalent/talents/sana-okafor', 17)).json();
  const first = await post(handle, path, { score: 6, attested_age: 17 }, { rater: 'teen-rater-0001' });
  assert.equal(first.status, 201);
  const afterFirst = await first.json();
  assert.equal(afterFirst.score.rating_count, before.score.rating_count + 1);
  const second = await post(handle, path, { score: 9 }, { age: 17, rater: 'teen-rater-0001' });
  assert.equal(second.status, 200);
  const afterSecond = await second.json();
  assert.equal(afterSecond.replaced, true);
  assert.equal(afterSecond.score.rating_count, before.score.rating_count + 1);
});

// ---------------- Score calculation ----------------

test('talent score follows the published formula and ignores self-ratings', () => {
  const ratings = [
    { talent_id: 't', rater_id: 'a', score: 8, created_at: NOW },
    { talent_id: 't', rater_id: 'b', score: 10, created_at: NOW },
    { talent_id: 't', rater_id: 't', score: 1, created_at: NOW },
  ];
  const s = computeTalentScore({ talentId: 't', ratings, now: NOW });
  const expected = (PRIOR_WEIGHT * PRIOR_MEAN + 18) / (PRIOR_WEIGHT + 2);
  assert.equal(s.rating_count, 2);
  assert.equal(s.raw_average, 9);
  assert.equal(s.talent_score, Number(expected.toFixed(2)));
  assert.ok(s.notes.includes('Self-ratings are ignored.'));
});

test('verified raters weigh 1.5x, completed bookings 2x, outliers are down-weighted', () => {
  const raters = new Map([['v', { verified_rater: true, created_at: 0 }], ['n', { verified_rater: false, created_at: 0 }]]);
  const verified = computeTalentScore({ talentId: 't', ratings: [{ talent_id: 't', rater_id: 'v', score: 10, created_at: NOW }], ratersById: raters, now: NOW });
  assert.equal(verified.formula.weight_sum, 1.5);
  const booked = computeTalentScore({ talentId: 't', ratings: [{ talent_id: 't', rater_id: 'n', score: 10, created_at: NOW }], ratersById: raters, bookings: [{ talent_id: 't', poster_id: 'n', status: 'completed' }], now: NOW });
  assert.equal(booked.formula.weight_sum, 2);
  const outlier = computeTalentScore({
    talentId: 't',
    ratings: ['a', 'b', 'c', 'd'].map((id, i) => ({ talent_id: 't', rater_id: id, score: [9, 9, 8, 2][i], created_at: NOW })),
    now: NOW,
  });
  assert.equal(outlier.adjustments.outlier, 1);
  assert.equal(outlier.formula.weight_sum, 3.35);
});

test('new-account bursts are down-weighted as possible brigading', () => {
  const raters = new Map();
  const ratings = [];
  for (let i = 0; i < 4; i += 1) {
    raters.set('new' + i, { verified_rater: false, created_at: NOW - 3600e3 });
    ratings.push({ talent_id: 't', rater_id: 'new' + i, score: 1, created_at: NOW - 1800e3 });
  }
  const s = computeTalentScore({ talentId: 't', ratings, ratersById: raters, now: NOW });
  assert.equal(s.brigading_flag, true);
  assert.equal(s.adjustments.brigade, 4);
});

test('profiles with no ratings show no Talent Score; ranking is deterministic', () => {
  const s = computeTalentScore({ talentId: 't', ratings: [], now: NOW });
  assert.equal(s.talent_score, null);
  const ranked = rankTalents([{ handle: 'b', talent_score: 8, rating_count: 2 }, { handle: 'a', talent_score: 9, rating_count: 1 }, { handle: 'c', talent_score: 8, rating_count: 5 }]);
  assert.deepEqual(ranked.map((r) => r.handle), ['a', 'c', 'b']);
});

test('score endpoints publish the rules and per-profile formula numbers', async () => {
  const { handle } = setup();
  const policy = await (await get(handle, '/api/lingotalent/policy')).json();
  assert.ok(policy.score_rules.length >= 8);
  assert.ok(policy.score_rules.some((r) => /Everyone/.test(r)));
  const profile = await (await get(handle, '/api/lingotalent/talents/mira-voss', 30)).json();
  assert.equal(profile.score.formula.expression, '(3 x 7.0 + sum of weight x score) / (3 + sum of weights)');
  assert.ok(profile.talent.skills.length && profile.talent.credits.length && profile.talent.media.length);
  assert.equal(profile.talent.sample, true);
});

// ---------------- Opportunities ----------------

test('sample opportunities are valid: verified posters or labeled public openings, free, no partnerships', async () => {
  for (const o of SAMPLE_OPPORTUNITIES) assert.equal(validateOpportunity(o).ok, true, o.opportunity_id);
  const { handle } = setup();
  const body = await (await get(handle, '/api/lingotalent/opportunities', 30)).json();
  assert.equal(body.talent_pays_to_apply, false);
  for (const o of body.opportunities) {
    assert.ok(['Verified poster', 'Public opening'].includes(o.source_label));
    assert.equal(o.apply_cost, 'Free to apply');
    assert.equal(o.partnership, 'Not a LINGOtalent partner');
  }
});

test('opportunity validation rejects unverified sources, fees, partnership claims and sexual content', () => {
  assert.equal(validateOpportunity({ source_type: 'unknown' }).ok, false);
  assert.equal(validateOpportunity({ source_type: 'verified_poster', poster_verified: false }).ok, false);
  assert.equal(validateOpportunity({ source_type: 'public_opening', public_opening_labeled: false, public_source_url: 'https://example.com' }).ok, false);
  assert.equal(validateOpportunity({ source_type: 'verified_poster', poster_verified: true, application_fee: 5 }).ok, false);
  assert.equal(validateOpportunity({ source_type: 'verified_poster', poster_verified: true, claims_partnership: true }).ok, false);
  assert.equal(validateOpportunity({ source_type: 'verified_poster', poster_verified: true, title: 'Adult content shoot' }).ok, false);
});

test('applying is free and never accepts payment', async () => {
  const { handle } = setup();
  const ok = await post(handle, '/api/lingotalent/opportunities/sample-opp-stage-ensemble/apply', {}, { age: 17 });
  assert.equal(ok.status, 200);
  const body = await ok.json();
  assert.equal(body.charged, false);
  assert.equal(body.demo, true);
  const paid = await post(handle, '/api/lingotalent/opportunities/sample-opp-stage-ensemble/apply', { application_fee: 10 }, { age: 30 });
  assert.equal(paid.status, 400);
  assert.equal((await paid.json()).code, 'PAYMENT_NOT_ACCEPTED');
});

// ---------------- Out-of-scope features and routing ----------------

test('DMs and anonymous venting routes are not in the MVP', async () => {
  const { handle } = setup();
  for (const p of ['/api/lingotalent/messages', '/api/lingotalent/dm', '/api/lingotalent/vent']) {
    const res = await get(handle, p, 30);
    assert.equal(res.status, 404);
    assert.equal((await res.json()).code, 'NOT_IN_MVP');
  }
});

test('worker routes /api/lingotalent to the handler and keeps other API 404s', async () => {
  const env = { ASSETS: { fetch: async () => new Response('asset') } };
  const status = await worker.fetch(new Request('https://thelingolegacy.com/api/lingotalent/status'), env);
  assert.equal(status.status, 200);
  assert.equal((await status.json()).product, 'LINGOtalent');
  const gated = await worker.fetch(new Request('https://thelingolegacy.com/api/lingotalent/talents'), env);
  assert.equal(gated.status, 403);
  const missing = await worker.fetch(new Request('https://thelingolegacy.com/api/lingotalent-other'), env);
  assert.equal(missing.status, 404);
});

// ---------------- Static surface ----------------

const PAGES = [
  'lingotalent/index.html',
  'lingotalent/talent/index.html',
  'lingotalent/talent/profile/index.html',
  'lingotalent/scoreboard/index.html',
  'lingotalent/opportunities/index.html',
  'lingotalent/policy/index.html',
];

test('LINGOtalent pages exist, share the stylesheet and client, and have no star decorations', () => {
  for (const p of PAGES) {
    assert.ok(existsSync(new URL(p, root)), p);
    const html = read(p);
    assert.match(html, /href="\/lingotalent\/app\.css"/);
    assert.match(html, /src="\/lingotalent\/app\.js"/);
    assert.match(html, /<html lang="en">/);
    assert.match(html, /name="viewport"/);
    assert.doesNotMatch(html, /[\u2B50\u2605\u2606\u2726\u2727\u2728\u2734\u2733\u2739\u2729\u272A\u272B\u272C\u272D\u272E\u272F\u2730]/u, p + ' has a star');
    assert.doesNotMatch(html, /class="[^"]*star/i, p + ' has a star class');
  }
  const css = read('lingotalent/app.css');
  assert.doesNotMatch(css, /(^|[^-a-z])stars?\b/i);
  assert.doesNotMatch(css, /content:\s*["'][^"']*[\u2605\u2726]/u);
});

test('gated pages include the age gate; the policy page is readable without it', () => {
  for (const p of PAGES.filter((p) => !p.includes('/policy/'))) assert.match(read(p), /data-gate/, p);
  assert.doesNotMatch(read('lingotalent/policy/index.html'), /data-gate/);
  const js = read('lingotalent/app.js');
  assert.match(js, /lingotalent\.age/);
  assert.match(js, /16/);
});

test('content policy states every product rule', () => {
  const policy = read('lingotalent/policy/index.html');
  for (const phrase of ['16+ only', 'Under-18 filter', 'R-rated language is allowed', 'Sexual content is never allowed', 'Everyone can rate talent', 'Talent never pays to apply', 'verified posters', 'labeled public openings', 'never presents real companies as partners', 'Anonymous venting is not part of this MVP', 'never allowed in direct messages']) {
    assert.ok(policy.includes(phrase), 'policy missing: ' + phrase);
  }
});

test('sample data is labeled and no real companies are presented as partners', () => {
  for (const t of SAMPLE_TALENTS) assert.equal(t.sample, true);
  const landing = read('lingotalent/index.html');
  assert.match(landing, /SAMPLE DATA/);
  const all = PAGES.map(read).join('\n') + JSON.stringify(SAMPLE_OPPORTUNITIES) + JSON.stringify(SAMPLE_TALENTS);
  assert.doesNotMatch(all, /official partner|in partnership with|proud partner/i);
});
