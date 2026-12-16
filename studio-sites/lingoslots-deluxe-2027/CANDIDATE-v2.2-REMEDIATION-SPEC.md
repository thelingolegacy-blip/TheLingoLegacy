# LINGOSLOTS DELUXE 2027 — Candidate v2.2 Remediation Specification

**Work order:** LLD-2027-MASTER-WO-001  
**Parent candidate:** v2.1 / PR #847  
**Branch:** work/lingoslots-deluxe-2027-candidate-v2-2-remediation  
**Base source:** PR #847 head `140f587254d6f77c4ad6e2fde13963f4f7d32131`  
**Authority:** LINGOforge is the canonical engineering, build, test, orchestration and release platform. GitHub is source control only. AppDeploy and GitHub-hosted runners are not substitutes for LINGOforge execution.  
**Disposition:** remediation specification only; implementation and execution are not claimed by this document.

## 1. Preservation and scope

Candidate v2.2 is additive to Candidate v2.1. It must preserve the existing game mechanics, scoring formula, duplicate-letter evaluator, shared vectors, browser prototype, Dart evaluator, and M0–M12 plan unless a reviewed defect requires a narrowly scoped correction.

Do not modify main, merge PR #847, alter canonical Forge policy, change runner labels, touch production resources, create signing credentials, submit stores, or deploy a kiosk as part of this remediation.

## 2. Repository facts verified before this specification

The v2.1 branch contains:

- `studio-sites/lingoslots-deluxe-2027/engine.mjs` and `engine.test.mjs`;
- `studio-sites/lingoslots-deluxe-2027/dart/lib/lingoslots_deluxe_engine.dart`;
- `studio-sites/lingoslots-deluxe-2027/dart/pubspec.yaml` and Dart tests;
- `contracts/scoring-row-v2.1.json` and `contracts/scoring-vectors-v2.1.json`;
- `evidence/m2-implementation-checkpoint-v2.1.json`;
- canonical Forge gate files at `.forge/governance/gates.yaml`, `.forge/governance/evidence-schema.json`, and `.forge/governance/policy.rego`.

The branch does not contain `studio-sites/lingoslots-deluxe-2027/README-RELEASE.md`. Candidate v2.2 must create it; it must not describe the absent file as already integrated.

## 3. M2 evaluator hardening

### 3.1 Node scoring-row validation

Retain the v2.1 scoring contract:

- one through six rows;
- each row has exactly `word` and `feedback`;
- `word` is exactly five uppercase ASCII letters;
- `feedback` is a dense five-element array containing only `correct`, `present`, or `absent`;
- `solved` is boolean and agrees with whether every status in the final row is `correct`;
- malformed input is rejected and never scored.

Additional v2.2 hardening:

1. Treat evaluator inputs as untrusted data records. Reject accessor properties, symbol keys, non-enumerable unexpected keys, sparse arrays, and unexpected own properties.
2. Avoid invoking attacker-controlled getters while validating. Inspect own property descriptors before reading values; reject accessors.
3. Define the accepted object prototype contract explicitly and keep it aligned with JSON-decoded records.
4. Keep rejection semantics stable: Node throws `TypeError`; Dart throws `ArgumentError`. Cross-runtime parity means equivalent accept/reject decisions and equal numeric outputs, not identical exception classes.
5. Verify the final score is a safe integer in Node. The present bounded formula yields a small score, but the guard protects future contract drift.
6. Keep `evaluateGuess(answer, guess)` as the only trusted producer of feedback. Shape validation alone cannot prove that feedback is truthful for a hidden answer.

### 3.2 Dart parity

Keep the Dart evaluator pure and platform-independent. Confirm the package's supported Dart SDK range against the actual admitted LINGOforge toolchain. Do not raise or lower the SDK constraint based on an assumed local version.

