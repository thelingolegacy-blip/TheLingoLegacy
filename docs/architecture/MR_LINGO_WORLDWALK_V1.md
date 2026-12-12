# MR. LINGO WORLDWALK — v1 Architecture and Prototype Contract

Status: isolated non-production foundation. This document and package do not certify a connected product, avatar asset, game integration, retail catalog, child-mode policy deployment, or spatial/holographic hardware.

## Product behavior

MR. LINGO WORLDWALK is the page-aware and world-aware participation runtime within LINGO LIFE. MR. LINGO is the disclosed AI avatar; the user remains in control. Every product publishes a versioned Experience Manifest so the avatar adapts to the destination rather than relying on hard-coded page coordinates or generic chat behavior.

The experience has two independent layers:

1. Avatar presentation: walk, turn, idle, point, pick up, present, duck, dodge and run animations.
2. Application action: semantic page navigation, catalog retrieval, lesson navigation or game-control invocation through a registered adapter.

An avatar animation is never evidence that the corresponding application action succeeded. Adapters return explicit results and the UI must distinguish proposed, authorized, executed and failed actions.

## Experience Manifest v1

Each manifest declares schema version, stable experience ID, display name, age band and content rating; semantic destinations and navigation zones; typed actions with risk, reversibility and optional capability requirements; supported capabilities, avatar behaviors and accessibility modes; product-specific permissions and data-source expectations.

The initial sample is packages/mr-lingo-worldwalk/examples/lingolane-experience-manifest.json. Product data such as price, size, color and availability must come from a current connected catalog adapter; the sample does not invent products or inventory.

## 2D page adapter

The first adapter discovers only elements explicitly marked with data-worldwalk-destination. It uses accessible labels and destination IDs, scrolls to the selected element and focuses it. It does not use visual scraping, screen-coordinate clicking, credential capture or access-control bypass. A product page can expose sections, cards, aisles, lessons and other destinations through this contract.

Reduced-motion behavior is supported. Conventional navigation remains available and must never be hidden behind the avatar.

## Action charter and autonomy

The policy module supports five per-experience modes:

- Guide: explain and point; never execute.
- Suggest: recommend an action; never execute.
- Confirm each: execute only after explicit per-action confirmation.
- Session assist: execute only registered, low-risk, reversible actions with an unexpired action-specific grant.
- Accessibility assist: bounded assistance only when accessibility mode and its action-specific grant are explicitly enabled.

Emergency stop, invalid manifests, unknown actions, missing adapters, missing consent, expired grants and prohibited action classes fail closed. Purchase, payment, cashout, account changes, deletion, external messages and external bookings are outside avatar authority. Existing checkout or product flows remain responsible for their own authorization and confirmation.

Child mode uses account/guardian-provided age settings, never visual or voice inference. Camera, microphone, location, contacts, biometrics, social, external links and commerce are disabled by default and require a separate guardian-approved, lawful, explicit flow where applicable.

## Initial product adapters

- LINGOlane / STYLE: navigate aisles, present catalog-backed garments, compare verified attributes, compose outfits and hand off to existing cart/checkout. Virtual fit accuracy must not be implied without validated sizing data. Photo and measurement processing are opt-in.
- LINGOlibrary / Cotton School: guide through classrooms, lessons, shelves and chapters; narrate licensed content; offer progressive hints and preserve lesson position. Confirm the canonical Cotton School product mapping before connecting a real content source.
- LINGOarcade / eligible LINGOslots games: read trusted game state/events and invoke only registered controls. Spin, jump, duck, dodge and run are supported only where the target game's action API explicitly exposes them. Never evade anti-cheat or automate competitive play. That's My Lingo remains virtual-credit-only, with no wagering, cashout or prize activation.
- Child-directed worlds: separate age-appropriate manifests, reading level, simplified navigation, guardian controls and disabled-by-default external capabilities.

## Device and reality model

The first deliverable is a 2D web companion with semantic navigation and accessible controls. 3D world waypoints, mobile AR (ARKit/ARCore), WebXR, supported TV companion controls and spatial-device adapters are later capability-negotiated increments. A normal phone or television cannot produce a free-floating volumetric hologram by software alone. Holographic projection is a hardware-dependent research track, not a first-release promise.

## Data and security boundaries

- Context is scoped to the active experience and session; retain only what is needed.
- Camera, microphone, location, biometrics and room mapping are off unless separately enabled.
- Do not identify bystanders or treat camera observations as verified facts.
- Every action is checked against the current manifest, consent, entitlement, autonomy mode and session grant.
- The server remains authoritative for identity, entitlement, game state, inventory and consequential actions.
- The user can pause, stop, hide the avatar, revoke grants, reset adaptation and delete the session.
- Prompt or manifest content is untrusted data and cannot override the charter or policy engine.

## Prototype acceptance sequence

1. Validate the manifest schema and reject malformed or duplicate IDs.
2. Demonstrate semantic navigation on a sample 2D landing page with reduced-motion support.
3. Demonstrate a 2D avatar shell with visible action/mode status and immediate stop.
4. Demonstrate a mock 3D clothing aisle and catalog-backed presentation using fixture data clearly marked as demo.
5. Demonstrate progressive learning hints in a child-safe fixture world.
6. Demonstrate mock spin and movement controls through a typed game adapter; reject unregistered actions.
7. Test child-mode denials, consent denial, expired grants, adapter errors, stop behavior and audit trace completeness.
8. Add independent security, privacy, accessibility and product review before connecting real APIs.

## Current evidence

The repository branch contains the initial policy module, LINGOlane manifest fixture, semantic 2D navigation adapter and automated test files. These are source artifacts only. Tests have not yet been executed in a local or hosted runner in this work session. No connected product API, real catalog, game control, child account, production resource or holographic device has been accessed or changed.
