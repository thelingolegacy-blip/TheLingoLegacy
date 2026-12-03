const SHA256_RE = /^[a-f0-9]{64}$/;
const ISO_DATETIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;
const ELIGIBILITY_STATES = new Set(['ELIGIBLE', 'INELIGIBLE', 'PENDING_REVIEW']);

function isIsoDateTime(value) {
  return typeof value === 'string' && ISO_DATETIME_RE.test(value)
    && Number.isFinite(Date.parse(value));
}

/**
 * Converts trusted server-produced Loyalty results into JSON-scalar attributes
 * for SAAAE's trusted request context. Call only inside the server-side
 * resolveTrustedContext adapter. Never pass browser-supplied score or status.
 * This function does not authorize the operation; SAAAE remains the sole PDP.
 */
export function buildLoyaltySaaaeContextAttributes({ scoreSnapshot, eligibility } = {}) {
  if (!scoreSnapshot || typeof scoreSnapshot !== 'object'
    || !Number.isFinite(scoreSnapshot.score) || scoreSnapshot.score < 0 || scoreSnapshot.score > 100
    || !Number.isSafeInteger(scoreSnapshot.scoreBasisPoints) || scoreSnapshot.scoreBasisPoints < 0 || scoreSnapshot.scoreBasisPoints > 10000
    || typeof scoreSnapshot.policyVersion !== 'string' || !scoreSnapshot.policyVersion.trim()
    || typeof scoreSnapshot.evidenceDigest !== 'string' || !SHA256_RE.test(scoreSnapshot.evidenceDigest)
    || !Number.isSafeInteger(scoreSnapshot.verifiedEventCount) || scoreSnapshot.verifiedEventCount < 1
    || !isIsoDateTime(scoreSnapshot.evaluatedAt)
    || scoreSnapshot.window?.days !== 180
    || !isIsoDateTime(scoreSnapshot.window?.start)
    || !isIsoDateTime(scoreSnapshot.window?.end)) {
    throw new TypeError('LOYALTY_SCORE_SNAPSHOT_INVALID');
  }

  if (!eligibility || typeof eligibility !== 'object'
    || !ELIGIBILITY_STATES.has(eligibility.status)
    || typeof eligibility.reason !== 'string' || !eligibility.reason.trim()
    || typeof eligibility.privilege !== 'string' || !eligibility.privilege.trim()
    || typeof eligibility.policyVersion !== 'string' || !eligibility.policyVersion.trim()
    || (eligibility.status === 'ELIGIBLE'
      && (typeof eligibility.policyApprovalRef !== 'string' || !eligibility.policyApprovalRef.trim()))) {
    throw new TypeError('LOYALTY_ELIGIBILITY_RESULT_INVALID');
  }

  return Object.freeze({
    loyaltyScore: scoreSnapshot.score,
    loyaltyScoreBasisPoints: scoreSnapshot.scoreBasisPoints,
    loyaltyScorePolicyVersion: scoreSnapshot.policyVersion,
    loyaltyScoreEvidenceDigest: scoreSnapshot.evidenceDigest,
    loyaltyVerifiedEventCount: scoreSnapshot.verifiedEventCount,
    loyaltyScoreEvaluatedAt: scoreSnapshot.evaluatedAt,
    loyaltyScoreWindowStart: scoreSnapshot.window.start,
    loyaltyScoreWindowEnd: scoreSnapshot.window.end,
    loyaltyScoreWindowDays: scoreSnapshot.window.days,
    loyaltyEligibilityStatus: eligibility.status,
    loyaltyEligibilityReason: eligibility.reason,
    loyaltyPrivilege: eligibility.privilege,
    loyaltyPrivilegeThreshold: eligibility.threshold,
    loyaltyQualityFloor: eligibility.qualityFloor,
    loyaltyQualityAssessment: eligibility.qualityAssessment,
    loyaltyPrivilegePolicyVersion: eligibility.policyVersion,
    loyaltyPolicyApprovalRef: eligibility.policyApprovalRef
  });
}