Add parity cases for every shared valid vector and every malformed input representable in Dart. Document JavaScript-only cases (sparse arrays, symbols, property descriptors, accessors) as Node-specific rejection tests rather than pretending Dart has identical object semantics.

### 3.3 Required tests

Expand Node and Dart tests to cover:

- valid one-row and six-row rounds;
- solved and unsolved terminal states;
- duplicate letters, all-correct, all-present and all-absent feedback;
- zero rows, seven rows, wrong row types, missing/extra keys and invalid words;
- null, wrong-length, sparse, extended and invalid feedback;
- non-boolean solved values and solved/final-row mismatch;
- Node symbol keys, non-enumerable keys, getters/setters, unusual prototypes and sparse arrays;
- deterministic randomized valid and malformed cases;
- parity of accepted results, rejected cases and score values.

A passing unit suite is product evidence only. It is not G02 acceptance.

## 4. Vector and fuzz policy

Maintain two separately named suites:

- **Fast parity smoke:** deterministic shared vectors suitable for every pull-request validation.
- **Full fuzz qualification:** 100,000 deterministic seeded cases, including duplicate-letter and malformed-input classes, with seed, generator version, contract version, input digest, output digest, failures and runtime versions recorded.

The prior 10,004-case harness may remain as an explicitly named intermediate smoke suite. It must not be described as satisfying a 100,000-case work-order requirement. A random run without a recorded seed and reproducible generator is not acceptable evidence.

## 5. SQLite ledger and recovery qualification

SQLite work is a separate product subsystem and must not be implied by evaluator parity. Before ledger acceptance:

- identify the SQLite library actually linked by the application, not only the host CLI;
- require a version with the WAL-reset fix (SQLite 3.51.3 or later, or an independently approved fixed build);
- record compile options, journal mode, synchronous setting and connection scope;
- set and verify required durability settings on every writer connection;
- test committed transaction survival, uncommitted rollback, restart recovery, integrity checks, checkpoint outcomes, duplicate/idempotent event handling, concurrent writers, lock contention and bounded retry behavior;
- distinguish process termination from kernel crash or power-loss testing. SIGKILL alone is not proof of physical power-loss durability;
- capture raw database, WAL and SHM evidence under controlled test conditions, with sensitive data excluded.

No WAL or ledger test may emit a canonical G02 PASS.

## 6. Preflight integration and outcome semantics

Preflight must resolve the actual product root from the repository layout and fail closed if expected paths are missing. It must not silently skip a check because a path does not exist.

Use explicit outcomes:

- `TECHNICAL_FAIL`: a required technical check failed;
- `G02_BLOCKED`: canonical G02 evidence is missing, incomplete, invalid or unverified;
- `LEGAL_HOLD`: the required independent legal approval artifact is missing, expired, out of scope or unverifiable;
- `READY_FOR_AUTHORIZATION`: all required technical, security, compliance and review evidence is present, but no release has been authorized;
- `RELEASE_NOT_AUTHORIZED`: no valid explicit human G05 authorization exists.

A script may report these outcomes. It must never self-approve a gate, create a reviewer identity, sign its own output, or convert an environment variable into legal approval.

## 7. G02 evidence boundary — preserve canonical policy

The authoritative G02 remains **CI Startup Recovery and Build Provenance**, as defined by `.forge/governance/gates.yaml` and `.forge/governance/policy.rego`.

Required evidence includes, without substitution:

1. three consecutive clean bootstrap runs;
2. exact source/workflow/event/ref/commit/run/attempt correlation;
3. canonical `lingo-legacy-g02` runner assignment and required labels;
4. numeric job ID and instantiated steps;
5. successful G02 sentinel;
6. retrievable logs with required markers;
7. downloadable, readable artifact with independently computed SHA-256;
8. signed provenance independently verified and bound to the exact source commit;
9. all eight department evidence bundles;
10. zero unresolved critical/high findings;
11. independent reviewer acceptance; and
12. explicit human authorization scoped to G02 clearance only.

