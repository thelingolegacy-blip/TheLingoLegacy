# Loyalty Lane Apparel | iOS and Android launch plan
Issue #650 • standalone brand within THE LINGO LEGACY • internal preview only

## Sprint 1 — Collection preview
Mobile engineering: use Flutter for a shared iOS and Android client. Inspect existing Flutter workspace before adding a standalone target. Start with guest browsing, collection, item detail, local favorites and a collapsible archive. Use the three concepts and nine archived designs in loyalty-lane-apparel/index.html. The drawings are provisional. No accounts, analytics, payment SDKs or live endpoints in the first build.
QA: compare all 12 item names to the preview. Test offline restart, favorite persistence, back navigation, text scaling, VoiceOver and TalkBack. Check 320, 390 and 412 px layouts and landscape. Record screenshots and device/OS versions. No overflow or order actions permitted.

## Sprint 2 — Catalog and fulfillment
Merchandising: restore Shopify merchant access with owner review of charges. Match Tapstitch samples to approved artwork, supplier SKU, sizes, colors, cost, availability and permitted images. Confirm sample fit before making sizing claims. Calculate unit contribution as net sale less garment, printing, shipping subsidy, packaging, processing and returns allowance. Owner approves margin and price per SKU.
Commerce engineering: map variants through a server-side adapter. Keep credentials off devices. Missing or stale inventory disables purchase. Connect a sandbox cart and hosted checkout only after provider access. Confirm shipping, tax, cancellation, duplicate webhook handling, refunds and fulfillment using test orders. Reconcile provider order IDs and amounts on both clients.

## Sprint 3 — Private beta and decision
Release engineering: build signed iOS and Android candidates in admitted LINGOforge environments. Use TestFlight and Google Play internal testing after approval. Test on physical iPhone and Android, including interrupted payment and failed network recovery. Keep production disabled. Archive commit, run IDs, hashes, logs, reviewer decisions and rollback build. Remove failing builds from testing and restore the previous verified preview.
No additional public domain, store publication or live payments until required G02–G05 evidence, independent acceptance and explicit release authorization. Track checkout failures, fulfilled orders, returns and contribution per delivered unit after launch.