# LINGOWOOD Reference Architecture
## 1. Style
Modular, API-first, event-aware and security-by-default. Start with a modular application and bounded contexts; split into independently deployed services only when scale, isolation or team ownership justifies operational cost.

## 2. Logical layers
1. Experience: web/mobile shells, world navigation, destinations and accessibility.
2. Identity and policy: LINGO ID contract, SAAAE authorization, consent, age/guardian controls and audit.
3. Intelligence: askLINGO orchestration, model/provider abstraction, retrieval, tools and safety policies.
4. Avatar/presentation: MR. LINGO animation, voice, expression and typed action adapters.
5. Core engines: Create, Build, Design, Learn, Challenge and Progression.
6. Domain services: projects, assets, community, moderation, rewards and marketplace.
7. Integration: LINGO Nexus and versioned adapters to approved products/providers.
8. Platform: compute, storage, delivery, secrets, observability, backups and CI.
9. Governance: policy, rights, privacy, security, accessibility, release evidence and rollback.

## 3. Engine contracts
CREATE accepts user brief, workflow, project context and approved assets; returns versioned artifacts, provenance, preview and validation.  
BUILD accepts requirements, supported template, dependency allowlist and environment; returns source/build artifacts, dependency manifest, test report and rollback metadata.  
DESIGN accepts brief, audience, brand tokens, accessibility requirements and rights-cleared references; returns design tokens, components, responsive states and QA results.

All engines share project IDs, ownership/permissions, version history, audit events, export and deletion workflows.

## 4. askLINGO and MR. LINGO separation
askLINGO interprets requests, explains options, orchestrates approved tools and obtains confirmation when required. MR. LINGO is a presentation companion. Gestures, voice lines and animations never constitute authorization and cannot bypass server policy.

## 5. Identity, authorization and privacy
- Server-derived identity only; never trust client-supplied role or tier.
- Default deny; least privilege; scoped, expiring grants.
- Separate user, guardian, educator, creator, developer, moderator, operator and service identities.
- Explicit consent for microphone, camera, location, contacts, external sharing and sensitive processing.
- Child-directed experience follows verified account/guardian settings; do not infer age from face, voice or behavior.
- Data minimization, retention schedules, export/deletion workflows and access logs.
- No personal data or secrets in prompts, source, logs or test fixtures.

## 6. Integration contracts
Each adapter declares owner, provider, environment, scopes, data classes, rate limits, timeout/retry policy, idempotency, health source, failure mode, version, test fixture and rollback. Handshakes are labeled LIVE or TEST; TEST cannot be accepted as evidence of LIVE.

## 7. Data domains
Identity/profile; consent/permissions; projects/source; media/assets; learning progress; challenge attempts; verified achievements; community content; moderation/appeals; reward events; audit/telemetry. Define authoritative owner and retention before persistence.

## 8. Rewards and ranking
Separate XP/recognition from money, stored value, prizes or redeemable benefits. Use server-authoritative event records, anti-cheat checks, transparent rubrics, appeals and auditability. Never reward harmful engagement or require purchases for fair competition.

## 9. Non-functional requirements
Set measurable targets after discovery: availability, latency percentiles, recovery objectives, concurrency, build duration, accessibility conformance, moderation response and cost per workload. Do not invent service-level guarantees before measurement.

## 10. Deployment topology
Use isolated local/test/staging/preview/production environments. Preview is non-production. Production follows the existing canonical release path only after independent gates pass. No new cloud spend or production infrastructure mutation is authorized by this document.