Do not weaken, reinterpret, or replace these requirements. Product evaluator, browser, fuzz, SQLite, or kiosk tests are subordinate product evidence and cannot satisfy G02 by themselves. GitHub Actions or a hosted runner is not a substitute for the canonical LINGOforge runner.

## 8. G04 and G05 separation

G04 remains the independent security and compliance audit. Its required evidence includes threat model, access review, vulnerability report and privacy review.

G05 remains Production Release Authorization and requires G03 acceptance, G04 acceptance, a release packet, rollback proof and explicit human authorization.

Pennsylvania legal review is a mandatory release dependency for the intended amusement-only operating model. Approval must be a signed, independently verifiable artifact bound to:

- this product and work order;
- exact candidate version and source commit;
- reviewer identity, authority and organization;
- review date, applicable legal version and scope;
- mechanics reviewed, including virtual credits, advertising, prizes/redemption, distribution and kiosk operation;
- permitted and prohibited operating posture;
- expiry/reassessment trigger; and
- detached signature and independently verifiable trust chain.

An environment variable, checkbox, unsigned memo, disclaimer, or developer assertion is not legal approval. This specification does not provide legal advice or establish compliance.

## 9. README-RELEASE.md required contents

The release runbook must state:

- the exact candidate and work order;
- build/test commands as executed by LINGOforge, not assumed local commands;
- toolchain and dependency lock requirements;
- fast parity and full 100,000-case fuzz distinction;
- SQLite library/version and recovery acceptance;
- evidence bundle schema and independent SHA-256/provenance verification;
- G02, G03, G04 and G05 gate ownership and non-substitution;
- legal approval artifact requirements;
- rollback and incident handling;
- explicit no-release conditions and protected-hold status.

Commands may be documented as planned until an admitted LINGOforge run proves them. The runbook must label each command as `SPECIFIED`, `EXECUTED`, or `VERIFIED`; never infer execution from a script's existence.

## 10. Acceptance and status

Candidate v2.2 is ready for independent review only after its implementation is present, source-aligned tests are executed by the admitted LINGOforge runtime, artifacts are preserved and independently checked, and the review findings are resolved.

Current known status at specification creation:

| Control | Status |
|---|---|
| PR #847 / Candidate v2.1 | Open draft; preserved |
| Candidate v2.2 implementation | Specification only |
| Node/Dart tests | Authored; execution not established |
| Cross-runtime parity | Not verified |
| 100,000-case fuzz | Not verified |
| SQLite recovery | Not verified |
| Canonical LINGOforge execution | Not established in this session |
| G02 | FAIL / UNVERIFIED |
| G03 | LOCKED |
| G04 | LOCKED |
| G05 | LOCKED |
| Legal acceptance | Pending |
| Production / signing / kiosk | PROTECTED HOLD / NOT AUTHORIZED |

This document does not authorize merge to main, gate transition, signing, store submission, public distribution, payment activation, production deployment or physical kiosk operation.


## 3.4 Shared malformed JSON corpus

Candidate v2.2 adds `contracts/scoring-malformed-vectors-v2.2.json` as a language-neutral rejection corpus. It contains concrete JSON-representable malformed values (including invalid row containers, malformed row records, invalid words and feedback, and solved-state mismatches). Both Node and Dart test suites consume the same corpus and must reject every case. JavaScript-only object-shape attacks—symbols, accessors, sparse arrays, descriptors and prototypes—remain additional Node-specific tests because JSON and ordinary Dart collections cannot represent those distinctions.


### 3.1.1 Array prototype boundary

Node validation also requires scoring-row and feedback arrays to retain the current realm's ordinary `Array.prototype`. Replaced prototypes are rejected before indexed data is consumed. This supplements dense-index, descriptor and own-key validation. JavaScript Proxy traps remain outside the JSON-data contract; callers must deserialize untrusted JSON into ordinary data before scoring.
