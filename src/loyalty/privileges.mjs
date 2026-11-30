export const LOYALTY_PRIVILEGE_POLICY_VERSION = 'lingo-loyalty-privileges-v1-proposed';
export const LOYALTY_QUALITY_FLOOR_SCORE = 80;

export const PROPOSED_LOYALTY_PRIVILEGE_THRESHOLDS = Object.freeze({
  community_creation: 60,
  expanded_creation: 70,
  elevated_api: 75,
  gift_issuance: 75,
  ar_priority: 80,
  internal_allocation: 85
});

const PENDING = 'PENDING_REVIEW';
const INELIGIBLE = 'INELIGIBLE';
const ELIGIBLE = 'ELIGIBLE';

/**
 * Computes loyalty eligibility only. It is not an authorization decision.
 * The result must be passed as trusted server-side context to the central
 * SAAAE policy decision point immediately before a protected operation.
 * This function never reads payment, purchase, donation or sponsorship value.
 */
export function evaluateLoyaltyEligibility({
  privilege,
  loyaltyScore,
  qualityAssessment,
  requiresQualityFloor,
  evidenceVerified = false,
  policyStatus = 'proposed',
  policyVersion = LOYALTY_PRIVILEGE_POLICY_VERSION,
  policyApprovalRef
} = {}) {
  const threshold = PROPOSED_LOYALTY_PRIVILEGE_THRESHOLDS[privilege];
  const result = (status, reason) => Object.freeze({
    status,
    reason,
    privilege: typeof privilege === 'string' ? privilege : null,
    threshold: Number.isSafeInteger(threshold) ? threshold : null,
    qualityFloor: requiresQualityFloor === true ? LOYALTY_QUALITY_FLOOR_SCORE : null,
    loyaltyScore: Number.isFinite(loyaltyScore) ? loyaltyScore : null,
    qualityAssessment: Number.isFinite(qualityAssessment) ? qualityAssessment : null,
    policyVersion: typeof policyVersion === 'string' ? policyVersion : null,
    policyApprovalRef: typeof policyApprovalRef === 'string' ? policyApprovalRef : null
  });

  if (!Number.isSafeInteger(threshold)) return result(PENDING, 'UNKNOWN_PRIVILEGE');
  if (policyStatus !== 'active' || typeof policyVersion !== 'string' || !policyVersion.trim()
    || typeof policyApprovalRef !== 'string' || !policyApprovalRef.trim()
    || typeof requiresQualityFloor !== 'boolean' || typeof evidenceVerified !== 'boolean') {
    return result(PENDING, 'POLICY_UNAVAILABLE_OR_INVALID');
  }
  if (evidenceVerified !== true) return result(PENDING, 'CONTRIBUTION_EVIDENCE_NOT_VERIFIED');
  if (!Number.isFinite(loyaltyScore) || loyaltyScore < 0 || loyaltyScore > 100) {
    return result(PENDING, 'LOYALTY_SCORE_UNAVAILABLE_OR_INVALID');
  }
  if (loyaltyScore < threshold) return result(INELIGIBLE, 'LOYALTY_THRESHOLD_NOT_MET');

  if (requiresQualityFloor === true) {
    if (!Number.isFinite(qualityAssessment) || qualityAssessment < 0 || qualityAssessment > 100) {
      return result(PENDING, 'QUALITY_ASSESSMENT_UNAVAILABLE_OR_INVALID');
    }
    if (qualityAssessment < LOYALTY_QUALITY_FLOOR_SCORE) {
      return result(INELIGIBLE, 'QUALITY_FLOOR_NOT_MET');
    }
  }

  return result(ELIGIBLE, 'LOYALTY_REQUIREMENTS_MET');
}
