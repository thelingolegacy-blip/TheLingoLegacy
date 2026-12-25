const DIMENSION_WEIGHTS = Object.freeze({
  consistency: 20,
  quality: 25,
  positiveImpact: 20,
  improvementVelocity: 20,
  longevity: 15
});

export const LOYALTY_SCORE_POLICY_VERSION = 'lingo-loyalty-score-v1-proposed';
export const LOYALTY_SCORE_WINDOW_DAYS = 180;
export const LOYALTY_SCORE_DIMENSION_WEIGHTS = DIMENSION_WEIGHTS;

const SHA256_RE = /^[a-f0-9]{64}$/;
const ISO_DATETIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isIsoDateTime(value) {
  return typeof value === 'string' && ISO_DATETIME_RE.test(value)
    && Number.isFinite(Date.parse(value));
}

function requireValidDimensionScores(scores) {
  if (!isRecord(scores)) throw new TypeError('LOYALTY_DIMENSION_SCORES_INVALID');
  const expected = Object.keys(DIMENSION_WEIGHTS).sort();
  const actual = Object.keys(scores).sort();
  if (actual.length !== expected.length || actual.some((key, index) => key !== expected[index])) {
    throw new TypeError('LOYALTY_DIMENSION_SET_INVALID');
  }
  for (const key of expected) {
    if (!Number.isSafeInteger(scores[key]) || scores[key] < 0 || scores[key] > 100) {
      throw new RangeError('LOYALTY_DIMENSION_SCORE_OUT_OF_RANGE:' + key);
    }
  }
}

/**
 * Deterministic weighted score calculator.
 *
 * Dimension scores must already be normalized by a trusted evaluator from
 * verified contribution evidence. This module does not authenticate evidence,
 * score raw user submissions, apply recency decay, persist data, or authorize
 * an operation. The server-side evaluator must calculate the 180-day window,
 * recency weighting, caps, corrections and disputes before calling this pure
 * function. Payment, purchase and sponsorship data are not inputs.
 */
export function calculateLoyaltyScore({
  dimensionScores,
  windowStart,
  windowEnd,
  verifiedEventCount,
  evidenceDigest,
  evaluatedAt,
  policyVersion = LOYALTY_SCORE_POLICY_VERSION,
  windowDays = LOYALTY_SCORE_WINDOW_DAYS
} = {}) {
  requireValidDimensionScores(dimensionScores);
  if (!isIsoDateTime(windowStart) || !isIsoDateTime(windowEnd)
    || Date.parse(windowEnd) < Date.parse(windowStart)) {
    throw new TypeError('LOYALTY_SCORE_WINDOW_INVALID');
  }
  if (windowDays !== LOYALTY_SCORE_WINDOW_DAYS
    || Math.floor((Date.parse(windowEnd) - Date.parse(windowStart)) / 86_400_000) + 1 !== LOYALTY_SCORE_WINDOW_DAYS) {
    throw new RangeError('LOYALTY_SCORE_WINDOW_POLICY_MISMATCH');
  }
  if (!Number.isSafeInteger(verifiedEventCount) || verifiedEventCount < 1) {
    throw new RangeError('LOYALTY_VERIFIED_EVENT_COUNT_INVALID');
  }
  if (typeof evidenceDigest !== 'string' || !SHA256_RE.test(evidenceDigest)) {
    throw new TypeError('LOYALTY_EVIDENCE_DIGEST_INVALID');
  }
  if (!isIsoDateTime(evaluatedAt) || Date.parse(evaluatedAt) < Date.parse(windowEnd)) {
    throw new TypeError('LOYALTY_EVALUATED_AT_INVALID');
  }
  if (typeof policyVersion !== 'string' || !policyVersion.trim()) {
    throw new TypeError('LOYALTY_POLICY_VERSION_INVALID');
  }

  const scoreBasisPoints = Object.entries(DIMENSION_WEIGHTS).reduce(
    (sum, [dimension, weight]) => sum + dimensionScores[dimension] * weight,
    0
  );

  return Object.freeze({
    score: scoreBasisPoints / 100,
    scoreBasisPoints,
    dimensionScores: Object.freeze({ ...dimensionScores }),
    dimensionWeights: DIMENSION_WEIGHTS,
    window: Object.freeze({ start: windowStart, end: windowEnd, days: windowDays }),
    verifiedEventCount,
    evidenceDigest,
    evaluatedAt,
    policyVersion
  });
}
