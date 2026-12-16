# SAAAE Test Inventory Reconciliation — 2026-12-15

**Repository:** `thelingolegacy-blip/TheLingoLegacy`  
**Base commit inspected:** `6ea9848f3d6141e6ffd698302d7c9ce6039d73da`  
**Disposition:** Documentation-only audit correction; no tests executed, no runtime certified, no production change.

## 1. Authoritative source inventory

The seven SAAAE test files present on the inspected base commit were fetched individually. Test declaration counts below are literal counts of Node.js `test(...)` declarations in each fetched file.

| Test file | Declared test cases |
|---|---:|
| `src/security/saaae/policy.test.mjs` | 11 |
| `src/security/saaae/canonical.test.mjs` | 9 |
| `src/security/saaae/authorization.test.mjs` | 10 |
| `src/security/saaae/approval.test.mjs` | 18 |
| `src/security/saaae/audit.test.mjs` | 13 |
| `src/security/saaae/idempotency.test.mjs` | 8 |
| `src/security/saaae/firestore-adapters.test.mjs` | 3 |
| **Total** | **72** |

The first six files total **69** cases. The Firestore adapter test file adds **3**, producing **72 cases across seven files**.

## 2. Reconciliation of conflicting historical counts

The existing `docs/security/SAAAE-FOUNDATION-v1.md` contains several incompatible statements:

- 69 cases across seven files;
- 66 cases across six files;
- 55 newly authored tests remain unverified;
- 58 additional cases beyond the original eleven policy tests remain unrun.

The inspected source inventory resolves the present file/count arithmetic as **72 declared cases across seven files**. It does **not** establish when each test was authored, whether any test has ever executed, or whether any test failed. The historical figures 55, 66, and 69 must not be presented as current failure counts.

The 55 figure is not mapped to a named set of 55 test declarations or a test-run report. It is therefore classified **UNRECONCILED HISTORICAL CLAIM**, not 55 confirmed failures.

## 3. Execution and evidence status

- Source inventory: **PASS** — all seven named test files fetched from the inspected base commit and declaration counts recorded.
- SAAAE test execution on this commit: **NOT RUN** in this audit.
- Aggregate `npm test`: **NOT RUN** in this audit.
- Hosted CI execution: **NOT VERIFIED**; G02 runner admission remains a separate blocker.
- Firestore emulator/integration/concurrency/IAM/restore tests: **NOT RUN**.
- Live Firebase project, IAM, deployed adapters, and protected-operation integration: **NOT CERTIFIED**.
- Production: **PROTECTED HOLD**; no production resources or settings changed.

A declaration count is not a pass count. A source file, workflow definition, preview, or documentation statement is not execution evidence.

## 4. Workflow evidence gap

The inspected `.github/workflows/saaae-security-tests.yml` invokes `npm run test:saaae` and writes execution metadata, a test log, and checksums into the job summary. It does **not** contain an artifact-upload step. The workflow therefore does not currently provide a downloadable evidence bundle through an artifact upload action.

The workflow also uses `runs-on: ubuntu-latest`. Under the LINGOforge execution governance, GitHub-hosted runners are not the canonical engineering execution foundation and cannot satisfy G02. Do not treat this workflow's configuration as proof of runner admission or LINGOforge execution. Any future workflow change must align with the approved LINGOforge worker admission model and must not bypass G02.

## 5. Required next actions

1. Reconcile the original source of the 55 figure, if a distinct report exists; otherwise retire it as an unsupported historical count in the canonical SAAAE status record.
2. Run all 72 SAAAE tests on one exact commit in an approved isolated LINGOforge environment after G02 admission is independently accepted.
3. Capture the exact repository, commit SHA, runner/worker identity, execution image digest, Node/npm versions, command, exit code, complete test log, and SHA-256 checksums.
4. Retain the evidence as a downloadable artifact in the governed evidence store; independently verify artifact retrieval and checksums.
5. Run the aggregate Core suite separately; do not infer its result from the focused SAAAE suite.
6. Execute emulator/integration, concurrency, IAM-denial, backup/restore, and protected-operation acceptance only against an approved non-production Firebase project. The production project remains out of scope.
7. Keep G03/G04 locked until their respective evidence and independent reviews pass. G05 remains a separate human production authorization gate.

## 6. Safety boundary

This audit changes documentation only. It does not alter application code, tests, GitHub Actions settings, runner registration, Firebase projects, IAM, secrets, Cloudflare, DNS, payments, production deployments, or any canceled work. No merge, release, or production authorization is implied.


## 7. Follow-up candidate test additions — separate draft PRs

After the base inventory was reconciled, two independent draft remediation branches added regression declarations:

| Draft PR | Suite/file | Added declarations | Scope |
|---|---|---:|---|
| [#849](https://github.com/thelingolegacy-blip/TheLingoLegacy/pull/849) | `canonical.test.mjs` | 2 | Reject array accessors without invoking getters; reject non-enumerable array indices |
| [#850](https://github.com/thelingolegacy-blip/TheLingoLegacy/pull/850) | `idempotency.test.mjs` | 2 | Require product/environment scope and verify scope propagation |
| [#850](https://github.com/thelingolegacy-blip/TheLingoLegacy/pull/850) | `firestore-adapters.test.mjs` | 1 | Verify product/environment isolation in durable Firestore claims |
| [#850](https://github.com/thelingolegacy-blip/TheLingoLegacy/pull/850) | `target-cage.test.mjs` | 1 | Ensure completed idempotency replay does not re-execute the protected operation |

If both draft PRs are merged without further test changes, the seven-file SAAAE inventory would rise from 72 to **77 declared cases**. The additional Target Cage regression resides in an eighth file, bringing the combined listed security test inventory to **78 declarations across eight files**.

These are source-level declarations only. Neither PR has a verified workflow run, and none of the added tests has been executed. The 72-case base count remains the historical baseline for the inspected main commit; 77/78 are conditional candidate counts, not passing-test totals.
