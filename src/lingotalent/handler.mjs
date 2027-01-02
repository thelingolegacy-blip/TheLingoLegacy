/**
 * LINGOtalent MVP API handler (Web-standard Request/Response).
 *
 * Routes (all under /api/lingotalent):
 *   GET  /api/lingotalent/status
 *   GET  /api/lingotalent/policy
 *   GET  /api/lingotalent/talents                 list (age filtered)
 *   GET  /api/lingotalent/talents/:id             profile: skills, credits, media, score (age filtered)
 *   GET  /api/lingotalent/talents/:id/ratings     rating comments + score explanation (age filtered)
 *   POST /api/lingotalent/talents/:id/ratings     submit or replace a rating (validated)
 *   GET  /api/lingotalent/scoreboard              ranked talents (age filtered)
 *   GET  /api/lingotalent/opportunities           verified posters / labeled public openings only
 *   POST /api/lingotalent/opportunities/:id/apply free application intent (never accepts payment)
 *   *    /api/lingotalent/messages|vent           404: DMs and anonymous venting are not in this MVP
 *
 * Age: callers send their self-attested age in the `x-lingotalent-age` header
 * (or `attested_age` in a POST body). Under 16 or missing age is refused with 403.
 * Ages 16-17 always get the mature filter; it cannot be disabled.
 *
 * Identity: this MVP has no live login. A rater is identified by a random
 * browser-generated id in `x-lingotalent-rater`. Production identity (LINGO ID)
 * is a go-live requirement, not part of this local MVP.
 */
import {
  LINGOTALENT_POLICY, OPPORTUNITY_SOURCE_LABELS, ageBand, hasStrongLanguage, checkContent, filterByAge, parseAge, presentOpportunity,
} from './policy.mjs';
import { SCORE_RULES, computeTalentScore, parseScore, rankTalents } from './ratings.mjs';
import { SAMPLE_NOTICE } from './seed.mjs';
import { createMemoryStore } from './store.mjs';

const MAX_BODY_BYTES = 4 * 1024;
const MAX_COMMENT = 280;
const RATER_RE = /^[a-z0-9][a-z0-9_-]{7,63}$/i;
const ID_RE = /^[a-z0-9][a-z0-9._-]{0,63}$/i;
const PAYMENT_KEYS = ['fee', 'application_fee', 'applicationFee', 'payment', 'payment_method', 'paymentMethod', 'card', 'price', 'amount', 'checkout'];

const BASE_HEADERS = Object.freeze({
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
});

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), { status, headers: { ...BASE_HEADERS, ...extra } });
}

function fail(status, code, error, extra = {}) {
  return json({ ok: false, code, error, ...extra }, status);
}

async function readJson(request) {
  const type = String(request.headers.get('content-type') || '').toLowerCase();
  if (!type.startsWith('application/json')) return { error: fail(415, 'UNSUPPORTED_MEDIA_TYPE', 'Send application/json.') };
  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) return { error: fail(413, 'BODY_TOO_LARGE', 'Request body is too large.') };
  if (!text.trim()) return { error: fail(400, 'INVALID_JSON', 'Request body must be JSON.') };
  try {
    const value = JSON.parse(text);
    if (!value || typeof value !== 'object' || Array.isArray(value)) return { error: fail(400, 'INVALID_JSON', 'Request body must be a JSON object.') };
    return { value };
  } catch {
    return { error: fail(400, 'INVALID_JSON', 'Request body must be valid JSON.') };
  }
}

function attestedAge(request, body) {
  const header = request.headers.get('x-lingotalent-age');
  if (header !== null) return parseAge(header);
  if (body && body.attested_age !== undefined) return parseAge(body.attested_age);
  return null;
}

function requireAge(request, body) {
  const age = attestedAge(request, body);
  const band = ageBand(age);
  if (band === 'blocked') {
    return { error: fail(403, age === null ? 'AGE_REQUIRED' : 'AGE_UNDER_16', age === null
      ? 'Confirm your age to use LINGOtalent. LINGOtalent is for ages 16 and up.'
      : 'LINGOtalent is for ages 16 and up.') };
  }
  return { age, band, matureVisible: band === 'adult' };
}

function publicTalent(t) {
  return {
    talent_id: t.talent_id,
    handle: t.handle,
    display_name: t.display_name,
    discipline: t.discipline,
    location: t.location,
    headline: t.headline,
    content_rating: t.content_rating,
    sample: true,
    profile_url: `/lingotalent/talent/?id=${encodeURIComponent(t.talent_id)}`,
  };
}

function scoreFor(store, talentId, now) {
  return computeTalentScore({
    talentId,
    ratings: store.listRatings(),
    ratersById: store.listRaters(),
    bookings: store.listBookings(),
    now,
  });
}

function scoreSummary(score) {
  const { talent_id, rating_count, raw_average, weighted_average, talent_score, median } = score;
  return { talent_id, rating_count, raw_average, weighted_average, talent_score, median };
}

