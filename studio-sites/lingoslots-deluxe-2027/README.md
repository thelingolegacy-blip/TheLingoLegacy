# LINGOSLOTS DELUXE 2027

An original LINGO LEGACY word-puzzle / reel-interface prototype for digital devices and a future amusement-style cabinet. This workspace is isolated from the legacy five-symbol demo.

## Current scope

- Wave 0: governance, scope, rights and release boundaries.
- Wave 1: product design, user flow, rules, interface and accessibility.
- Wave 2: deterministic five-letter evaluation engine and unit tests.
- Wave 3: responsive browser prototype with five editable letter reels.

## Run locally

From this directory, start a local static server with `python3 -m http.server 4173`, then open `http://localhost:4173`. Native browser modules may be blocked when the page is opened directly using a `file://` URL. The prototype has no package installation or external network dependency.

Run the engine tests from the repository root:

```bash
node --test studio-sites/lingoslots-deluxe-2027/engine.test.mjs
```

## Prototype limitations

The word list and answer selection are client-side solely for this local prototype. This is not secure for competitive or networked play. A production implementation must move answer selection, dictionary validation, scoring and reward issuance to a trusted server. This prototype does not connect to LINGO ID, Firestore, payment systems, wallets, leaderboards or cabinet hardware.

## Economy and legal boundary

The build is free-play only. Points and achievements are non-transferable, non-purchasable, non-redeemable and have no cash value. No wagering, deposits, cash-out, paid spins, ticket redemption or cash-equivalent prizes. Physical cabinet classification and venue legality require a separate legal review before fabrication, distribution or placement.

## Rights boundary

This is an independently developed word-puzzle experience. Do not use television-show footage, audio, logos, scripts, set designs, trade dress, host likenesses or other protected show expression without verified written permission. Conduct trademark clearance before public commercial branding.

## Release status

Prototype branch only. No merge, production deployment, domain/DNS change, app-store submission, physical manufacture or public cabinet placement is authorized by this workspace.
