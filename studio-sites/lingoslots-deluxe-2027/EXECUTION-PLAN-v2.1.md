# LINGOSLOTS DELUXE 2027 — Candidate v2.1 Master Execution Plan

**Work order:** LLD-2027-MASTER-WO-001  
**Product:** LINGOSLOTS DELUXE 2027  
**Planning baseline:** main @ `6ea9848f3d6141e6ffd698302d7c9ce6039d73da`  
**Remediation branch:** `work/lingoslots-deluxe-2027-candidate-v2-1-remediation`  
**Authority:** LINGOforge is the canonical build, engineering, automation, test, orchestration and release platform. GitHub is source control only. AppDeploy is excluded.  
**Disposition:** staged engineering plan; not a G02 clearance, release certificate, signing approval, legal acceptance or production authorization.

## 1. Execution rules

Use the existing `.forge/manifest.yaml`, `.forge/governance/evidence-schema.json`, `.forge/governance/gates.yaml` and `.forge/governance/policy.rego` as the governing contract. Do not create a competing workflow schema or infer a runtime contract that has not been inspected.

Sequence:

`PRESERVE → INSPECT → RECONCILE → DESIGN → IMPLEMENT → TEST → VERIFY → ACCEPT → AUTHORIZE → RELEASE`

Parallel work is allowed only where dependencies are satisfied. Each sprint must record its exact source SHA, scope, owner role, prerequisites, commands executed by the admitted LINGOforge runtime, raw evidence locations, artifact SHA-256, reviewer and disposition. A missing runtime, permission, test, artifact or reviewer produces `BLOCKED` or `UNKNOWN`, never PASS.

No work in this plan authorizes production deployment, public distribution, app-store submission, production signing, physical kiosk manufacture/placement, payment activation or a gate transition.

## 2. Current source-backed disposition

| Area | Current observation | Disposition |
|---|---|---|
| Waves 0–3 foundation | PR #797 is merged; governance, design v2, Node evaluator, tests and browser prototype exist | Existing foundation; re-review against Candidate v2.1 |
| Source preservation | Source-control baseline record added on this branch; Git blob SHAs recorded | Captured; independent SHA-256 archive verification remains open |
| Browser award path | `finishRound(true)` adds `scoreRound(rows, true)`; `resetRound()` does not award points | Confirmed by source inspection |
| Node evaluator | `scoreRound()` trusts `rows.length` and `row.feedback` shape | Remediation required |
| Dart evaluator | Not present in inspected product directory | Not established |
| Cloud Functions | Not established by this inspection | Not established |
| SQLite ledger/offline sync | Not present in inspected product directory | Not established |
| Hardware controller/watchdog | Not present in inspected product directory | Not established |
| Flutter platform configuration | Not established for this product | Not established |
| 100,000-iteration fuzz run | Not executed in this session | NOT RUN |
| LINGOforge runtime admission | No runner-admission or workflow-execution interface available in this session | BLOCKED |
| Legal/independent acceptance | No acceptance evidence supplied by this checkpoint | PENDING |

This table is a status snapshot, not a claim that uninspected repositories or systems do not exist.

## 3. Milestone and wave map

### M0 / Wave 0 — Preservation and bootstrap baseline

**Sprint 0.1 — Source inventory**
- Record the exact main commit and source paths.
- Capture Git blob SHAs for the game sources and governing Forge files.
- Distinguish Git blob identifiers from downloaded-byte SHA-256 checksums.
- Preserve the original Waves 0–3 merge and history.

**Sprint 0.2 — Bootstrap and recovery contract**
- Inspect existing bootstrap, hook, token and index declarations.
- Reconcile them against the existing Forge manifest and evidence schema.
- Do not create a new workflow runtime contract.
- Define additive rollback and source-recovery steps.

**Exit:** exact source identity, preservation record, dependency inventory and approved rollback procedure. No execution PASS is implied by source inventory.

### M1 / Wave 1 — Product contract, tokens and indexes

**Sprint 1.1 — Product/rules reconciliation**
- Reconcile GAME-DESIGN-v2 with Candidate v2.1 requirements.
- Freeze the five-letter, six-attempt, duplicate-letter and free-play-only rules.
- Keep all points non-transferable, non-purchasable, non-redeemable and without cash value.
- Record unresolved product decisions explicitly.

**Sprint 1.2 — Design tokens and accessibility**
- Define versioned visual tokens and responsive layout constraints.
- Preserve the black/crimson/gold visual system and star-free identity.
- Define keyboard, touch, focus, contrast, reduced-motion and screen-reader acceptance cases.

