# Wave 0 — Governance and Preservation

**Work order:** LLD-2027-MASTER-WO-001  
**Product:** LINGOSLOTS DELUXE 2027  
**Branch:** feat/lingoslots-deluxe-2027-waves-0-3  
**Base commit:** 51230214ce7f5158da72911cefe427e8b697451f  
**Status:** scoped prototype work; no production authorization

## Preservation

- Preserve the canonical repository and existing legacy LINGOslots demo.
- Implement DELUXE 2027 in a separate directory; do not overwrite existing production or shared surfaces.
- Work only on the feature branch and submit a reviewable pull request.
- Do not alter branch protection, CI runner labels, G02 policy, production routes, DNS, secrets, payment settings or live services.

## Product boundaries

- Original five-letter word-puzzle mechanics with a slot-inspired five-reel presentation.
- Local browser prototype only in Waves 0–3.
- Free virtual points only; no wager, stake, paid spin, purchase, cash-out, transfer, redemption or cash-equivalent reward.
- Outcomes are based on documented word-puzzle skill, not a chance-based payout schedule.
- No external show assets or distinctive television-show presentation.

## Trust boundaries

The browser prototype may contain a small demonstration word list and client-side answer selection. These are not suitable for competitive play. Production must use server-authoritative answer selection, word-list versioning, guess validation, score calculation, anti-replay protections and idempotent achievement issuance.

## Data minimization

No account, precise location, payment, wallet, advertising or analytics integration is included in this phase. Future integrations require a separate reviewed data-flow and privacy specification.

## Release chain

PRESERVE → BUILD → VERIFY → INDEPENDENT REVIEW → ACCEPT → HUMAN AUTHORIZE → PROMOTE

A feature branch, passing local unit tests, a PR, a preview or a screenshot does not constitute production acceptance or release authorization.

## Rollback

Because all work is additive and isolated, rollback is to close the PR and remove the feature branch after preserving review evidence. No production rollback is needed because no production resource is changed.
