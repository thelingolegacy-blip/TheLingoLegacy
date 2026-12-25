import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateLoyaltyEligibility,
  PROPOSED_LOYALTY_PRIVILEGE_THRESHOLDS,
  LOYALTY_QUALITY_FLOOR_SCORE
} from './privileges.mjs';

const base = {
  privilege: 'community_creation',
  loyaltyScore: 60,
  evidenceVerified: true,
  requiresQualityFloor: false,
  policyStatus: 'active',
  policyVersion: 'lingo-loyalty-privileges-v1',
  policyApprovalRef: 'approved-policy-record:pilot-001'
};

test('enforces the community creation threshold at 60', () => {
  assert.equal(evaluateLoyaltyEligibility(base).status, 'ELIGIBLE');
  assert.equal(evaluateLoyaltyEligibility({ ...base, loyaltyScore: 59.99 }).reason, 'LOYALTY_THRESHOLD_NOT_MET');
});

test('exposes all proposed privilege thresholds', () => {
  assert.deepEqual(PROPOSED_LOYALTY_PRIVILEGE_THRESHOLDS, {
    community_creation: 60,
    expanded_creation: 70,
    elevated_api: 75,
    gift_issuance: 75,
    ar_priority: 80,
    internal_allocation: 85
  });
});

test('requires verified evidence and active policy before eligibility', () => {
  assert.equal(evaluateLoyaltyEligibility({ ...base, evidenceVerified: false }).status, 'PENDING_REVIEW');
  assert.equal(evaluateLoyaltyEligibility({ ...base, policyStatus: 'disabled' }).status, 'PENDING_REVIEW');
  assert.equal(evaluateLoyaltyEligibility({ ...base, policyApprovalRef: undefined }).status, 'PENDING_REVIEW');
  assert.equal(evaluateLoyaltyEligibility({ privilege: 'community_creation', loyaltyScore: 100, evidenceVerified: true }).status, 'PENDING_REVIEW');
  assert.equal(evaluateLoyaltyEligibility({ ...base, requiresQualityFloor: 'true' }).status, 'PENDING_REVIEW');
});

test('enforces the separate quality floor only when the privilege requires it', () => {
  assert.equal(evaluateLoyaltyEligibility({ ...base, qualityAssessment: 79, requiresQualityFloor: true }).reason, 'QUALITY_FLOOR_NOT_MET');
  assert.equal(evaluateLoyaltyEligibility({ ...base, qualityAssessment: 80, requiresQualityFloor: true }).status, 'ELIGIBLE');
  assert.equal(evaluateLoyaltyEligibility({ ...base, requiresQualityFloor: true }).status, 'PENDING_REVIEW');
  assert.equal(LOYALTY_QUALITY_FLOOR_SCORE, 80);
});

test('unknown privileges fail to pending review rather than granting access', () => {
  assert.equal(evaluateLoyaltyEligibility({ ...base, privilege: 'unregistered' }).status, 'PENDING_REVIEW');
});

test('payment, purchase and sponsorship amounts cannot buy eligibility', () => {
  const lowScore = { ...base, loyaltyScore: 10 };
  const withoutPayment = evaluateLoyaltyEligibility(lowScore);
  const withPayment = evaluateLoyaltyEligibility({ ...lowScore, paymentAmount: 999999, purchaseCount: 10000, sponsorshipAmount: 500000 });
  assert.equal(withoutPayment.status, 'INELIGIBLE');
  assert.equal(withPayment.status, 'INELIGIBLE');
  assert.equal(withPayment.reason, withoutPayment.reason);
});

test('eligibility result is not an authorization ALLOW decision', () => {
  const result = evaluateLoyaltyEligibility(base);
  assert.equal(result.status, 'ELIGIBLE');
  assert.equal(Object.hasOwn(result, 'decision'), false);
});