**Sprint 1.3 — Content/index integrity**
- Version the answer and guess dictionaries.
- Validate uniqueness, normalization, word length and locale assumptions.
- Keep answer material out of untrusted client authority for competitive modes.

**Exit:** approved, versioned product contract, token/index manifests and testable acceptance cases.

### M2 / Wave 2 — Deterministic evaluator and shared contract

**Sprint 2.1 — Candidate v2.1 scoring-row validation**
- Specify the exact accepted row shape and rejection behavior before changing implementation.
- Validate the rows container, row count bounds, word shape, feedback array length and allowed feedback enum.
- Reject malformed, sparse, null, extra-field or internally inconsistent rows according to the approved contract.
- Validate the `solved` argument and its consistency with the final row.
- Ensure invalid input cannot produce points.
- Preserve the documented scoring formula only after its inputs are validated.

**Sprint 2.2 — Node evaluator remediation**
- Implement the approved validation contract in the existing `engine.mjs`.
- Add positive, negative, boundary and malformed-input tests.
- Keep the evaluator pure and deterministic.
- Do not silently coerce malformed scoring rows into valid rows.

**Sprint 2.3 — Pure-Dart evaluator**
- Implement the same normalized word, duplicate-letter feedback and scoring contract in Dart.
- Use no platform APIs in the pure evaluator.
- Keep Node and Dart outputs byte-for-byte or structurally identical for shared vectors.

**Sprint 2.4 — Shared parity vectors**
- Create a language-neutral fixture set.
- Cover repeated letters, all-correct, all-absent, mixed feedback, invalid words, maximum attempts, solved/unsolved state and malformed score rows.
- Record contract version and vector-set digest.

**Current checkpoint (2026-12-13):** The Candidate v2.1 scoring-row contract, Node validation implementation, 17 Node test cases, and language-neutral JSON scoring vectors have been authored on the isolated remediation branch. Status: IMPLEMENTED / NOT EXECUTED. The pure-Dart evaluator, isolated Dart package manifest and 12 authored Dart tests have now also been added, including malformed-row, invalid-field, feedback-shape, solved-flag and boundary rejection cases. Node and Dart test suites remain NOT RUN; actual cross-runtime parity is NOT VERIFIED pending LINGOforge runtime/worker admission.

**Exit:** Node and Dart evaluators pass the same approved vector set in admitted LINGOforge execution. No parity claim before both are actually executed.

### M3 / Wave 3 — Browser experience and client integration

**Sprint 3.1 — Browser prototype hardening**
- Preserve the existing browser experience.
- Integrate the approved evaluator contract without duplicating scoring logic.
- Ensure reset/restart does not award points.
- Ensure score is awarded exactly once on a valid solved-round transition.

**Sprint 3.2 — Accessibility and responsive acceptance**
- Test keyboard and touch flows, focus order, status announcements, contrast, reduced motion and narrow-screen layout.
- Validate invalid input does not consume an attempt.
- Validate round completion and next-round state transitions.

**Sprint 3.3 — Browser integration**
- Exercise the complete user journey against deterministic fixtures.
- Keep client-side demo answers and local points explicitly prototype-only.
- Do not expose a client-authoritative competitive score or balance.

**Exit:** browser interaction and accessibility acceptance against the approved rules contract.

### M4 / Wave 4 — Trusted backend and session authority

**Sprint 4.1 — Cloud Functions/API contract**
- Define versioned request/response schemas for session creation, answer submission, round completion and score receipt.
- Define authentication, authorization, rate limits, idempotency and audit events.
- Specify error behavior and compatibility policy.

**Sprint 4.2 — Server-authoritative game session**
- Move answer selection, dictionary validation, attempt count, feedback and scoring to the trusted backend for competitive/networked modes.
- Bind every operation to a session, ruleset version and source dictionary version.
- Reject client-supplied scores and replayed submissions.

**Sprint 4.3 — Backend test suite**
- Add contract, authorization, duplicate request, race, expiry and abuse tests.
- Run only against isolated test resources admitted by LINGOforge.

**Exit:** server-side authority proven in isolated tests; no production endpoint or service activation.

### M5 / Wave 5 — Bonus mechanics and progression

**Sprint 5.1 — Bonus/scoring contract**
- Specify bonuses as deterministic, versioned skill rules.
- Prevent random payout, wager multipliers, cash value or redeemable reward behavior.
- Test scoring boundaries and maximum/minimum outcomes.

**Sprint 5.2 — Progression and achievement issuance**
- Define idempotent achievement events and replay protection.
- Separate illustrative local points from any future account-level progression.
- Require server-verifiable eligibility for persisted progression.

