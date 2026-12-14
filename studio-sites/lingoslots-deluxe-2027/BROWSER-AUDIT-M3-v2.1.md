# LINGOSLOTS DELUXE 2027 — M3 Browser Audit v2.1

**Work order:** LLD-2027-MASTER-WO-001  
**Candidate:** v2.1  
**Audit type:** source inspection and acceptance design only  
**Disposition:** OBSERVED / NOT EXECUTED / NOT ACCEPTED  
**Authority:** LINGOforge remains the canonical engineering and execution platform. GitHub is source control only. AppDeploy is excluded.

## 1. Inspected source baseline

The following files were inspected on `work/lingoslots-deluxe-2027-candidate-v2-1-remediation`:

| File | Observed Git blob SHA |
|---|---|
| `app.mjs` | `18e6c0c96445a425bfe46c744aa84308fc30e39a` |
| `index.html` | `eff1d12f8e1734bafb75210d8d8dfb88a1591771` |
| `styles.css` | `a88d9c5a3c854479a3d55fde73540b2f52eb7e6d` |

These are source-control observations, not runtime evidence.

## 2. Confirmed current behavior

1. The browser imports `chooseDemoWord`, `evaluateGuess`, `isValidGuess` and `scoreRound` from the shared Node module.
2. Each accepted guess appends `{ word, feedback }`, where feedback is produced by `evaluateGuess(answer, guess)`.
3. Invalid dictionary input updates the live status message and does not append a row or consume an attempt.
4. A correct guess calls `finishRound(true)`; the sixth unsuccessful guess calls `finishRound(false)`.
5. `finishRound` sets `finished = true`, disables game controls and adds the solved-round score once through the normal submit-event path.
6. `resetRound` clears the current round and does not award points. The running score remains in page memory only.
7. Answer selection and scoring are client-side demo behavior. No authenticated session, server-authoritative answer, account ledger, or durable points balance is established by these files.
8. The interface labels the experience FREE PLAY and states that points have no cash value. Planned feature cards are explicitly labeled PLANNED MODE.

## 3. Findings and required treatment

### M3-F01 — Screen-reader feedback specificity

The guess board receives a generic accessible label and each row is labeled with the guessed word. The live status region announces remaining attempts, but it does not announce the five per-letter feedback states. A screen-reader user may therefore miss the equivalent of the visual exact-position / present / absent clues.

**Required remediation:** announce each submitted guess and its five feedback results in a concise, non-color-dependent text representation. Keep the existing live status region useful and avoid duplicate or excessively verbose announcements.

### M3-F02 — Multi-field entry and paste behavior

The UI uses five one-character inputs. JavaScript advances focus after a character is entered and supports Backspace navigation, but there is no explicit paste-distribution behavior or documented assistive-technology interaction contract.

**Required remediation:** define and test paste of a five-letter string, selection/replacement behavior, keyboard-only navigation, mobile input behavior, and screen-reader labels. A pasted value must be normalized consistently and must not bypass dictionary validation.

### M3-F03 — Color-independent feedback

The visual board uses CSS classes and color to distinguish feedback. The current HTML does not expose a textual status for each cell.

**Required remediation:** expose each cell's feedback state programmatically and in text; preserve sufficient contrast and do not rely on color alone.

### M3-F04 — Score award idempotency boundary

The ordinary submit flow is guarded by `finished`, and the current code adds score only inside `finishRound`. This is a source-level observation, not a proof against repeated events, future refactors, browser reloads, or hostile client manipulation.

**Required remediation:** add browser integration tests for one score award per solved round, no award on loss/reset/invalid input, and no second award after completion. Treat the displayed total as local prototype state only. Do not present it as an account balance or trusted competitive result.

### M3-F05 — Prototype persistence and authority disclosure

The score and round number are held in JavaScript memory and reset on page reload. The answer and score are client-visible/runtime-controlled.

