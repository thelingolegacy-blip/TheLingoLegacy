# LINGOSLOTS DELUXE 2027 — Game Design v2.0

## Product promise

A premium, television-game-show-inspired word challenge presented through five animated letter reels. The player solves five-letter words through vocabulary, deduction and positional feedback. The slot-machine metaphor is a visual presentation layer, not a wagering mechanic.

## Audience and platforms

- General-audience casual word-game players; final age rating requires review.
- Responsive web prototype first.
- Shared game rules intended for later iOS, Android and touchscreen cabinet clients.
- Cabinet hardware and physical deployment are outside this prototype's authorization.

## Core loop

1. Start a free practice round.
2. Receive a hidden five-letter answer.
3. Spin the letter reels to create a starting arrangement, or enter a guess directly.
4. Edit the five reel windows using keyboard or touch.
5. Submit a valid five-letter word.
6. Reveal position-aware feedback: green = exact position; gold = present elsewhere; gray = absent, accounting for duplicate-letter frequency.
7. Continue for up to six attempts.
8. Complete the word or see the answer after the final attempt.
9. Earn local skill-based points for completion, accuracy and attempts used. Persistent XP/achievement progression is a later, server-backed feature.
10. Start another round or exit.

## Modes (planned)

- Classic: six guesses, five-letter answer.
- Turbo: shorter optional timer; timer does not affect answer selection.
- Mystery: clue revealed after a configured attempt.
- Double LINGO: two sequential puzzles; no random payout.
- Legacy Vault: multi-puzzle campaign with cosmetic/achievement unlocks.
- Daily Challenge: fixed, versioned puzzle seed after server implementation.
- Head-to-Head Practice: asynchronous or local skill comparison only; no stakes.

Only Classic is included in the Wave 3 prototype.

## Letter feedback algorithm

For each guess:
1. Mark exact-position matches first and decrement the answer's remaining letter counts.
2. For each remaining guess character, mark present-elsewhere only if a remaining answer count exists; decrement that count.
3. Mark all other positions absent.

This frequency-aware two-pass evaluation prevents duplicate letters from being over-counted.

## Scoring

Prototype score is deterministic:
- Solve bonus: 100 points.
- Attempt efficiency bonus: 20 points per unused attempt.
- Position accuracy bonus: 5 points per exact-position letter across submitted guesses.
- No random payout, stake, multiplier on a wager, cash value or redeemable balance.

Scores are illustrative local demo points. Production scoring and progression require server authority, anti-cheat review and a separately approved scoring contract.

## Accessibility

- Keyboard entry and visible focus.
- Touch-friendly letter controls.
- Semantic labels and live status announcements.
- No flashing or rapid strobing.
- Respect prefers-reduced-motion.
- Sound is off by default and may be added only as opt-in.
- High-contrast status colors are paired with text/symbol cues.
- Clear restart, pause/exit and rules access.

## Visual direction

- Industrial Noir / Crimson Shadow.
- Black and charcoal base, crimson accents, restrained metallic gold.
- Five prominent letter windows with high-contrast states.
- No star symbols in brand marks, product names, UI badges or decorative elements.
- Original typography, icons, motion, sounds and stage language.
- Do not imitate a television show's distinctive set, host, logo, music or graphic package.

## Acceptance

- All valid five-letter guesses are accepted from the local curated demo list.
- Invalid length and unknown words are rejected without consuming an attempt.
- Duplicate-letter feedback is frequency-aware.
- Correct answer ends the round; six failed attempts reveal the answer and end the round.
- Next Round creates a new puzzle while cumulative session points remain; reloading the page resets the local session.
- Keyboard and touch interactions work.
- Layout remains usable on narrow mobile and desktop widths.
- Virtual-only/no-cash-value disclosure remains visible.
