const hasText = value => typeof value === 'string' && value.trim().length > 0;

/**
 * Deterministic, fail-closed classifier for a single workflow evidence snapshot.
 * It classifies evidence only; it does not authorize execution or release.
 */
export function classifyEvidence(snapshot = {}) {
  const stop = (state, failureDomain, reason) => ({ state, failureDomain, reason });

  if (!/^[a-f0-9]{40}$/.test(snapshot.commitSha || '') || !/^[a-f0-9]{40}$/.test(snapshot.expectedCommitSha || '')) {
    return stop('UNKNOWN', 'PROVENANCE_INCOMPLETE', 'Exact full 40-character commit SHAs are required.');
  }
  if (!hasText(snapshot.correlationId) || !hasText(snapshot.workflowRunId) || !hasText(snapshot.jobId)) {
    return stop('UNKNOWN', 'CORRELATION_INCOMPLETE', 'Task correlation, workflow run, and job identifiers are required.');
  }
  if (snapshot.commitSha !== snapshot.expectedCommitSha) {
    return stop('RED', 'SOURCE_MISMATCH', 'Evidence commit does not match the reviewed commit.');
  }
  if (snapshot.evidenceClass === 'LIVE' && snapshot.environment !== 'PRODUCTION') {
    return stop('RED', 'ENVIRONMENT_MISMATCH', 'LIVE evidence must originate from PRODUCTION.');
  }
  if (snapshot.environment === 'PRODUCTION' && snapshot.evidenceClass !== 'LIVE') {
    return stop('RED', 'EVIDENCE_CLASS_MISMATCH', 'PRODUCTION evidence must be classified LIVE.');
  }
  if (!['TEST', 'STAGING', 'PRODUCTION'].includes(snapshot.environment) ||
      !['SIMULATED', 'TEST', 'STAGING', 'LIVE'].includes(snapshot.evidenceClass)) {
    return stop('UNKNOWN', 'ENVIRONMENT_UNDECLARED', 'A valid environment and evidence class are required.');
  }

  const job = snapshot.job;
  if (!job) {
    return stop('AMBER', 'WORKFLOW_ADMISSION', 'No job record exists; execution is not proven.');
  }
  const runnerAssigned = Number.isInteger(job.runnerId) && job.runnerId > 0 && hasText(job.runnerName);
  if (!runnerAssigned || !Array.isArray(job.steps) || job.steps.length === 0) {
    return stop('AMBER', 'PRE_RUNNER_FAILURE', 'Runner identity or executed step records are missing.');
  }
  if (job.conclusion !== 'success' || job.steps.some(step => !hasText(step.name) || step.conclusion !== 'success')) {
    return stop('RED', 'EXECUTION_FAILURE', 'Workflow job or one or more executed steps failed.');
  }

  const tests = snapshot.tests;
  if (!tests || !Number.isInteger(tests.passed) || !Number.isInteger(tests.failed) || !Number.isInteger(tests.skipped)) {
    return stop('UNKNOWN', 'TEST_EVIDENCE_INCOMPLETE', 'Test totals are missing or malformed.');
  }
  if (tests.passed < 1 || tests.failed < 0 || tests.skipped < 0) {
    return stop('UNKNOWN', 'TEST_EVIDENCE_INCOMPLETE', 'At least one passing test and non-negative test totals are required.');
  }
  if (tests.failed > 0) {
    return stop('RED', 'TEST_FAILURE', 'One or more tests failed.');
  }
  if (tests.skipped > 0 && snapshot.skipsApproved !== true) {
    return stop('AMBER', 'UNAPPROVED_TEST_SKIPS', 'Skipped tests require an explicit approved exception.');
  }

  if (!Number.isInteger(snapshot.artifactCount) || snapshot.artifactCount < 1) {
    return stop('RED', 'ARTIFACT_MISSING', 'At least one required evidence artifact must be retained.');
  }
  if (snapshot.artifactChecksumsVerified !== true) {
    return stop('RED', 'ARTIFACT_INTEGRITY', 'Artifact checksum verification is not proven.');
  }
  if (!Number.isInteger(snapshot.criticalAlerts) || snapshot.criticalAlerts < 0) {
    return stop('UNKNOWN', 'SENTINEL_TELEMETRY_INCOMPLETE', 'Critical-alert telemetry is missing or malformed.');
  }
  if (snapshot.criticalAlerts > 0) {
    return stop('RED', 'SENTINEL_CRITICAL_ALERT', 'Unresolved critical Sentinel alerts prevent acceptance.');
  }
  if (snapshot.independentReview !== 'ACCEPTED' || snapshot.reviewerIsIndependent !== true) {
    return stop('AMBER', 'INDEPENDENT_REVIEW_PENDING', 'An independent acceptance decision is required.');
  }
  if (snapshot.rollbackRequired === true && snapshot.rollbackVerified !== true) {
    return stop('AMBER', 'ROLLBACK_UNVERIFIED', 'Required rollback evidence is missing.');
  }

  return stop('GREEN', null, 'All declared evidence checks passed for this scope; release remains separately authorized.');
}
