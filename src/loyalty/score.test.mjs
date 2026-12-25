import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateLoyaltyScore,
  LOYALTY_SCORE_DIMENSION_WEIGHTS,
  LOYALTY_SCORE_WINDOW_DAYS
} from './score.mjs';

const base = {
  dimensionScores: {
    consistency: 100,
    quality: 80,
    positiveImpact: 60,
    improvementVelocity: 50,
    longevity: 40
  },
  windowStart: '2026-06-04T00:00:00.000Z',
  windowEnd: '2026-11-30T00:00:00.000Z',
  verifiedEventCount: 12,
  evidenceDigest: 'a'.repeat(64),
  evaluatedAt: '2026-11-30T12:00:00.000Z'
};

test('calculates the proposed weighted Loyalty Score deterministically', () => {
  const result = calculateLoyaltyScore(base);
  assert.equal(result.scoreBasisPoints, 6800);
  assert.equal(result.score, 68);
  assert.equal(result.window.days, LOYALTY_SCORE_WINDOW_DAYS);
  assert.deepEqual(result.dimensionWeights, LOYALTY_SCORE_DIMENSION_WEIGHTS);
});

test('returns 100 only when every verified dimension is 100', () => {
  const result = calculateLoyaltyScore({
    ...base,
    dimensionScores: Object.fromEntries(Object.keys(base.dimensionScores).map(key => [key, 100]))
  });
  assert.equal(result.score, 100);
  assert.equal(result.scoreBasisPoints, 10000);
});

test('rejects missing, extra, non-integer and out-of-range dimensions', () => {
  assert.throws(() => calculateLoyaltyScore({ ...base, dimensionScores: { consistency: 100 } }), /LOYALTY_DIMENSION_SET_INVALID/);
  assert.throws(() => calculateLoyaltyScore({ ...base, dimensionScores: { ...base.dimensionScores, popularity: 100 } }), /LOYALTY_DIMENSION_SET_INVALID/);
  assert.throws(() => calculateLoyaltyScore({ ...base, dimensionScores: { ...base.dimensionScores, quality: 80.5 } }), /LOYALTY_DIMENSION_SCORE_OUT_OF_RANGE:quality/);
  assert.throws(() => calculateLoyaltyScore({ ...base, dimensionScores: { ...base.dimensionScores, longevity: 101 } }), /LOYALTY_DIMENSION_SCORE_OUT_OF_RANGE:longevity/);
});

test('requires a 180-day policy window, verified events and evidence digest', () => {
  assert.throws(() => calculateLoyaltyScore({ ...base, windowDays: 90 }), /LOYALTY_SCORE_WINDOW_POLICY_MISMATCH/);
  assert.throws(() => calculateLoyaltyScore({ ...base, windowStart: '2026-06-05T00:00:00.000Z' }), /LOYALTY_SCORE_WINDOW_POLICY_MISMATCH/);
  assert.throws(() => calculateLoyaltyScore({ ...base, verifiedEventCount: 0 }), /LOYALTY_VERIFIED_EVENT_COUNT_INVALID/);
  assert.throws(() => calculateLoyaltyScore({ ...base, evidenceDigest: 'not-a-hash' }), /LOYALTY_EVIDENCE_DIGEST_INVALID/);
});

test('rejects reversed or invalid evaluation windows', () => {
  assert.throws(() => calculateLoyaltyScore({ ...base, windowStart: '2026-12-01T00:00:00.000Z' }), /LOYALTY_SCORE_WINDOW_INVALID/);
  assert.throws(() => calculateLoyaltyScore({ ...base, evaluatedAt: 'yesterday' }), /LOYALTY_EVALUATED_AT_INVALID/);
  assert.throws(() => calculateLoyaltyScore({ ...base, evaluatedAt: '2026-11-29T00:00:00.000Z' }), /LOYALTY_EVALUATED_AT_INVALID/);
});

test('payment and purchase metadata cannot alter the score', () => {
  const first = calculateLoyaltyScore(base);
  const second = calculateLoyaltyScore({ ...base, paymentAmount: 1000000, purchaseCount: 500, sponsorshipAmount: 250000 });
  assert.equal(first.score, second.score);
  assert.equal(first.scoreBasisPoints, second.scoreBasisPoints);
});
