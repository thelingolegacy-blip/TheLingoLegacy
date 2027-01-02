/**
 * In-memory LINGOtalent store for the MVP.
 * Holds labeled SAMPLE data plus ratings submitted during a local preview session.
 * Nothing is persisted and no database, bucket or other resource is provisioned.
 */
import {
  SAMPLE_BOOKINGS, SAMPLE_NOW, SAMPLE_OPPORTUNITIES, SAMPLE_RATERS, SAMPLE_RATINGS, SAMPLE_TALENTS,
} from './seed.mjs';
import { validateOpportunity } from './policy.mjs';

export function createMemoryStore({ seed = true } = {}) {
  const talents = new Map();
  const raters = new Map();
  let ratings = [];
  let bookings = [];
  let opportunities = [];

  if (seed) {
    for (const t of SAMPLE_TALENTS) talents.set(t.talent_id, structuredClone(t));
    for (const r of SAMPLE_RATERS) raters.set(r.rater_id, structuredClone(r));
    ratings = structuredClone(SAMPLE_RATINGS);
    bookings = structuredClone(SAMPLE_BOOKINGS);
    opportunities = structuredClone(SAMPLE_OPPORTUNITIES).filter((o) => validateOpportunity(o).ok);
  }

  return {
    sampleNow: SAMPLE_NOW,
    listTalents: () => [...talents.values()],
    getTalent: (id) => talents.get(id) || [...talents.values()].find((t) => t.handle === id) || null,
    listRaters: () => raters,
    getRater: (id) => raters.get(id) || null,
    upsertRater(rater) {
      const existing = raters.get(rater.rater_id);
      if (existing) return existing;
      raters.set(rater.rater_id, { verified_rater: false, ...rater });
      return raters.get(rater.rater_id);
    },
    listRatings: () => ratings,
    /** One rating per rater per talent: replace the earlier rating if present. */
    putRating(rating) {
      const index = ratings.findIndex((r) => r.talent_id === rating.talent_id && r.rater_id === rating.rater_id);
      if (index >= 0) {
        const created_at = ratings[index].created_at;
        ratings[index] = { ...rating, created_at };
        return { rating: ratings[index], replaced: true };
      }
      ratings.push(rating);
      return { rating, replaced: false };
    },
    listBookings: () => bookings,
    listOpportunities: () => opportunities,
  };
}
