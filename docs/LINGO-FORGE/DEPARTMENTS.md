# LINGO Forge — Department Charters & Loading Registry

## Department operating contract

Each department must maintain: (1) an accountable lead, (2) a deputy/backup, (3) a published charter, (4) a current backlog, (5) documented inputs and outputs, (6) measurable service objectives, (7) runbooks, (8) security boundaries, and (9) acceptance evidence. Names of individual employees or agents are intentionally not fabricated; roles are assigned now, while named people/agents are loaded only after account identity, availability, skills, and scope are verified.

| ID | Department | Accountable role | Core mandate | Primary outputs |
|---|---|---|---|---|
| LF-01 | Executive Governance & Portfolio Office | Forge Director / CEO delegate | Portfolio priorities, funding gates, cross-department decisions | Portfolio roadmap, decisions, risk register, authorization records |
| LF-02 | Product Strategy & Experience Design | Chief Product & Design Lead | Discovery, requirements, UX, accessibility, product acceptance criteria | PRDs, user journeys, prototypes, design system, product scorecards |
| LF-03 | Core Platform & Developer Experience | Platform Engineering Lead | Shared foundations, repo standards, SDKs, templates, local toolchain | Core services, starter kits, engineering standards, developer portal |
| LF-04 | Web Applications & Experience | Web Engineering Lead | Web UI, responsive experiences, routing, SSR, performance | Web apps, component library, previews, web QA evidence |
| LF-05 | Mobile Applications | Mobile Engineering Lead | Flutter iOS/Android, device capabilities, store packaging | Mobile apps, signed test builds, device matrix, store metadata |
| LF-06 | Games & Interactive Experiences | Games Engineering Lead | Game systems, game UX, simulation, content and release packages | Game builds, mechanics specs, telemetry, gameplay QA |
| LF-07 | AI, Agents & Automation | AI Systems Lead | AI features, agent orchestration, evaluation, safe automations | Agent specs, tool policies, eval suites, automation runbooks |
| LF-08 | Backend, APIs & Data | Backend & Data Lead | APIs, auth integration, persistence, events, migrations, ledger | OpenAPI contracts, schemas, services, migration evidence |
| LF-09 | Infrastructure, Cloud & CI/CD | Platform Reliability Lead | Cloud resources, runners, build pipelines, artifact provenance | IaC, runner inventory, CI workflows, deployment manifests |
| LF-10 | Security, Identity, Privacy & Trust | Security Lead | Threat models, SAAAE, LINGO ID, privacy, vulnerability response | Threat models, access reviews, security findings, control evidence |
| LF-11 | Quality Engineering & Independent Acceptance | QA Director / Independent Acceptance Lead | Test strategy, automation, verification, independent acceptance | Test plans, test results, defect reports, signed acceptance records |
| LF-12 | Release, Reliability & Operations | Release & SRE Lead | Release readiness, observability, incident response, rollback | Release packets, SLOs, incident records, rollback tests |
| LF-13 | Documentation, Enablement & Developer Relations | Documentation Lead | Canonical docs, onboarding, API references, training | Docs site, runbooks, tutorials, changelogs, onboarding paths |
| LF-14 | Creative Production & Media Pipeline | Creative Operations Lead | Studio assets, campaigns, audio/video/image production and delivery | Briefs, scripts, source assets, rendered exports, checksums |
| LF-15 | Finance, Procurement & Vendor Controls | Finance & Vendor Controls Lead | Cost estimates, vendor due diligence, contract and spend approvals | Cost models, purchase requests, vendor register, approval evidence |

## Department charters

### LF-01 — Executive Governance & Portfolio Office
**Purpose:** Maintain one authoritative portfolio direction and resolve cross-product dependencies.  
**Owns:** portfolio strategy, priority, budget envelope, decision log, risk acceptance, escalation, authorization matrix.  
**Inputs:** product proposals, engineering estimates, customer signals, risk reports, cost models, release evidence.  
**Outputs:** approved priorities, decision records, funding decisions, named accountable owners, gate authorizations.  
**Workflow:** intake → strategic fit → impact/risk review → priority decision → owner assignment → quarterly portfolio review.  
**Measures:** priority clarity, decision latency, unowned critical risks, roadmap predictability.  
**Controls:** cannot self-certify technical acceptance; production authorization must be explicit, scoped, current, and separate from implementation.

### LF-02 — Product Strategy & Experience Design
**Purpose:** Convert portfolio intent into testable, accessible product outcomes.  
**Owns:** discovery, personas/use cases, PRDs, journeys, UX research, interaction patterns, design tokens, accessibility requirements.  
**Outputs:** approved product brief, acceptance criteria, interaction specs, design assets, product metrics.  
**Workflow:** discovery → problem framing → requirements → prototype → usability/accessibility review → handoff → post-release learning.  
**Measures:** requirement coverage, usability defects, accessibility conformance, outcome adoption.  
**Controls:** no invented customer evidence; accessibility is part of definition of done, not a post-launch add-on.