export function createLingotalentHandler({ store = createMemoryStore(), now = () => Date.now(), enabled = true } = {}) {
  return async function handle(request) {
    const url = new URL(request.url);
    const method = request.method.toUpperCase();
    let path;
    try {
      path = decodeURIComponent(url.pathname).replace(/\/+$/, '') || '/';
    } catch {
      return fail(400, 'BAD_PATH', 'Invalid path.');
    }
    if (!path.startsWith('/api/lingotalent')) return fail(404, 'NOT_FOUND', 'Not found.');
    if (!enabled) return fail(503, 'DISABLED', 'LINGOtalent is not enabled.');
    const rest = path.slice('/api/lingotalent'.length) || '/';

    if (method === 'OPTIONS') return new Response(null, { status: 204, headers: { allow: 'GET, HEAD, POST, OPTIONS' } });

    if (/^\/(messages|dm|dms|vent|venting)(\/|$)/.test(rest)) {
      return fail(404, 'NOT_IN_MVP', 'Direct messages and anonymous venting are not part of the LINGOtalent MVP.');
    }

    if (rest === '/status' && (method === 'GET' || method === 'HEAD')) {
      return json({ ok: true, ...LINGOTALENT_POLICY, sample_data: true, notice: SAMPLE_NOTICE, storage: 'in-memory local preview' });
    }

    if (rest === '/policy' && (method === 'GET' || method === 'HEAD')) {
      return json({
        ok: true,
        policy: LINGOTALENT_POLICY,
        score_rules: SCORE_RULES,
        opportunity_sources: OPPORTUNITY_SOURCE_LABELS,
        content_policy_url: '/lingotalent/policy/',
        notice: SAMPLE_NOTICE,
      });
    }

    if (rest === '/talents' && (method === 'GET' || method === 'HEAD')) {
      const gate = requireAge(request);
      if (gate.error) return gate.error;
      const visible = filterByAge(store.listTalents(), gate.age);
      const discipline = url.searchParams.get('discipline');
      const items = visible
        .filter((t) => !discipline || t.skills.some((s) => s.toLowerCase() === discipline.toLowerCase()) || t.discipline.toLowerCase().includes(discipline.toLowerCase()))
        .map((t) => ({ ...publicTalent(t), score: scoreSummary(scoreFor(store, t.talent_id, now())) }));
      return json({ ok: true, age_band: gate.band, mature_filter: !gate.matureVisible, hidden_mature: store.listTalents().length - visible.length, notice: SAMPLE_NOTICE, talents: items });
    }

    const talentMatch = rest.match(/^\/talents\/([^/]+)(\/ratings)?$/);
    if (talentMatch) {
      const id = talentMatch[1];
      if (!ID_RE.test(id)) return fail(400, 'INVALID_TALENT_ID', 'Invalid talent id.');
      const talent = store.getTalent(id);
      const isRatings = Boolean(talentMatch[2]);

      if (!isRatings && (method === 'GET' || method === 'HEAD')) {
        const gate = requireAge(request);
        if (gate.error) return gate.error;
        if (!talent || (!gate.matureVisible && talent.content_rating === 'mature')) return fail(404, 'TALENT_NOT_FOUND', 'Talent profile not found.');
        const score = scoreFor(store, talent.talent_id, now());
        return json({
          ok: true,
          age_band: gate.band,
          mature_filter: !gate.matureVisible,
          notice: SAMPLE_NOTICE,
          talent: {
            ...publicTalent(talent),
            bio: talent.bio,
            skills: talent.skills,
            credits: filterByAge(talent.credits, gate.age),
            media: filterByAge(talent.media, gate.age),
          },
          score,
          score_rules: SCORE_RULES,
        });
      }

      if (isRatings && (method === 'GET' || method === 'HEAD')) {
        const gate = requireAge(request);
        if (gate.error) return gate.error;
        if (!talent || (!gate.matureVisible && talent.content_rating === 'mature')) return fail(404, 'TALENT_NOT_FOUND', 'Talent profile not found.');
        const raters = store.listRaters();
        const list = store.listRatings()
          .filter((r) => r.talent_id === talent.talent_id && r.rater_id !== talent.talent_id)
          .filter((r) => gate.matureVisible || r.content_rating !== 'mature')
          .sort((a, b) => b.updated_at - a.updated_at)
          .map((r) => ({
            score: r.score,
            comment: r.comment || '',
            content_rating: r.content_rating || 'general',
            rater_label: raters.get(r.rater_id)?.display_name || 'Community rater',
            verified_rater: Boolean(raters.get(r.rater_id)?.verified_rater),
            updated_at: new Date(r.updated_at).toISOString(),
            sample: Boolean(r.sample),
          }));
        return json({ ok: true, mature_filter: !gate.matureVisible, ratings: list, score: scoreFor(store, talent.talent_id, now()), score_rules: SCORE_RULES });
      }

      if (isRatings && method === 'POST') {
        const parsed = await readJson(request);
        if (parsed.error) return parsed.error;
        const body = parsed.value;
        const gate = requireAge(request, body);
        if (gate.error) return gate.error;
        if (!talent || (!gate.matureVisible && talent.content_rating === 'mature')) return fail(404, 'TALENT_NOT_FOUND', 'Talent profile not found.');

        const allowedKeys = new Set(['score', 'comment', 'attested_age', 'rater_id']);
        const unknown = Object.keys(body).filter((k) => !allowedKeys.has(k));
        if (unknown.length) return fail(400, 'UNKNOWN_FIELDS', 'Unexpected fields in rating.', { fields: unknown });

        const score = parseScore(body.score);
        if (score === null) return fail(422, 'INVALID_SCORE', 'Score must be a whole number from 1 to 10.');

        const comment = body.comment === undefined || body.comment === null ? '' : body.comment;
        if (typeof comment !== 'string') return fail(422, 'INVALID_COMMENT', 'Comment must be text.');
        const cleanComment = comment.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim();
        if (cleanComment.length > MAX_COMMENT) return fail(422, 'COMMENT_TOO_LONG', `Comment must be ${MAX_COMMENT} characters or fewer.`);
        if (/<[^>]*>/.test(cleanComment)) return fail(422, 'COMMENT_MARKUP', 'Comments cannot contain HTML.');
        const content = checkContent(cleanComment);
        if (!content.allowed) return fail(422, 'SEXUAL_CONTENT_BLOCKED', 'Sexual content is not allowed on LINGOtalent. R-rated language is fine.', { reasons: content.reasons });

        const headerRater = request.headers.get('x-lingotalent-rater');
        const raterId = String(headerRater ?? body.rater_id ?? '').trim();
        if (!RATER_RE.test(raterId)) return fail(422, 'INVALID_RATER', 'A rater id of 8-64 letters, numbers, dashes or underscores is required.');
        if (raterId === talent.talent_id || raterId === talent.handle) return fail(403, 'SELF_RATING', 'You cannot rate your own profile.');

        const timestamp = now();
        store.upsertRater({ rater_id: raterId, display_name: 'Community rater', verified_rater: false, created_at: timestamp });
        const contentRating = hasStrongLanguage(cleanComment) ? 'mature' : 'general';
        const { replaced } = store.putRating({
          talent_id: talent.talent_id,
          rater_id: raterId,
          score,
          comment: cleanComment,
          content_rating: contentRating,
          created_at: timestamp,
          updated_at: timestamp,
          sample: false,
        });
        return json({
          ok: true,
          replaced,
          message: replaced ? 'Your earlier rating was replaced.' : 'Thanks for rating.',
          score: scoreFor(store, talent.talent_id, timestamp),
        }, replaced ? 200 : 201);
      }

      return fail(405, 'METHOD_NOT_ALLOWED', 'Method not allowed.');
    }

    if (rest === '/scoreboard' && (method === 'GET' || method === 'HEAD')) {
      const gate = requireAge(request);
      if (gate.error) return gate.error;
      const entries = filterByAge(store.listTalents(), gate.age).map((t) => ({ ...publicTalent(t), ...scoreSummary(scoreFor(store, t.talent_id, now())) }));
      return json({ ok: true, mature_filter: !gate.matureVisible, notice: SAMPLE_NOTICE, score_rules: SCORE_RULES, scoreboard: rankTalents(entries) });
    }

    if (rest === '/opportunities' && (method === 'GET' || method === 'HEAD')) {
      const gate = requireAge(request);
      if (gate.error) return gate.error;
      const items = filterByAge(store.listOpportunities(), gate.age).map((o) => presentOpportunity(o));
      return json({ ok: true, mature_filter: !gate.matureVisible, notice: SAMPLE_NOTICE, talent_pays_to_apply: false, opportunities: items });
    }

    const applyMatch = rest.match(/^\/opportunities\/([^/]+)\/apply$/);
    if (applyMatch && method === 'POST') {
      const parsed = await readJson(request);
      if (parsed.error) return parsed.error;
      const gate = requireAge(request, parsed.value);
      if (gate.error) return gate.error;
      const payment = Object.keys(parsed.value).filter((k) => PAYMENT_KEYS.includes(k));
      if (payment.length) return fail(400, 'PAYMENT_NOT_ACCEPTED', 'Talent never pays to apply. Applications never take payment.');
      const opp = store.listOpportunities().find((o) => o.opportunity_id === applyMatch[1]);
      if (!opp || (!gate.matureVisible && opp.content_rating === 'mature')) return fail(404, 'OPPORTUNITY_NOT_FOUND', 'Opportunity not found.');
      return json({
        ok: true,
        demo: true,
        charged: false,
        message: 'Demo only: applications are free. Nothing was submitted or charged.',
        opportunity_id: opp.opportunity_id,
        source_label: OPPORTUNITY_SOURCE_LABELS[opp.source_type],
      });
    }

    if (rest === '/' ) return fail(404, 'NOT_FOUND', 'Not found.');
    return fail(404, 'NOT_FOUND', 'LINGOtalent route not found.');
  };
}

export async function handleLingotalentRequest(request, env = {}, deps = {}) {
  const handler = deps.handler || defaultHandler;
  return handler(request);
}

const defaultHandler = createLingotalentHandler();