**Sprint 5.3 — Abuse and reconciliation**
- Test duplicate events, reordered events, retries and conflicting state.
- Define authoritative reconciliation and audit records.

**Exit:** deterministic bonus/progression contract with idempotency and abuse tests.

### M6 / Wave 6 — Command Center and observability

**Sprint 6.1 — Operational Command Center**
- Define read-only game/session health, queue, version, error and evidence views.
- Separate prototype telemetry from user-identifiable data.
- Require least privilege and auditable operator actions.

**Sprint 6.2 — Traceability**
- Define correlation IDs across client, API, session, ledger and hardware simulator.
- Record structured errors and privacy-safe diagnostic events.
- Integrate LINGOtrace requirements for service tracing and root-cause analysis.

**Sprint 6.3 — Operator controls**
- Specify pause, quarantine, replay inspection and safe recovery behavior.
- No operator UI action may override gate policy or authorize production.

**Exit:** inspectable operational model and testable observability contracts.

### M7 / Wave 7 — SQLite offline ledger and LED controller

**Sprint 7.1 — Transactional SQLite schema**
- Define append-only event/ledger records, unique idempotency keys, schema versions and integrity constraints.
- Define transaction boundaries and crash consistency.
- Define backup, restore and migration compatibility.

**Sprint 7.2 — Offline queue and synchronization**
- Specify local event queue, ordering, retry, conflict resolution and server reconciliation.
- Prevent duplicate score/progression issuance.
- Test interrupted writes, restart, clock skew, duplicate delivery and partial sync.

**Sprint 7.3 — LED/controller protocol**
- Define a hardware-independent protocol and deterministic simulator first.
- Validate command bounds, acknowledgement, timeout, disconnect and safe-state behavior.
- Do not connect physical hardware or activate cabinet outputs during simulation work.

**Exit:** repeatable SQLite recovery and protocol-simulator evidence; physical deployment remains unauthorized.

### M8 / Wave 8 — State-machine hardening and 100,000-iteration fuzzing

**Sprint 8.1 — State-machine model**
- Define legal round/session transitions and invariants.
- Include reset, pause, resume, timeout, disconnect, retry, duplicate submission and recovery.
- Reject impossible or out-of-order transitions.

**Sprint 8.2 — Property and fuzz harness**
- Use deterministic seeds and reproducible failure minimization.
- Exercise at least 100,000 generated state/input sequences.
- Include malformed rows, Unicode/normalization edges, duplicate letters, boundary counts and transaction interruption.

**Sprint 8.3 — Evidence and regression**
- Preserve seed, generator version, corpus digest, iteration count, failure count and minimized reproductions.
- Add every discovered defect as a deterministic regression test.
- A run that did not execute all 100,000 iterations is incomplete.

**Exit:** exact 100,000-iteration run with zero unexplained failures, retrievable logs, reproducible seeds and independent review. This is not G02 evidence unless it independently satisfies G02's contract.

### M9 / Wave 9 — Multi-platform builds and signed-build pipeline design

**Sprint 9.1 — Platform inventory**
- Verify actual Flutter/Dart versions, package IDs, platform manifests, signing configuration references and SDK availability.
- Inventory Web, iOS, Android and supported device targets without assuming configuration exists.

**Sprint 9.2 — LINGOforge build lanes**
- Implement isolated, reproducible platform build workers only after worker admission is proven.
- Pin toolchains and dependencies.
- Capture build logs, artifact inventories, checksums and provenance.

**Sprint 9.3 — Signing pipeline design**
- Define key custody, signing identity, authorization, rotation, revocation and audit.
- Use test-only signing material in isolated non-production verification where permitted.
- Production signing remains NOT AUTHORIZED.

**Exit:** reproducible non-production build evidence and a reviewed signing design. No store submission or production signature.

### M10 / Wave 10 — Watchdog, disaster recovery and release resilience

**Sprint 10.1 — Hardware watchdog**
- Implement and test a software watchdog against the protocol simulator.
- Define heartbeat, timeout, fault detection, safe state and restart policy.
- Test power loss, process crash, stuck output and communication loss.

**Sprint 10.2 — Disaster recovery**
- Define backup cadence, recovery point/time objectives, restore verification and data reconciliation.
- Rehearse restore in disposable isolated environments.
- Verify ledger integrity and event idempotency after recovery.

**Sprint 10.3 — Operational resilience**
- Exercise worker loss, service interruption, queue backlog and partial platform failure.
- Verify safe degradation and documented operator response.