**Required remediation:** keep disclosures explicit: local demo points are ephemeral and non-transferable, non-purchasable, non-redeemable, and have no cash value. Any networked or competitive mode must wait for the M4 server-authoritative session and scoring contract.

### M3-F06 — State transition and attempt integrity

Source flow indicates invalid guesses do not consume attempts, valid guesses append one row, and the sixth unsuccessful valid guess completes the round. These transitions have not been browser-executed.

**Required remediation:** cover empty/partial input, invalid dictionary word, valid incorrect word, solved first attempt, solved final attempt, six unsuccessful attempts, next round, rapid/double submit, and controls after completion.

## 4. M3 acceptance matrix

| ID | Scenario | Acceptance condition |
|---|---|---|
| M3-A01 | Initial load | Six attempts available; score starts at zero; no round points issued |
| M3-A02 | Partial/empty input | Submission rejected; row count and attempts unchanged |
| M3-A03 | Invalid dictionary word | Clear status feedback; no row and no attempt consumed |
| M3-A04 | Valid incorrect guess | Exactly one row appended; one attempt consumed; five feedback states exposed |
| M3-A05 | Duplicate-letter feedback | Browser output matches the shared v2.1 vectors |
| M3-A06 | First-attempt solve | Round completes; score formula applied exactly once |
| M3-A07 | Sixth-attempt solve | Round completes; score formula applied exactly once with zero unused-attempt bonus |
| M3-A08 | Six failed guesses | Round completes as loss; no points awarded |
| M3-A09 | Reset / next round | Board and attempt state reset; prior total unchanged; no award caused by reset |
| M3-A10 | Post-completion input | Controls remain disabled; no additional row or score |
| M3-A11 | Keyboard-only | All game actions reachable and operable; focus remains visible and predictable |
| M3-A12 | Screen reader | Guess and per-cell feedback states are announced without color dependence |
| M3-A13 | Paste / mobile | Five-letter paste is handled predictably; invalid content cannot bypass validation |
| M3-A14 | Responsive layout | No clipped or overlapping controls at supported narrow widths |
| M3-A15 | Reduced motion | Reduced-motion preference is honored |
| M3-A16 | Local-only disclosure | UI does not imply persistent, redeemable, account-level or cash-value points |

## 5. Execution and evidence requirements

M3 browser verification is blocked until the canonical LINGOforge worker/runtime is discoverable, admitted and authorized for this workstream. Do not substitute a hosted GitHub runner, local shell, browser preview, Higgsfield sandbox, or AppDeploy.

When admitted, the M3 run must record:

- exact source commit SHA and changed-file inventory;
- browser engine/version, viewport/device profile and test harness version;
- deterministic fixture and answer/dictionary version;
- executable test/run IDs, raw logs and machine-readable results;
- accessibility checks, including keyboard and screen-reader test evidence;
- screenshots or video only as supporting evidence, never as a replacement for machine-readable results;
- artifact SHA-256 values and independent verification;
- unresolved findings, reviewer identity/role and acceptance disposition.

## 6. Current disposition and dependencies

- M2 evaluator contract and implementations: **IMPLEMENTED_NOT_EXECUTED**.
- Node and Dart tests: **NOT RUN**.
- Node/Dart parity: **NOT VERIFIED**.
- M3 browser audit: **SOURCE_INSPECTED; ACCEPTANCE CRITERIA DOCUMENTED**.
- M3 integration changes: **DEFERRED** until M2 contract/implementation is independently reviewed and executed in LINGOforge.
- M3 browser execution and accessibility acceptance: **BLOCKED** pending LINGOforge runtime and worker admission.
- G02: **FAIL / UNVERIFIED**.
- G03, G04, G05: **LOCKED**.
- Production: **PROTECTED HOLD**.
- Signing: **NOT AUTHORIZED**.
- Physical kiosk: **NOT AUTHORIZED**.
- Pennsylvania legal acceptance: **PENDING**.

This audit does not authorize a merge to main, gate transition, release, signing, store submission, public distribution, payment activation, or physical deployment.
