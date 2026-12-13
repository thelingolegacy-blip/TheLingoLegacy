import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyEvidence } from '../../src/lingoforge/sentinel-classifier.mjs';

const valid = () => ({
  correlationId: 'corr-task-001',
  workflowRunId: 'run-001',
  jobId: 'job-001',
  commitSha: 'a'.repeat(40),
  expectedCommitSha: 'a'.repeat(40),
  environment: 'STAGING',
  evidenceClass: 'STAGING',
  job: {
    conclusion: 'success',
    runnerId: 12345,
    runnerName: 'GitHub Actions 2',
    steps: [{ name: 'checkout', conclusion: 'success' }, { name: 'tests', conclusion: 'success' }]
  },
  tests: { passed: 42, failed: 0, skipped: 0 },
  skipsApproved: false,
  artifactCount: 1,
  artifactChecksumsVerified: true,
  criticalAlerts: 0,
  independentReview: 'ACCEPTED',
  reviewerIsIndependent: true,
  rollbackRequired: true,
  rollbackVerified: true
});

test('returns GREEN only for complete correlated evidence and independent acceptance', () => {
  assert.equal(classifyEvidence(valid()).state, 'GREEN');
});

test('classifies missing runner and empty steps as pre-runner failure, not test pass', () => {
  const input = valid();
  input.job.runnerId = 0;
  input.job.runnerName = '';
  input.job.steps = [];
  assert.deepEqual(classifyEvidence(input), {
    state: 'AMBER',
    failureDomain: 'PRE_RUNNER_FAILURE',
    reason: 'Runner identity or executed step records are missing.'
  });
});

test('requires task, workflow, and job correlation identifiers', () => {
  const input = valid();
  delete input.correlationId;
  assert.equal(classifyEvidence(input).failureDomain, 'CORRELATION_INCOMPLETE');
});

test('rejects malformed commit SHA', () => {
  const input = valid();
  input.commitSha = 'abc';
  assert.equal(classifyEvidence(input).failureDomain, 'PROVENANCE_INCOMPLETE');
});

test('rejects mismatched source commit', () => {
  const input = valid();
  input.commitSha = 'b'.repeat(40);
  assert.equal(classifyEvidence(input).failureDomain, 'SOURCE_MISMATCH');
});

test('rejects LIVE evidence from a non-production environment', () => {
  const input = valid();
  input.evidenceClass = 'LIVE';
  assert.equal(classifyEvidence(input).failureDomain, 'ENVIRONMENT_MISMATCH');
});

test('rejects failed execution steps', () => {
  const input = valid();
  input.job.steps[1].conclusion = 'failure';
  assert.equal(classifyEvidence(input).failureDomain, 'EXECUTION_FAILURE');
});

test('rejects a test report with no passing tests', () => {
  const input = valid();
  input.tests.passed = 0;
  assert.equal(classifyEvidence(input).failureDomain, 'TEST_EVIDENCE_INCOMPLETE');
});

test('rejects failed tests', () => {
  const input = valid();
  input.tests.failed = 1;
  assert.equal(classifyEvidence(input).failureDomain, 'TEST_FAILURE');
});

test('rejects missing or unverified artifacts', () => {
  const missing = valid();
  missing.artifactCount = 0;
  assert.equal(classifyEvidence(missing).failureDomain, 'ARTIFACT_MISSING');
  const corrupt = valid();
  corrupt.artifactChecksumsVerified = false;
  assert.equal(classifyEvidence(corrupt).failureDomain, 'ARTIFACT_INTEGRITY');
});

test('requires an independent reviewer and rollback proof when required', () => {
  const review = valid();
  review.reviewerIsIndependent = false;
  assert.equal(classifyEvidence(review).failureDomain, 'INDEPENDENT_REVIEW_PENDING');
  const rollback = valid();
  rollback.rollbackVerified = false;
  assert.equal(classifyEvidence(rollback).failureDomain, 'ROLLBACK_UNVERIFIED');
});

test('does not infer zero critical alerts when telemetry is missing', () => {
  const input = valid();
  delete input.criticalAlerts;
  assert.equal(classifyEvidence(input).failureDomain, 'SENTINEL_TELEMETRY_INCOMPLETE');
});

test('does not infer an artifact count when artifact metadata is absent', () => {
  const input = valid();
  delete input.artifactCount;
  assert.equal(classifyEvidence(input).failureDomain, 'ARTIFACT_MISSING');
});
