/**
 * LINGOtalent transparent rating math (MVP).
 *
 * Every eligible rating counts. The displayed Talent Score is a weighted average
 * on a 1-10 scale, shrunk toward a neutral prior so a profile with very few
 * ratings cannot jump to the top on one or two scores.
 *
 *   Talent Score = (PRIOR_WEIGHT * PRIOR_MEAN + sum(weight_i * score_i))
 *                  / (PRIOR_WEIGHT + sum(weight_i))
 *
 * Weights (each rating starts at 1.0):
 *   - verified rater:               x1.5
 *   - rater completed a booking
 *     with this talent:             x2.0
 *   - outlier (>= 3 points from the median, 3+ ratings, no completed booking): x0.35
 *   - part of a new-account burst
 *     (4+ ratings within 24h from unverified accounts <= 72h old):             x0.25
 *
 * Self-ratings are ignored. Each rater counts once per talent (latest rating).
 */

export const SCORE_MIN = 1;
export const SCORE_MAX = 10;
export const PRIOR_MEAN = 7;
export const PRIOR_WEIGHT = 3;

export const SCORE_RULES = Object.freeze([
  'Everyone who passes the 16+ age gate can rate talent. Rating is always free.',
  'Each rating is a whole number from 1 to 10.',
  'Each rater counts once per talent; a new rating replaces that rater\'s earlier one.',
  'Nobody can rate their own profile. Self-ratings are ignored.',
  'Every rating starts with a weight of 1.0.',
  'Ratings from verified raters count 1.5x.',
  'Ratings from someone who completed a booking with the talent count 2x.',
  'With 3 or more ratings, a score 3 or more points away from the median is down-weighted to 0.35x, unless it comes from a completed booking.',
  'If 4 or more ratings arrive within 24 hours from unverified accounts less than 72 hours old, those ratings are down-weighted to 0.25x as possible brigading.',
  'The Talent Score blends the weighted ratings with a neutral starting point of 7.0 worth 3 ratings, so profiles with very few ratings are not over-ranked.',
  'The raw average (plain mean of eligible ratings) and the rating count are always shown next to the Talent Score.',
]);

export function parseScore(value) {
  if (typeof value === 'boolean' || value === null || value === undefined || value === '') return null;
  const n = typeof value === 'number' ? value : (/^\d{1,2}$/.test(String(value).trim()) ? Number(value) : NaN);
  if (!Number.isInteger(n) || n < SCORE_MIN || n > SCORE_MAX) return null;
  return n;
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

const HOUR = 60 * 60 * 1000;
function hoursBetween(a, b) {
  return Math.abs(Number(a) - Number(b)) / HOUR;
}

const round2 = (n) => Number(n.toFixed(2));

/** Keep only the latest rating per rater for a talent. */
export function latestPerRater(ratings, talentId) {
  const byRater = new Map();
  for (const rating of ratings || []) {
    if (rating.talent_id !== talentId) continue;
    const prev = byRater.get(rating.rater_id);
    if (!prev || Number(rating.updated_at ?? rating.created_at) >= Number(prev.updated_at ?? prev.created_at)) {
      byRater.set(rating.rater_id, rating);
    }
  }
  return [...byRater.values()];
}

export function computeTalentScore({ talentId, ratings, ratersById = new Map(), bookings = [], now = Date.now() }) {
  const notes = [];
  const latest = latestPerRater(ratings, talentId);
  const eligible = latest.filter((rating) => rating.rater_id !== talentId);
  const ignoredSelf = latest.length - eligible.length;
  if (ignoredSelf) notes.push('Self-ratings are ignored.');

  const scores = eligible.map((r) => Number(r.score));
  const mid = median(scores);

  const burst = eligible.filter((rating) => {
    if (hoursBetween(now, rating.updated_at ?? rating.created_at) > 24) return false;
    const rater = ratersById.get(rating.rater_id);
    if (!rater || rater.verified_rater) return false;
    return hoursBetween(now, rater.created_at) <= 72;
  });
  const brigading = burst.length >= 4;

  let weightedTotal = 0;
  let weightSum = 0;
  const breakdown = { verified: 0, completed_booking: 0, outlier: 0, brigade: 0 };

  for (const rating of eligible) {
    const rater = ratersById.get(rating.rater_id) || {};
    let weight = 1;
    const completed = (bookings || []).some((b) => b.talent_id === talentId && b.poster_id === rating.rater_id && b.status === 'completed');
    if (rater.verified_rater) { weight *= 1.5; breakdown.verified += 1; }
    if (completed) { weight *= 2; breakdown.completed_booking += 1; }
    if (scores.length >= 3 && Math.abs(Number(rating.score) - mid) >= 3 && !completed) { weight *= 0.35; breakdown.outlier += 1; }
    if (brigading && burst.includes(rating)) { weight *= 0.25; breakdown.brigade += 1; }
    weightedTotal += Number(rating.score) * weight;
    weightSum += weight;
  }

  const rawAverage = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
  const weightedAverage = weightSum ? weightedTotal / weightSum : 0;
  const talentScore = (PRIOR_WEIGHT * PRIOR_MEAN + weightedTotal) / (PRIOR_WEIGHT + weightSum);

  if (!scores.length) notes.push('No ratings yet. The Talent Score starts at the neutral 7.0 and is not shown until the first rating.');
  if (breakdown.verified) notes.push(`${breakdown.verified} rating(s) from verified raters counted 1.5x.`);
  if (breakdown.completed_booking) notes.push(`${breakdown.completed_booking} rating(s) from completed bookings counted 2x.`);
  if (breakdown.outlier) notes.push(`${breakdown.outlier} outlier rating(s) down-weighted to 0.35x.`);
  if (brigading) notes.push(`${burst.length} ratings from a new-account burst were down-weighted to 0.25x.`);

  const distribution = {};
  for (let s = SCORE_MIN; s <= SCORE_MAX; s += 1) distribution[s] = scores.filter((v) => v === s).length;

  return {
    talent_id: talentId,
    rating_count: scores.length,
    raw_average: round2(rawAverage),
    weighted_average: round2(weightedAverage),
    talent_score: scores.length ? round2(talentScore) : null,
    median: round2(mid),
    brigading_flag: brigading,
    adjustments: breakdown,
    distribution,
    formula: {
      prior_mean: PRIOR_MEAN,
      prior_weight: PRIOR_WEIGHT,
      weighted_total: round2(weightedTotal),
      weight_sum: round2(weightSum),
      expression: '(3 x 7.0 + sum of weight x score) / (3 + sum of weights)',
    },
    notes,
  };
}

export function rankTalents(entries) {
  return [...entries]
    .sort((a, b) => {
      const as = a.talent_score ?? -1;
      const bs = b.talent_score ?? -1;
      if (bs !== as) return bs - as;
      if (b.rating_count !== a.rating_count) return b.rating_count - a.rating_count;
      return String(a.handle).localeCompare(String(b.handle));
    })
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}
