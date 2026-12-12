# LINGOzap — Execution, Setup and Integration Register

**Register date:** 2026-12-12  
**Status:** ACTIVE ENGINEERING REGISTER — TESTNET / NO-REAL-FUNDS ONLY  
**Canonical repositories:** `thelingolegacy-blip/TheLingoLegacy` (Core), `thelingolegacy-blip/TheLingoLegacy-Web` (Web), `thelingolegacy-blip/Lingo-enterprise` (Enterprise)

## 1. Control status

| Control | Current state | Evidence / next action |
|---|---|---|
| Product foundation | MERGED | Core PR #768; foundation documents only |
| Web experience | MERGED — DESIGN PREVIEW | Web PR #69; disconnected wallet panel; no financial operations |
| Web regression repair | OPEN / DRAFT | Web PR #72; exact-head tests and CI admission still required |
| Core hosted CI admission | BLOCKED / UNVERIFIED | Core issue #777; zero-job startup failures; administrator diagnosis required |
| Money primitives | IMPLEMENTED IN ISOLATED BRANCH | This branch adds pure integer-only functions and deterministic tests; not yet merged or CI-accepted |
| Authoritative ledger database | DECISION REQUIRED | Approve a data-store ADR after inventory, consistency, backup/restore, access and residency review |
| LINGO ID / SAAAE integration | REUSE REQUIRED / NOT CONNECTED TO LINGOzap | Integrate existing verified token identity plus server-side default-deny authorization |
| Bitcoin wallet / Lightning | NOT REGISTERED / NOT SELECTED | Select testnet-only SDK/node/LSP after technical, custody, security and legal review |
| Fiat / banking / cards | NOT ENABLED | No partner registration or live rails authorized |
| Android | SCAFFOLD ONLY | Build, signing and device acceptance not verified |
| iOS | NOT BUILD-READY | Existing project placeholders require supported Flutter/Xcode generation and validation |
| webOS | NOT BUILD-READY | No app package/manifest or remote-navigation QA verified |
| Production deployment | PROTECTED HOLD | No route, DNS, Worker, secrets, payment, database or release promotion authorized |

## 2. Environment setup register

| Environment | Purpose | Allowed data / network | Required controls |
|---|---|---|---|
| Local | Pure unit tests and UI development | Fixtures only | No production credentials; deterministic tests |
| CI | Static checks, unit tests, type/lint/build | Fixtures only | Hosted job admission and exact-head artifacts |
| Staging | Isolated application integration | Test identities and testnet only | LINGO ID + SAAAE, Access, isolated bindings, no customer funds |
| Testnet | Wallet / Lightning proof of concept | Testnet sats with no monetary value | Server-pinned network identity; key isolation; explicit test labels |
| Production | Future regulated service | DISABLED | Separate legal, partner, security, accounting and owner authorization |

No credentials, API tokens, private keys, seed phrases, service-account keys or recovery codes belong in this register or source control. Store approved secrets only in the existing authorized secret-management boundary after the provider and environment are approved.

## 3. Registration and integration register

| Integration / registration | Existing owner boundary | Current status | Entry criteria |
|---|---|---|---|
| Core repository and product path | Existing Core repo | REGISTERED | This execution branch; preserve canonical repository |
| Web product surface | Existing Web repo | REGISTERED | Keep /lingozap separate from /wallet Universal Legacy Wallet |
| LINGO ID identity | Existing identity platform | REUSE / VERIFY | Token issuer, audience, expiry, revocation and subject mapping tests |
| SAAAE authorization | Existing security control plane | REUSE / VERIFY | Default-deny action/resource policy; decision ID and audit event |
| Firebase staging identity | Existing Firebase project | REUSE / VERIFY | Confirm staging-only project and app configuration |
| Authoritative ledger store | Existing platform data estate | NOT SELECTED | Approved ADR; transactionality, atomic journal+idempotency+outbox |
| Bitcoin testnet wallet SDK | New external dependency candidate | NOT SELECTED | Comparative PoC, license/security review, pinned network guard |
| Lightning node / LSP sandbox | External provider candidate | NOT SELECTED | Testnet support, webhook verification, limits, reliability, exit plan |
| Price/quote source | External data candidate | NOT SELECTED | Source provenance, timestamp, expiry, rate limits; simulated display only |
| Fiat sponsor / ACH / RTP / card | Regulated partners | NOT REGISTERED | Legal scope, contracts, licensing, funds flow, compliance and separate approval |
| KYC / AML / sanctions | Compliance provider | NOT REGISTERED | Legal applicability and risk assessment before partner selection |
| Android distribution | Google Play | NOT REGISTERED | Signed build, privacy disclosures, testing, policy review and release authorization |
| iOS distribution | Apple App Store | NOT REGISTERED | Valid Xcode project, signed archive, privacy disclosures, review and release authorization |
| LG webOS | LG developer/distribution | NOT REGISTERED | Dedicated TV package, remote-navigation/accessibility QA, partner account review |

