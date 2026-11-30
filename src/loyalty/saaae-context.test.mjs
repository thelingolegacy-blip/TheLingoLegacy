import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateLoyaltyScore } from './score.mjs';
import { evaluateLoyaltyEligibility } from './privileges.mjs';
import { buildLoyaltySaaaeContextAttributes } from './saaae-context.mjs';

const scoreSnapshot = calculateLoyaltyScore({
  dimensionScores: { consistency: 100, quality: 80, positiveImpact: 60, improvementVelocity: 50, longevity: 40 },
  windowStart: '2026-06-04T00:00:00.000Z',
  windowEnd: '2026-11-30T00:00:00.000Z',
  verifiedEventCount: 12,
  evidenceDigest: 'a'.repeat(64),
  evaluatedAt: '2026-11-30T12:00:00.000Z'
});

const eligibility = evaluateLoyaltyEligibility({
  privilege: 'community_creation',
  loyaltyScore: 68,
  evidenceVerified: true,
  requiresQualityFloor: false,
  policyStatus: 'active',
  policyVersion: 'lingo-loyalty-privileges-v1',
  policyApprovalRef: 'approved-policy-record:pilot-001'
});

test('maps trusted Loyalty results to SAAAE JSON-scalar context attributes', () => {
  const attributes = buildLoyaltySaaaeContextAttributes({ scoreSnapshot, eligibility });
  assert.equal(attributes.loyaltyScore, 68);
  assert.equal(attributes.loyaltyEligibilityStatus, 'ELIGIBLE');
  assert.equal(attributes.loyaltyPrivilege, 'community_creation');
  assert.equal(attributes.loyaltyScoreEvidenceDigest, 'a'.repeat(64));
  assert.equal(attributes.loyaltyPolicyApprovalRef, 'approved-policy-record:pilot-001');
  assert.equal(Object.hasOwn(attributes, 'decision'), false);
});

test('rejects missing or malformed score provenance', () => {
  assert.throws(() => buildLoyaltySaaaeContextAttributes({ eligibility }), /LOYALTY_SCORE_SNAPSHOT_INVALID/);
  assert.throws(() => buildLoyaltySaaaeContextAttributes({
    scoreSnapshot: { ...scoreSnapshot, evidenceDigest: 'invalid' }, eligibility
  }), /LOYALTY_SCORE_SNAPSHOT_INVALID/);
});

test('rejects unknown eligibility states and eligible results without policy approval reference', () => {
  assert.throws(() => buildLoyaltySaaaeContextAttributes({
    scoreSnapshot, eligibility: { ...eligibility, status: 'ALLOW' }
  }), /LOYALTY_ELIGIBILITY_RESULT_INVALID/);
  assert.throws(() => buildLoyaltySaaaeContextAttributes({
    scoreSnapshot, eligibility: { ...eligibility, policyApprovalRef: null }
  }), /LOYALTY_ELIGIBILITY_RESULT_INVALID/);
});

test('pending review can be represented but cannot be converted to an allow decision', () => {
  const pending = { ...eligibility, status: 'PENDING_REVIEW', policyApprovalRef: null };
  const attributes = buildLoyaltySaaaeContextAttributes({ scoreSnapshot, eligibility: pending });
  assert.equal(attributes.loyaltyEligibilityStatus, 'PENDING_REVIEW');
  assert.equal(Object.hasOwn(attributes, 'decision'), false);
});
