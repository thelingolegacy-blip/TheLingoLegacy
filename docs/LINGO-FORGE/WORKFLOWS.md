# LINGO Forge — Standard Workflows & Gates

## 1. Work intake and triage
1. Capture request, requester, business outcome and product.
2. Classify: feature, defect, security, infrastructure, content, operational incident or research.
3. Identify data sensitivity, customer impact, environment and reversibility.
4. Assign department owner and collaborators.
5. Define acceptance criteria, risks, estimate and dependencies.
6. Create linked issue(s) and record the canonical source location.

**Exit:** accepted scope, accountable owner, testable criteria and dependency map.

## 2. Product delivery
`DISCOVERY → PRD → UX/DESIGN → TECHNICAL DESIGN → IMPLEMENTATION → REVIEW → TEST → ACCEPTANCE`

- PRD identifies users, jobs-to-be-done, non-goals, success measures and accessibility.
- Design handoff includes responsive states, empty/error/loading states, content rules and interaction details.
- Technical design includes APIs, schemas, threat model, migrations, observability and rollback.
- PR review includes scope, maintainability, security, test coverage and documentation.

**Exit:** accepted product behavior with reproducible test evidence and no unresolved release-blocking defects.

## 3. CI and artifact workflow
1. Trigger on approved event and exact commit SHA.
2. Record workflow ID, run ID, attempt, runner ID/name and job IDs.
3. Confirm job instantiated and steps executed.
4. Capture redacted logs and test reports.
5. Build once; record artifact ID, name, digest/checksum, size and retention.
6. Bind artifact to source SHA, toolchain versions and workflow run.
7. Verify provenance and artifact retrieval from a separate context.

**G02 special rule:** no green inference from a queued or startup-failed run. A valid execution requires positive runner identity, assigned job, actual steps, retrievable logs, expected sentinel and required artifacts. Preserve the canonical labels `self-hosted, linux, x64, lingo-g02`. Do not substitute labels, bypass admission or alter protected runner policy to manufacture success.

## 4. Mobile build workflow
1. Confirm Flutter/Dart versions and lockfiles.
2. Validate package identifiers, flavors and environment configuration.
3. Run format, analyze, unit, widget and integration tests.
4. Build unsigned or test-signed artifacts in isolated CI.
5. Run emulator/device matrix and accessibility checks.
6. Validate Firebase project selection, Auth configuration, App Check, Firestore rules/indexes and AI Logic policy where used.
7. Produce checksums, signing provenance and internal test distribution record.

**Exit:** reproducible build, device test evidence, privacy/security review and independent QA. Store submission is a separate authorization.

## 5. Game workflow
1. Freeze game design version, rules and input matrix.
2. Build deterministic gameplay tests and save-state migration tests.
3. Validate balancing and accessibility.
4. Test across supported aspect ratios, devices and controllers.
5. Run performance, crash, content and safety review.
6. Package source/assets/build with license and checksum manifest.
7. Obtain independent gameplay acceptance.

For That’s My Lingo, demo credits remain virtual, non-redeemable, non-wagering and non-cashout.

## 6. AI and agent workflow
1. Define task, data class, user impact and prohibited actions.
2. Select model/provider with cost and privacy review.
3. Define system policy, tool allowlist, scopes and approval requirements.
4. Create versioned prompts, eval dataset and expected outcomes.
5. Test groundedness, injection resistance, refusal, privacy and tool misuse.
6. Limit rollout; monitor cost, latency, failure and human overrides.
7. Re-evaluate after model, prompt, tool or data changes.

Agents cannot approve their own work, change production authority, access secrets unnecessarily or execute consequential side effects without a verified approval path.

## 7. Backend/data workflow
1. Publish API/schema contract and compatibility policy.
2. Threat-model trust boundaries and authorization.
3. Implement server-side validation, idempotency and audit.
4. Add unit, contract, integration and load tests.
5. Rehearse migrations with backup/restore and rollback.
6. Validate data integrity and reconciliation.
7. Obtain independent acceptance before environment promotion.

## 8. Security workflow
- Security design review for new trust boundaries, data classes, privileged tools and external integrations.
- SAST, dependency, secret, container/IaC and DAST scans as applicable.
- MFA and access review for privileged identities.
- Vulnerability triage by severity, exploitability and exposure.
- Incident handling with containment, evidence preservation, notification assessment and postmortem.

No control may be weakened to make a workflow pass.

## 9. Release workflow
`CANDIDATE → QA ACCEPTED → SECURITY CLEARED → RELEASE PACKET → HUMAN AUTHORIZATION → PROMOTION → SMOKE TEST → OBSERVATION → CLOSEOUT`

Release packet includes:
- source commit SHA and PR review state;
- workflow/run/job/runner evidence;
- test reports and artifact checksum;
- SBOM/provenance where required;
- security and accessibility results;
- data migration and backup evidence;
- deployment target and change window;
- rollback/LKG plan and operator;
- explicit acceptance and human authorization.

Merge, deploy, production activation, certification and LKG promotion are distinct gates. A successful build is not release authorization.

## 10. Incident workflow
1. Detect and declare severity.
2. Assign incident commander and technical lead.
3. Preserve logs, traces and relevant snapshots.
4. Contain using reversible, scoped actions.
5. Restore from known-good state if authorized.
6. Validate customer impact and data integrity.
7. Communicate status through approved channels.
8. Complete postmortem, corrective actions and evidence retention.

## 11. Documentation workflow
Documentation changes are reviewed with code. Each operational claim links to a commit, test, resource, or policy source. Mark examples and placeholders explicitly. Run link checks and code/config validation. Version docs with the implementation they describe.