**Exit:** independently reviewed watchdog simulation and repeatable DR evidence. No physical cabinet activation.

### M11 / Wave 11 — Storefront, Pennsylvania compliance and rights review

**Sprint 11.1 — Storefront/platform readiness**
- Prepare platform-specific age rating, disclosures, privacy, accessibility, content and support checklists.
- Keep all store submissions disabled pending acceptance and authorization.

**Sprint 11.2 — Pennsylvania legal/compliance package**
- Document gameplay, point mechanics, free-play status, consideration, prize/reward treatment, cabinet behavior, venue model and distribution assumptions.
- Obtain qualified Pennsylvania counsel review of applicable amusement-device, skill-game, gaming, consumer-protection and promotional rules.
- Do not characterize a legal question as cleared based on an internal checklist.

**Sprint 11.3 — Rights and privacy**
- Review trademarks, trade dress, original assets, fonts, audio, licenses, privacy disclosures and data retention.
- Resolve all material findings before commercial release review.

**Exit:** completed compliance dossier and written counsel disposition. Legal acceptance remains pending until actually received.

### M12 / Wave 12 — Independent acceptance, human authorization and closeout

**Sprint 12.1 — Integrated acceptance**
- Verify every applicable workstream against its frozen acceptance criteria.
- Reconcile source SHAs, test reports, artifacts, SHA-256 checksums, SBOM/provenance, vulnerabilities, accessibility, platform matrix, ledger recovery and DR evidence.
- Confirm no critical/high unresolved findings.

**Sprint 12.2 — Independent review**
- Reviewer must be independent of the implementation author.
- Record evidence references, exact source revision, predicate results, exceptions and decision.
- Reject incomplete, stale, self-attested or uncorrelated evidence.

**Sprint 12.3 — Human authorization**
- Prepare a release packet with exact candidate commit SHA, artifact SHA-256 manifests, target, scope, rollback plan and legal disposition.
- Obtain explicit human approval for each applicable gate.
- No agent or automated test may self-authorize a gate transition.

**Sprint 12.4 — Closeout**
- Record accepted, rejected, blocked and deferred items.
- Preserve rollback and source history.
- Release only if every applicable gate independently passes and the required human authorization is recorded.

**Exit:** independent acceptance and explicit human authorization. Commercial deployment remains blocked until the formal release authority approves it.

## 4. Cross-cutting acceptance requirements

Every milestone must produce:
- a versioned specification and acceptance checklist;
- exact source commit and changed-file inventory;
- dependency/toolchain inventory;
- executable tests and actual run identifiers where execution is required;
- raw logs and machine-readable reports;
- downloadable artifacts with independently calculated SHA-256;
- security/privacy findings and disposition;
- rollback/recovery procedure;
- independent reviewer decision.

The eight Forge execution departments must each produce their own evidence bundle: Core, Web, Mobile, Games, AI, Backend, CI/CD and Governance. A department may report NOT_APPLICABLE only with a documented rationale accepted by Governance; it may not silently omit its evidence.

## 5. Gate and release constraints

- G02 remains FAIL / UNVERIFIED until every conjunctive predicate in the existing gate policy is independently satisfied, including three consecutive clean runs on the canonical self-hosted runner.
- G03, G04 and G05 remain LOCKED until their own predecessor and acceptance requirements are met.
- No hosted runner, local shell, browser preview or AppDeploy execution may be represented as canonical LINGOforge evidence.
- No gate state may be changed by this plan or by an implementation agent.
- No merge to main, production deployment, signing, app-store submission, physical kiosk deployment or public distribution is authorized by this document.

## 6. Immediate next execution slice

1. Complete M0 baseline verification and preserve the exact branch/source relationship.
2. Reconcile Candidate v2.1 scoring-row requirements into a versioned evaluator contract before modifying `scoreRound()`.
3. Implement Node validation and its negative/boundary tests on this isolated branch.
4. Define shared parity vectors before the Dart implementation.
5. Continue dependent milestones in parallel only after their interfaces and prerequisites are approved.

**Status rule:** source inspection is OBSERVED; code change is IMPLEMENTED; a command that actually ran is EXECUTED; evidence correlation is VERIFIED; independent review is ACCEPTED; human decision is AUTHORIZED. These states are not interchangeable.


## Candidate v2.2 continuation — 2026-12-16

**Continuation branch:** `work/lingoslots-deluxe-2027-candidate-v2-2-remediation`  
**Review PR:** #853 (draft; stacked on the v2.1 remediation branch)

### Repository-aligned work added