### LF-03 — Core Platform & Developer Experience
**Purpose:** Provide stable, reusable engineering foundations across the portfolio.  
**Owns:** repo conventions, shared packages, developer toolchain, build templates, API conventions, local dev, dependency policy.  
**Outputs:** versioned platform components, starter templates, standards, reproducible setup instructions.  
**Workflow:** platform RFC → compatibility review → implementation → conformance tests → versioned release → adoption tracking.  
**Measures:** setup time, build reproducibility, shared-component adoption, platform regressions.  
**Controls:** backward compatibility, dependency minimization, software bill of materials, no undocumented hidden runtime dependencies.

### LF-04 — Web Applications & Experience
**Purpose:** Deliver performant, secure, responsive web experiences.  
**Owns:** Next.js/React/TypeScript application surfaces, navigation, web components, SSR, client performance, web accessibility.  
**Outputs:** web app releases, preview URLs, UI tests, performance budgets, route maps.  
**Workflow:** design handoff → implementation → unit/component tests → browser/E2E → accessibility/performance → preview acceptance.  
**Measures:** Core Web Vitals, route error rate, accessibility defects, E2E pass rate.  
**Controls:** production routes and DNS are protected; secrets never enter browser bundles; previews remain isolated.

### LF-05 — Mobile Applications
**Purpose:** Deliver coherent iOS and Android experiences with verified device behavior.  
**Owns:** Flutter apps, navigation, native integrations, permissions, notifications, offline behavior, store packages.  
**Outputs:** reproducible app bundles, device test reports, accessibility checks, store listing assets, release notes.  
**Workflow:** platform requirements → Flutter implementation → emulator/device matrix → security/privacy checks → signed internal build → store review packet.  
**Measures:** crash-free sessions, startup time, device coverage, accessibility issues, release reproducibility.  
**Controls:** signing credentials protected; no production Firebase or store release without separate approval; collect minimum necessary data.

### LF-06 — Games & Interactive Experiences
**Purpose:** Build safe, engaging games and interactive products across supported platforms.  
**Owns:** gameplay systems, game loops, physics/rules, save state, progression, content, monetization design, game QA.  
**Outputs:** game design docs, playable builds, balancing reports, input/accessibility matrix, asset manifests.  
**Workflow:** concept → mechanics specification → prototype → playtest → balance → platform validation → release candidate.  
**Measures:** crash-free play, completion/retention signals, input latency, fairness defects, test coverage.  
**Controls:** virtual credits are non-redeemable unless a separately reviewed product authorization changes that policy; no wagering/cash-out/prize claims in current demo scope.

### LF-07 — AI, Agents & Automation
**Purpose:** Add reliable, bounded AI capabilities that improve product and operations.  
**Owns:** model selection, prompt/version management, tool scopes, orchestration, retrieval, evaluation, safety tests, human review.  
**Outputs:** agent manifests, prompt registries, evaluation reports, tool permission matrices, automation runbooks.  
**Workflow:** use-case review → data classification → threat model → prototype → eval/red-team → limited rollout → monitor.  
**Measures:** task success, groundedness, unsafe-action rate, latency/cost, human override rate.  
**Controls:** least privilege; no agent self-approval; external side effects require policy-based authorization; secrets and sensitive personal data are excluded from prompts/logs.

### LF-08 — Backend, APIs & Data
**Purpose:** Provide secure, observable, server-authoritative services and data contracts.  
**Owns:** API gateway, service logic, identity enforcement, schemas, event processing, migrations, backups, ledger.  
**Outputs:** OpenAPI specifications, versioned APIs, database migrations, reconciliation reports, service tests.  
**Workflow:** contract-first design → schema review → implementation → integration/contract tests → migration rehearsal → acceptance.  
**Measures:** API availability/latency, data integrity, migration success, reconciliation variance, recovery objectives.  
**Controls:** client state is never authoritative for balances, entitlements or payment status; migrations require backups, dry runs, rollback plan and approval.

### LF-09 — Infrastructure, Cloud & CI/CD
**Purpose:** Make builds and deployments reproducible, isolated, secure and observable.  
**Owns:** GitHub Actions, runner fleet, Cloudflare Workers/Pages, IaC, environment config, artifact storage, build caches.  
**Outputs:** runner inventory, workflow definitions, deployment plans, immutable artifacts, infrastructure evidence.  
**Workflow:** infrastructure request → architecture/cost/security review → plan → approval → apply in isolated environment → verify → document.  
**Measures:** pipeline success, queue time, runner availability, artifact traceability, deployment rollback time.  
**Controls:** G02 labels and protected hold remain unchanged; no bypass, DNS/route mutation, production secret changes or paid provisioning without separate authorization.

