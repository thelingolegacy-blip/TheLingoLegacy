# LINGOSLOTS DELUXE 2027 — Release Engineering Runbook

**Work order:** LLD-2027-MASTER-WO-001  
**Candidate lineage:** Candidate v2.1 (PR #847) → Candidate v2.2 remediation  
**Execution authority:** LINGOforge  
**Source control:** GitHub  
**Disposition:** PLANNED RUNBOOK — commands and procedures below are not evidence that execution occurred.

## 1. Release posture

The product remains a virtual-credit-only word-puzzle experience. No wager, paid spin, cash-out, transfer, redemption, monetary payout, or cash-equivalent reward is authorized by this runbook.

The browser prototype is not an authoritative competitive service. Client-side points are local demonstration state, not an account balance or trusted ledger.

Release sequence:

`PRESERVE → REPAIR → VERIFY → ACCEPT → AUTHORIZE → RELEASE`

No step may be skipped. A draft PR, successful unit test, preview, screenshot, source commit, or generated evidence file does not authorize production.

## 2. Execution authority and evidence labels

All canonical builds, tests, automation, orchestration and release operations must execute through the admitted LINGOforge platform and its controlled workers.

- GitHub stores source and review history; it is not the execution foundation.
- GitHub-hosted runners and AppDeploy are not substitutes for LINGOforge.
- Do not claim a command was executed unless the LINGOforge run ID, worker identity, exact source SHA, raw logs and artifacts are recorded.
- Label every procedure `SPECIFIED`, `EXECUTED`, or `VERIFIED`.
- Missing runtime admission, permission, log, artifact or reviewer means `BLOCKED` or `UNKNOWN`, never PASS.

## 3. Candidate source and toolchain

The product source root is:

`studio-sites/lingoslots-deluxe-2027/`

Relevant evaluator sources:

- Node: `engine.mjs`, `engine.test.mjs`;
- Dart package: `dart/pubspec.yaml`, `dart/lib/lingoslots_deluxe_engine.dart`, and `dart/test/`;
- shared contracts: `contracts/scoring-row-v2.1.json`, `contracts/scoring-vectors-v2.1.json`.

The pipeline must resolve the product root from the repository checkout and verify every required path before invoking tools. Missing paths are hard failures; no check may silently skip because a file or directory is absent.

Before build, record exact commit SHA, branch/ref, source inventory, lockfiles, dependency graph, toolchain versions and approved build image digest. The Dart SDK constraint must match the admitted LINGOforge toolchain. Node test commands must use the repository's actual `.mjs` test files; do not assume a TypeScript compilation layout that is not present.

**Status:** source and toolchain commands are SPECIFIED. No LINGOforge execution is asserted here.

## 4. Evaluator and parity verification

### Fast parity smoke

Run the complete deterministic shared vector set against Node and Dart. Compare accepted/rejected behavior and numeric scores. Record contract version, vector-set SHA-256, toolchain versions, run IDs, raw outputs and mismatch report.

### Full fuzz qualification

The full qualification requirement is 100,000 reproducible seeded cases. Record:

- seed and generator version;
- contract and vector versions;
- input and output digests;
- runtime versions;
- valid and malformed input class counts;
- Node/Dart parity mismatches;
- raw logs and machine-readable result.

A 10,004-case harness may be retained as an intermediate smoke test only. It does not satisfy the 100,000-case qualification requirement. An unseeded random run is not reproducible evidence.

Scoring row structure validation does not prove feedback correctness against a hidden answer. Only feedback produced by the trusted evaluator with the actual answer can establish that relationship.


## 4A. Current source-level M2 implementation commands

The following commands are **SPECIFIED**, not executed or verified. Run them only inside an admitted LINGOforge worker after toolchain admission and source-SHA capture.

From the product root:

```sh
node --test engine.test.mjs
node fuzz/qualify-guess-evaluator.mjs 1280069703
```

From the Dart package root:

```sh
dart pub get --enforce-lockfile
dart analyze --fatal-infos
dart test
```

The Dart package currently has no committed `pubspec.lock`; dependency resolution must therefore be reconciled and a lockfile generated/reviewed in the admitted build environment before claiming a reproducible locked build. Do not run `dart pub get --enforce-lockfile` until that prerequisite is satisfied. The correct first-time dependency resolution flow is to resolve dependencies in a controlled worker, inspect and commit the resulting lockfile, then use `--enforce-lockfile` in subsequent builds.

The Node fuzz command is a 100,000-case deterministic single-runtime reference-oracle qualification for `evaluateGuess`. It is not cross-runtime parity proof, scoring-row fuzz proof, SQLite qualification, or G02 evidence. Cross-runtime parity still requires both runtimes to execute the same shared vectors and malformed JSON-representable cases, with output digests and exact runtime versions recorded.

## 5. SQLite ledger and recovery qualification

SQLite qualification is a separate product evidence stream. Before accepting the ledger:

1. Identify the SQLite library linked into the actual application binary.
2. Verify the linked library is SQLite 3.51.3 or later, or another independently approved fixed build. Checking only the host `sqlite3` CLI is insufficient.
3. Record compile options, journal mode, synchronous mode, connection scope and runtime build identity.
4. Set and verify required durability settings on every writer connection.
5. Exercise committed transaction survival, uncommitted rollback, restart recovery, integrity checks, checkpoint outcomes, duplicate/idempotent event handling, concurrent writers, lock contention and bounded retry behavior.
6. Preserve database, WAL and SHM evidence with test IDs, exact binary identity and independently computed artifact hashes.
7. Distinguish process termination from kernel crash or power-loss testing. SIGKILL is not proof of physical power-loss durability.

Do not report SQLite evidence as G02 acceptance.

## 6. Preflight outcomes

The preflight aggregator must produce one or more explicit blocking statuses:

- `TECHNICAL_FAIL` — a required build, test, schema or runtime check failed.
- `G02_BLOCKED` — canonical G02 evidence is missing, invalid, incomplete or not independently verified.
- `LEGAL_HOLD` — required legal approval is missing, expired, outside scope or unverifiable.
- `READY_FOR_AUTHORIZATION` — all required technical, security, compliance and independent-review evidence is present; release is still not authorized.
- `RELEASE_NOT_AUTHORIZED` — valid explicit human G05 authorization is absent.

Preflight must not self-approve gates, create reviewer identities, sign its own output, or treat an environment variable as legal approval.

## 7. Canonical governance gates

The repository's existing `.forge/governance/gates.yaml`, `.forge/governance/evidence-schema.json` and `.forge/governance/policy.rego` remain authoritative. This runbook does not redefine them.

### G02 — CI Startup Recovery and Build Provenance

G02 requires all of the following:

- three consecutive clean bootstrap runs;
- exact source/workflow/event/ref/commit/run/attempt correlation;
- canonical `lingo-legacy-g02` runner assignment and required labels;
- numeric job ID and instantiated steps;
- successful G02 sentinel;
- retrievable logs with required markers;
- downloadable, readable artifact with independently computed SHA-256;
- signed provenance independently verified and bound to the exact source commit;
- all eight department evidence bundles;
- zero unresolved critical/high findings;
- independent reviewer acceptance; and
- explicit human authorization scoped to G02 clearance only.

Product unit tests, browser tests, fuzzing, SQLite recovery and kiosk tests are subordinate evidence. None can replace G02 requirements. Do not substitute a hosted runner for the canonical LINGOforge runner.

### G03 — Cross-Department Integration and QA

G03 remains locked until G02 is accepted and the integration matrix plus independent QA acceptance are complete.

### G04 — Security and Compliance Audit

G04 remains locked until the threat model, access review, vulnerability report and privacy review are complete and independently accepted.

### G05 — Production Release Authorization

G05 requires G03 acceptance, G04 acceptance, a complete release packet, rollback proof and explicit human authorization. A preflight green result is not G05 authorization.

## 8. Pennsylvania legal approval artifact

The amusement-only operating model requires independent legal review before release. The review must evaluate the actual product mechanics and distribution posture, including virtual credits, advertising, prizes or redemption, purchasing, monetization, and physical kiosk operations.

The approval must be signed and independently verifiable, and bound to the product, work order, exact candidate/source commit, reviewer identity and authority, review date, applicable legal version, scope, permitted/prohibited operating posture, expiry/reassessment trigger and detached signature/trust chain.

An environment variable, checkbox, unsigned memo, disclaimer or developer assertion is not legal approval. This runbook is not legal advice and does not establish compliance.

## 9. Rollback and incident response

Before any future release authorization, preserve:

- exact release candidate and source commit;
- signed build provenance and artifact hashes;
- configuration and schema versions;
- data migration plan and tested reverse/forward recovery;
- last known-good artifact and verified restore procedure;
- incident owner, escalation path and stop/rollback criteria.

Rollback must be tested in the admitted LINGOforge environment before G05. No rollback proof is claimed by this document.

## 10. Current status

| Control | Current disposition |
|---|---|
| Candidate v2.1 / PR #847 | Open draft; preserve |
| Candidate v2.2 | Partial Node validator hardening, regression tests, and deterministic fuzz harness authored; Dart lockfile, cross-runtime fuzz, SQLite and broader implementation pending |
| Node/Dart tests | Authored; execution not established |
| Cross-runtime parity | NOT VERIFIED |
| Full 100,000-case fuzz | NOT VERIFIED |
| SQLite recovery | NOT VERIFIED |
| LINGOforge runtime evidence | NOT ESTABLISHED in this session |
| G02 | FAIL / UNVERIFIED |
| G03 | LOCKED |
| G04 | LOCKED |
| G05 | LOCKED |
| Legal acceptance | PENDING |
| Production, signing and physical kiosk | PROTECTED HOLD / NOT AUTHORIZED |

This runbook does not authorize merge to main, gate transition, signing, app-store submission, public distribution, payment activation, production deployment or physical kiosk operation.


## 4.1 Shared malformed-input corpus

`contracts/scoring-malformed-vectors-v2.2.json` is consumed by both Node and Dart test suites. It holds concrete JSON-representable invalid inputs and requires equivalent rejection in both runtimes. Node-only hostile-object tests remain separate for JavaScript features that cannot be represented in JSON or ordinary Dart collections. The corpus is source-authored; it has not yet been executed by LINGOforge.


### Node input boundary note

The Node validator requires ordinary current-realm arrays for the rows container and each feedback vector, in addition to dense indices and exact own-key checks. It rejects replaced array prototypes. The scoring API contract is JSON data; arbitrary Proxy objects are not a supported input representation. This change is source-authored and has not been runtime-verified.


### 4B. Scoring-row JSON fuzz qualification

A deterministic single-runtime scoring-row harness is provided at `fuzz/qualify-scoring-rows.mjs`. It generates 100,000 JSON-round-tripped valid and malformed scoring requests, checks valid scores against an independent formula oracle, and requires malformed requests to be rejected. It records the seed, generator version, input digest, output digest, case counts and Node version.

Specified command from the product root:

```sh
node fuzz/qualify-scoring-rows.mjs 1280069703
```

This harness is source-authored and has not been executed in this candidate. It qualifies only the Node JSON scoring-row boundary. It does not establish Node/Dart parity, feedback correctness against an answer, SQLite recovery, LINGOforge execution, G02, independent acceptance or release authorization.