- Added `CANDIDATE-v2.2-REMEDIATION-SPEC.md` to formalize the implementation, fuzz, SQLite, evidence and legal-review requirements.
- Added `README-RELEASE.md` with LINGOforge execution boundaries, source-aligned commands, evidence labels and G02/G03/G04/G05 separation.
- Hardened Node scoring-row validation to reject accessors without invoking them, symbol/non-enumerable properties, unusual prototypes, sparse arrays and unexpected properties.
- Added Node regression tests for hostile object descriptors and container properties.
- Added a deterministic 100,000-case Node guess-evaluator reference-oracle harness at `fuzz/qualify-guess-evaluator.mjs`.

### Current v2.2 status — source changes are not runtime acceptance

| Track | Status |
|---|---|
| Node scoring-row validation | IMPLEMENTED / NOT EXECUTED |
| Node hostile-object regression tests | AUTHORED / NOT EXECUTED |
| Dart scoring-row validation | Existing v2.1 implementation; further runtime parity review pending |
| Shared Node/Dart vectors | Present; NOT EXECUTED |
| 100,000-case deterministic Node guess fuzz | Harness added; NOT EXECUTED |
| 100,000-case cross-runtime parity | NOT IMPLEMENTED / NOT VERIFIED |
| Scoring-row malformed-input fuzz | NOT IMPLEMENTED / NOT VERIFIED |
| Dart dependency lockfile | Missing; controlled resolution and review required |
| M3 browser integration/accessibility | Acceptance criteria documented; changes and execution pending M2 review |
| M4 trusted backend/session authority | NOT ESTABLISHED in this product directory |
| M5 identity/anti-abuse | NOT ESTABLISHED |
| M6 durable ledger/offline sync | NOT ESTABLISHED |
| M7 kiosk/hardware/watchdog | NOT ESTABLISHED |
| M8 security/privacy/operations | NOT ACCEPTED |
| M9–M12 release/distribution | NOT ACCEPTED |
| SQLite linked-library qualification | BLOCKED pending identification of the actual application/library integration |
| LINGOforge worker execution | BLOCKED / NOT ESTABLISHED in this session |
| G02 | FAIL / UNVERIFIED |
| G03/G04/G05 | LOCKED |
| Production | PROTECTED HOLD / NOT AUTHORIZED |

### Required next work

1. Review the new Node validator and tests in the actual LINGOforge worker.
2. Resolve and commit the Dart dependency lockfile under controlled toolchain admission.
3. Execute Node and Dart suites and compare all shared vectors.
4. Extend fuzzing to score-row JSON inputs and cross-runtime comparisons; preserve deterministic seeds and digests.
5. Identify the actual SQLite library and application integration before implementing durability tests. Do not introduce a standalone mock database and label it application recovery.
6. Complete M3 browser fixes only after M2 contract acceptance; then continue M4–M12 against the existing execution plan and actual repositories.
7. Preserve canonical G02 policy and require independent reviewer and explicit human gate authorization.

No runtime command, test, fuzz run, SQLite recovery, browser acceptance, backend integration, legal review, gate transition or release is claimed by this update.


### Shared malformed-input vectors added

- Added `contracts/scoring-malformed-vectors-v2.2.json` with concrete JSON-representable invalid inputs.
- Updated Node and Dart tests to consume the same corpus and require rejection for each case.
- Kept JavaScript-only property-descriptor, symbol, prototype and sparse-array cases in Node-specific tests.
- The corpus and test wiring are IMPLEMENTED in source; execution and cross-runtime parity remain NOT VERIFIED until admitted LINGOforge runs produce correlated evidence.


### Additional Node structural hardening

Node scoring-row and feedback arrays now require the ordinary current-realm `Array.prototype`; regression coverage rejects replaced prototypes. This is IMPLEMENTED in source and NOT EXECUTED. Inputs are expected to be JSON-decoded data; arbitrary Proxy objects are outside the supported scoring contract.


## Candidate v2.2 continuation — scoring-row fuzz source addition

**Source change:** Added `fuzz/qualify-scoring-rows.mjs`, a deterministic 100,000-case JSON-boundary harness for the Node `scoreRound` implementation. It generates valid and malformed JSON-representable requests, checks valid scores against an independent formula oracle, requires malformed requests to reject, and emits reproducibility digests and runtime identity.

**Status:** IMPLEMENTED / NOT EXECUTED. This is single-runtime Node product evidence only. Node/Dart cross-runtime fuzz parity, admitted LINGOforge execution, independent review and all canonical gate transitions remain unverified or locked.