"Not registered" means no account, contract, credential, webhook, callback URL, API key or live connection was verified or created by this work.

## 4. Implementation register

| ID | Work item | State | Acceptance evidence |
|---|---|---|---|
| LZ-001 | Pure integer amount parsing/formatting | IMPLEMENTED — BRANCH ONLY | `src/lingozap/money.mjs` |
| LZ-002 | Per-asset journal balance invariant | IMPLEMENTED — BRANCH ONLY | Rejects cross-asset netting; deterministic tests |
| LZ-003 | Rational integer conversion helper | IMPLEMENTED — DISPLAY FIXTURES ONLY | Explicit toward-zero rounding; not a live quote engine |
| LZ-004 | Unit test execution | PENDING HOSTED CI | Node test run, job logs, artifact/commit evidence |
| LZ-005 | Ledger-store ADR | BLOCKED | Approved decision and operational review |
| LZ-006 | Idempotent journal persistence | BLOCKED | Store selection, atomicity/concurrency tests |
| LZ-007 | LINGO ID + SAAAE adapter | BLOCKED | Existing verifier and policy integration tests |
| LZ-008 | Testnet wallet/Lightning adapter | BLOCKED | Selected SDK/LSP and testnet network identity proof |
| LZ-009 | Isolated staging API | BLOCKED | Route/binding owner review and isolated deployment authorization |
| LZ-010 | Web UI integration | PREVIEW ONLY | Contract tests; no live wallet or money actions |
| LZ-011 | Flutter integration | NOT STARTED | Existing app path reconciliation; Android/iOS build evidence |
| LZ-012 | Independent accounting/security review | NOT STARTED | Signed review findings and remediation closure |

## 5. Immediate execution sequence

1. Review this branch's money primitives and tests; run local static checks and hosted exact-head checks when CI admission is restored.
2. Complete path-level review of the existing Core data estate and write the authoritative ledger-store ADR before any financial persistence or migration.
3. Reuse existing LINGO ID and SAAAE; prove identity and authorization separately.
4. Compare testnet wallet/Lightning SDK and sandbox providers; record selection rationale, threat model, costs, webhook design and exit plan before dependency registration.
5. Implement an isolated testnet adapter and deterministic payment lifecycle with idempotency, replay protection and reconciliation.
6. Connect the Web preview and existing Flutter shell to the same isolated API only after API, identity and route acceptance.
7. Validate Android and iOS independently; treat webOS as a separate future target.
8. Complete independent security, accounting, operational and legal/compliance reviews.
9. Keep all production/mainnet/fiat/custody functions disabled until separate written owner authorization.

## 6. Release evidence checklist

- [ ] Exact commit SHA and branch recorded
- [ ] Workflow ID, run ID, job ID and runner captured
- [ ] Relevant steps completed; logs retrievable
- [ ] Test/build artifacts retained with checksum
- [ ] No secrets or key material in source, logs or artifacts
- [ ] Per-asset accounting invariants and concurrency tests pass
- [ ] Idempotency, webhook replay and reconciliation tests pass
- [ ] Testnet-only network enforcement proven
- [ ] Independent reviewer acceptance recorded
- [ ] Rollback and incident procedures tested
- [ ] Separate owner authorization for any release scope

**Release law:** OBSERVED ≠ PROVEN ≠ ACCEPTED ≠ AUTHORIZED. This register does not authorize production deployment, DNS/routes, provider activation, customer funds, mainnet or release promotion.