### LF-10 — Security, Identity, Privacy & Trust
**Purpose:** Protect users, services, data and platform authority boundaries.  
**Owns:** threat modeling, SAAAE policy, LINGO ID, RBAC/ABAC, MFA, privacy, vulnerability management, incident security response.  
**Outputs:** threat models, access matrices, security test evidence, data maps, incident findings, remediation plans.  
**Workflow:** design review → threat model → control implementation → automated/manual tests → access review → continuous monitoring.  
**Measures:** critical vulnerability age, MFA coverage, least-privilege exceptions, privacy incidents, remediation SLA.  
**Controls:** default deny; no weakening controls to unblock a build; no secrets exposure; independent security review for high-risk changes.

### LF-11 — Quality Engineering & Independent Acceptance
**Purpose:** Establish whether a deliverable meets its stated requirements using evidence independent of its author.  
**Owns:** test strategy, test automation, integration/E2E, accessibility, device/browser matrix, acceptance criteria, defect severity.  
**Outputs:** test plans, reproducible results, logs, artifact checksums, defect reports, signed acceptance.  
**Workflow:** criteria review → test design → execution → evidence correlation → defect triage → independent acceptance decision.  
**Measures:** escaped defects, evidence completeness, test flakiness, acceptance cycle time.  
**Controls:** implementers cannot approve their own work; missing evidence is not a pass; acceptance is separate from release authorization.

### LF-12 — Release, Reliability & Operations
**Purpose:** Operate approved releases safely and recover predictably.  
**Owns:** release calendar, change records, SLOs/SLIs, observability, on-call, incident command, rollback/LKG.  
**Outputs:** release packets, monitoring dashboards, incident postmortems, rollback records, reliability reviews.  
**Workflow:** readiness review → change authorization → controlled promotion → smoke tests → observation window → closeout.  
**Measures:** availability, MTTR, change failure rate, rollback success, alert quality.  
**Controls:** no promotion without QA acceptance and explicit human authorization; preserve last-known-good and incident evidence.

### LF-13 — Documentation, Enablement & Developer Relations
**Purpose:** Make platform knowledge accurate, discoverable, versioned and usable.  
**Owns:** architecture docs, API references, onboarding, runbooks, tutorials, changelogs, release notes.  
**Outputs:** versioned docs, navigation, onboarding paths, documentation tests, training material.  
**Workflow:** doc requirement → source verification → author/review → link/code validation → publish with version → maintenance.  
**Measures:** doc freshness, broken links, onboarding completion, support deflection.  
**Controls:** label planned vs implemented vs verified; no unsupported production or capability claims.

### LF-14 — Creative Production & Media Pipeline
**Purpose:** Deliver production-ready brand, campaign and studio media with source provenance.  
**Owns:** creative briefs, scripts, storyboards, design assets, audio/video/image pipelines, export QA and licensing records.  
**Outputs:** source project, generated assets, rendered deliverables, metadata, checksums, usage rights.  
**Workflow:** brief → concept → approval → production → render → technical QC → rights check → delivery.  
**Measures:** on-time delivery, rework rate, QC pass rate, asset reuse, rights completeness.  
**Controls:** prompt/storyboard is not a finished asset; verify output bytes, dimensions/duration, format, checksum and source identity.

### LF-15 — Finance, Procurement & Vendor Controls
**Purpose:** Ensure spend and vendor commitments are visible, justified and authorized.  
**Owns:** cost estimates, budgets, vendor inventory, procurement, subscriptions, renewal and contract records.  
**Outputs:** cost models, purchase requests, vendor risk reviews, approval records, monthly spend reports.  
**Workflow:** request → options/cost analysis → security/legal review → approval → purchase/provision → reconciliation.  
**Measures:** budget variance, unused spend, renewal visibility, vendor risk closure.  
**Controls:** no paid resource creation, subscription changes, or billing activation without explicit, scoped approval.

## Cross-department interfaces

- Product (LF-02) owns the problem and acceptance criteria; Engineering owns implementation.
- Security (LF-10) reviews risk; QA (LF-11) independently verifies; Release (LF-12) prepares promotion; the authorized human approves release.
- Infrastructure (LF-09) supplies repeatable execution; it does not certify the product outcome.
- Documentation (LF-13) records only source-verified behavior and evidence.
- Finance (LF-15) approves spend before procurement or provisioning.
- Executive Governance (LF-01) resolves priority and policy conflicts but cannot replace technical acceptance.

## Loading status

The charters and role slots are defined in this registry. Department boards, named leads, agents, integrations, triggers and permissions are **not represented as loaded** until account-side provisioning and access verification are complete. Use the implementation plan to load them in controlled waves.
