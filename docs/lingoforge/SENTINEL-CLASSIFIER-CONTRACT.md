# LINGOforge Sentinel classifier — implementation contract

**Status:** isolated implementation candidate; not production-integrated.  
**Module:** `src/lingoforge/sentinel-classifier.mjs`  
**Regression suite:** `scripts/tests/lingoforge-sentinel-evidence.test.mjs`

## Input mapping

The classifier consumes a normalized evidence snapshot. The collector/adapter that maps provider responses into this shape is intentionally not implemented here; provider payloads must be validated before mapping.

| Classifier field | Required source evidence |
|---|---|
| `correlationId` | LINGOforge task/workstream correlation record |
| `workflowRunId` | GitHub Actions workflow run ID |
| `jobId` | GitHub Actions job ID |
| `commitSha` | Full 40-character commit SHA attached to the run |
| `expectedCommitSha` | Independently selected commit under review |
| `environment` / `evidenceClass` | Declared environment and provenance; never infer LIVE from a label |
| `job.runnerId` / `runnerName` | Actual GitHub job runner identity |
| `job.steps` | Actual step names and conclusions from the job record |
| `tests` | Parsed test report with passed/failed/skipped totals |
| `artifactCount` | Count of required retained artifacts for this task |
| `artifactChecksumsVerified` | Result of retrieving and independently hashing every required artifact |
| `criticalAlerts` | Complete Sentinel alert count for the correlated task/time window |
| `independentReview` / `reviewerIsIndependent` | Recorded independent acceptance decision |
| `rollbackRequired` / `rollbackVerified` | Scope decision and rollback rehearsal evidence |

The classifier does not fetch provider data, validate cryptographic signatures, calculate artifact hashes, establish reviewer identity, or emit telemetry. Those responsibilities belong to separately tested adapters and evidence services.

## State and failure-domain behavior

| Condition | State | Failure domain |
|---|---|---|
| Missing exact commit provenance | UNKNOWN | PROVENANCE_INCOMPLETE |
| Missing correlation/run/job identifiers | UNKNOWN | CORRELATION_INCOMPLETE |
| Commit differs from reviewed commit | RED | SOURCE_MISMATCH |
| LIVE outside PRODUCTION | RED | ENVIRONMENT_MISMATCH |
| PRODUCTION not labeled LIVE | RED | EVIDENCE_CLASS_MISMATCH |
| Missing job | AMBER | WORKFLOW_ADMISSION |
| Missing runner identity or no executed steps | AMBER | PRE_RUNNER_FAILURE |
| Failed job or failed/malformed step | RED | EXECUTION_FAILURE |
| Missing or malformed test totals | UNKNOWN | TEST_EVIDENCE_INCOMPLETE |
| Failed test | RED | TEST_FAILURE |
| Unapproved skipped tests | AMBER | UNAPPROVED_TEST_SKIPS |
| Missing required artifact | RED | ARTIFACT_MISSING |
| Checksum not independently verified | RED | ARTIFACT_INTEGRITY |
| Missing critical-alert telemetry | UNKNOWN | SENTINEL_TELEMETRY_INCOMPLETE |
| Critical alert present | RED | SENTINEL_CRITICAL_ALERT |
| Independent acceptance absent | AMBER | INDEPENDENT_REVIEW_PENDING |
| Required rollback not verified | AMBER | ROLLBACK_UNVERIFIED |
| All declared evidence gates satisfied | GREEN | none |

## Important boundaries

- GREEN is a scoped evidence-acceptance state only. It is not a release command.
- Human authorization remains a separate control.
- A job with `runner_id=0`, empty runner name, or empty steps cannot pass.
- TEST or STAGING evidence cannot be relabeled LIVE.
- Missing telemetry is UNKNOWN, never zero alerts.
- The module is not yet wired to GitHub webhooks, a live telemetry collector, a database, the evidence vault, or Release Controller.
- Current tests use synthetic fixtures. They prove deterministic classifier behavior only, not actual GitHub integration or live system health.
- Before integration, an independent reviewer must assess state semantics, schema alignment, adapter trust boundaries, replay protection, clock skew, and artifact verification.

## Local test evidence

Node's built-in test runner executed the dedicated test file in an isolated scratch directory:
- 13 passed
- 0 failed
- 0 skipped

This result is local unit-test evidence. Exact-head GitHub Actions execution remains blocked: the observed baseline job has runner ID 0, empty runner name, and no steps.
