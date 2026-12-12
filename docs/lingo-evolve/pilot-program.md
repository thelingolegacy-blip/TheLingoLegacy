# LINGO EVOLVE — Seven Pilot Work Packages

**Status:** SPECIFICATION STARTER — implementation not yet claimed  
**Program version:** 0.1.0  
**Governance:** PROTECTED HOLD; isolated sandbox work only

## Pilot selection rationale

The seven pilots intentionally represent different domains and learning modalities. Their purpose is to validate whether Evolve Core can support distinct product experiences without forcing identical journeys or KPIs.

## Common pilot packet

Each pilot must produce:
1. Canonical identity and source-of-truth reconciliation.
2. Product brief: purpose, audience, jobs-to-be-done, value, non-goals.
3. Feature requirements and user journeys.
4. Product DNA configuration validated against the shared schema.
5. Interaction/design specification and accessibility requirements.
6. Architecture, data classification, API/event contracts and dependency map.
7. Threat model, privacy/rights/age review and permission model.
8. Prototype plan and isolated test environment.
9. Product-specific test plan, synthetic fixtures and measurable KPIs.
10. Acceptance matrix, rollback, support and operating notes.

## Pilot 1 — THAT'S MY LINGO: Game Evolution Studio

**Primary method:** learn by playing and creating.  
**Feature:** player-facing challenge creation, guided strategy practice, vocabulary/reaction activities, personalized progression and game-mode experimentation.

**MVP slices**
- Guided challenge catalog with difficulty tiers.
- Practice mode that does not mutate competitive or wallet state.
- Challenge builder using bounded, validated templates.
- Private playtest and feedback capture.
- Progress view showing demonstrated skills without unsupported claims.

**Acceptance**
- Core game rules and existing 5×3 / 20-payline Option 2 stake contract remain unchanged unless separately approved.
- Virtual credits only; visible no-cash-value disclosure; no wagering, deposits, cashout or prize redemption.
- Challenge definitions are deterministic, versioned and validated.
- Accessibility, responsive layout, abuse and regression tests pass.
- No client-side result or balance is treated as authoritative for persistent shared state.

## Pilot 2 — KottonsCode: Code & Create Workshop

**Primary method:** learn by building and debugging.  
**Feature:** age-appropriate coding puzzles, logic missions, guided projects, safe debugging and interactive story-based coding.

**MVP slices**
- Project gallery with skill bands and learning objectives.
- In-browser constrained code exercises or deterministic block-based starter activities.
- Explainable hints that reveal progressively rather than immediately solving.
- Private project portfolio and progress reflection.
- Adult/educator-facing progress controls where appropriate.

**Acceptance**
- Safe execution boundary; no arbitrary server-side code execution.
- Age classification and child privacy/guardian controls resolved before any child account or public child-facing launch.
- Curriculum objectives, answer keys and accessibility reviewed.
- Tests cover solution correctness, hint behavior, isolation and data deletion.

## Pilot 3 — AZORA: Imagination & Life Skills Journey

**Primary method:** learn through musical storytelling.  
**Feature:** interactive story choices, rhythm and listening activities, creative expression, friendship scenarios and family co-viewing.

**MVP slices**
- Canon-consistent episode companion.
- Choice-based reflection prompts with no punitive scoring.
- Rhythm/listening activity using original or properly licensed audio.
- Printable/offline family activity sheet.
- Caregiver controls and clear content/age labeling.

**Acceptance**
- Preserve AZORA's 2D animated musical dramedy canon, 10 episodes × 22 minutes, ages 8–12/co-viewing.
- Child-safety, privacy, moderation and guardian review gates pass.
- Music, voice, character and illustration rights documented.
- No psychological diagnosis, therapeutic claims or sensitive child profiling.

## Pilot 4 — LINGOzap: Financial Literacy & Simulation Lab

**Primary method:** learn by simulating.  
**Feature:** sandbox budgeting, USD/sats concepts, transaction-flow walkthroughs, fee awareness, custody education and decision simulations.

**MVP slices**
- Explicitly simulated wallet with synthetic balances.
- Budget and cash-flow scenarios.
- Lightning payment lifecycle simulator with test vectors.
- Custody tradeoff explainer and recovery education.
- Fraud/scam recognition scenarios.

**Acceptance**
- Every screen clearly distinguishes simulation from real funds.
- No real transfer, conversion, custody change, card, bank or payment action in this pilot.
- No live credentials or production wallet integration.
- Ledger invariants, rounding, idempotency and failure cases tested using synthetic data.
- Any future live financial function requires its own legal, provider, security, custody and human-approval gates.

## Pilot 5 — LINGOproJtec: Future Lab

**Primary method:** learn by inventing and prototyping.  
**Feature:** wearable concepts, accessibility experiments, interaction prototypes, device simulations and feasibility notebooks.

**MVP slices**
- MR. LINGO interaction storyboard and device-state simulator.
- Accessibility challenge cards.
- Sensor/privacy permission simulator.
- Hardware feasibility matrix for display, projection, power, thermal, connectivity and safety.
- Prototype decision log.

**Acceptance**
- No claim of free-floating holographic projection without validated hardware.
- No physical device control or sensor collection in the software-only pilot.
- Safety, privacy, accessibility and OEM dependencies documented.
- Feasibility claims trace to measurable tests or are marked unknown.

## Pilot 6 — LINGO Enterprise: Enterprise Intelligence Observatory

**Primary method:** learn by operating and analyzing.  
**Feature:** read-only operational observatory, workflow simulations, evidence completeness checks and governance training.

**MVP slices**
- Read-only view of approved project/product metadata.
- Synthetic operational scenarios and incident simulations.
- Evidence-manifest completeness evaluator.
- Workflow and dependency visualization.
- Role-based learning exercises with no privilege grant.

**Acceptance**
- Read-only by default; no production mutation capability.
- SAAAE policy and exact-scope authorization remain authoritative.
- No agent self-approval or privilege escalation.
- Data access is source-backed, scoped, logged and privacy-minimized.
- Existing G02 and release hold are displayed truthfully.

## Pilot 7 — askLINGO / LINGOai: Intelligence Discovery Engine

**Primary method:** learn by researching, reasoning and evaluating.  
**Feature:** grounded research journeys, structured multi-step reasoning, citation checks, alternative generation and task-quality self-evaluation.

**MVP slices**
- Research brief builder with explicit question and evidence needs.
- Source-grounded synthesis with citation coverage checks.
- Alternative-solution comparison and assumption register.
- Evaluation harness for correctness, grounding, refusal and prompt-injection resilience.
- Human-reviewed prompt/knowledge change proposals.

**Acceptance**
- Preserve disabled production facade and existing v2/17-workstream architecture.
- Provider calls, agent execution and privileged tools remain disabled until real staging credentials, policy adapters, evaluations and security acceptance exist.
- Tools default disabled; exact-scope allowlists; server-side authorization.
- Test hallucination, citation fidelity, prompt injection, privacy leakage, refusal and regression.
- The system may recommend improvements but cannot self-approve or silently alter its model, permissions or production code.

## Cross-pilot Evolve Core validation

The seven pilots collectively test:
- shared Product DNA schema and versioning;
- independent product experience configuration;
- reusable activity/progression primitives without common UX assumptions;
- feedback provenance and consent;
- sandbox isolation and synthetic data;
- common evidence and evaluation contracts;
- per-product KPIs;
- permission boundaries and independent acceptance.

**Exit condition:** all seven have accepted specifications and reproducible sandbox prototypes, with product-specific test evidence. This is not production release authorization.
