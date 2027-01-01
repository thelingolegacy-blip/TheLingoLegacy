import test from 'node:test';
import assert from 'node:assert/strict';
import { computeTalentScore, rankScoreboard } from './ratings.mjs';

test('brigading by new unverified accounts is flagged and down-weighted', () => {
  const now = Date.now();
  const ratersById = new Map();
  const ratings = [];
  for (let i = 0; i < 4; i += 1) {
    const id = `new-${i}`;
    ratersById.set(id, { verified_rater: 0, created_at: now - 60 * 60 * 1000 });
    ratings.push({ talent_id: 'talent', rater_id: id, score: 1, created_at: now - 1000 });
  }
  ratersById.set('established', { verified_rater: 1, created_at: now - 86400000 * 40 });
  ratings.push({ talent_id: 'talent', rater_id: 'established', score: 9, created_at: now - 2000 });
  const result = computeTalentScore({ talentId: 'talent', ratings, ratersById, bookings: [], now });
  assert.equal(result.brigading_flag, true);
  assert.ok(result.weighted_score > result.raw_average);
});

test('scoreboard ranks higher weighted scores first', () => {
  const ranked = rankScoreboard([
    { handle: 'b', weighted_score: 7.1, rating_count: 2 },
    { handle: 'a', weighted_score: 8.4, rating_count: 1 },
  ]);
  assert.equal(ranked[0].handle, 'a');
  assert.equal(ranked[0].rank, 1);
});
