# LINGO Forge — Unified Engineering & Production Workshop

**Status:** Blueprint and governance baseline submitted for review.  
**Canonical source:** `thelingolegacy-blip/TheLingoLegacy`.  
**Operating principle:** One Legacy. Many Worlds.  
**Release posture:** Protected Hold; fail closed.

LINGO Forge is the portfolio-wide engineering system for planning, building, integrating, testing, packaging, documenting, and evidencing LINGO web applications, mobile applications, games, AI agents, APIs, and infrastructure. It is not merely a dashboard, an agent persona, or a CI workflow. It is a coordinated operating model backed by source repositories, reproducible toolchains, isolated environments, accountable departments, auditable evidence, and independent release gates.

## What this delivery establishes

This documentation defines the complete Forge operating model, department charters, reference architecture, workflow contracts, environment boundaries, evidence model, operational runbooks, and implementation backlog. It does **not** claim that every runtime, runner, connector, agent, environment, or deployment has been provisioned or passed acceptance. Those are execution work items and must be evidenced separately.

## Department map

1. Executive Governance & Portfolio Office
2. Product Strategy & Experience Design
3. Core Platform & Developer Experience
4. Web Applications & Experience
5. Mobile Applications
6. Games & Interactive Experiences
7. AI, Agents & Automation
8. Backend, APIs & Data
9. Infrastructure, Cloud & CI/CD
10. Security, Identity, Privacy & Trust
11. Quality Engineering & Independent Acceptance
12. Release, Reliability & Operations
13. Documentation, Enablement & Developer Relations
14. Creative Production & Media Pipeline
15. Finance, Procurement & Vendor Controls

Every department has a charter, accountable role, required collaborators, inputs, outputs, standard workflows, measures, and non-negotiable controls in [DEPARTMENTS.md](./DEPARTMENTS.md).

## Platform topology

- **Source of truth:** GitHub repositories and reviewed commits.
- **Build orchestration:** GitHub Actions with explicitly admitted runners and reproducible toolchains.
- **Application runtime:** approved Cloudflare Workers/OpenNext architecture.
- **Mobile:** Flutter with Firebase services where explicitly configured and verified.
- **Data:** server-authoritative APIs and databases; LINGO-owned ledger for financial records.
- **AI:** bounded services and agents with scoped tools, audit trails, evaluation, and human approval for consequential actions.
- **Work management:** issues, PRs, evidence registers, and department boards where available.
- **Documentation:** versioned Markdown, architecture decision records, runbooks, API contracts, and release evidence.

See [ARCHITECTURE.md](./ARCHITECTURE.md).

## Standard lifecycle

`INTAKE → DISCOVERY → SPECIFICATION → DESIGN → IMPLEMENTATION → INTEGRATION → VALIDATION → INDEPENDENT ACCEPTANCE → AUTHORIZATION → RELEASE → OPERATIONS`

A phase may be marked complete only when its defined exit criteria are met. A plan, draft, mockup, queued workflow, successful compile, or green badge alone is not proof of end-to-end completion.

## Evidence states

- **PLANNED:** work is defined but not started.
- **IN_PROGRESS:** implementation is underway.
- **IMPLEMENTED:** code or configuration exists at a known commit.
- **EXECUTED:** the relevant command/workflow actually ran.
- **VERIFIED:** output and evidence were inspected and correlated.
- **ACCEPTED:** an independent reviewer approved the defined criteria.
- **AUTHORIZED:** the proper human authority approved the next gate.
- **RELEASED:** the approved release was promoted and observed.
- **BLOCKED / UNKNOWN / FAILED:** preserved as such; never silently converted to success.

## Current known constraints

- G02 remains FAIL / UNVERIFIED because Actions admission has previously failed before executable steps. Preserve the canonical runner labels and fail-closed behavior.
- G03–G11 remain held unless their current acceptance evidence proves otherwise.
- Production deployment, DNS, Worker routes, production secrets, live payments, production Firebase resources, data migrations, and paid infrastructure provisioning are outside this documentation change.
- Stripe remains test-first; virtual Play Coins remain non-redeemable and non-cashout.
- Vercel is not an approved production hosting dependency in the canonical Core architecture.
- Cloudflare production identity and routing must remain unchanged absent a separately approved release record.

## Start here

1. Read [GOVERNANCE.md](./GOVERNANCE.md).
2. Load department ownership and interfaces from [DEPARTMENTS.md](./DEPARTMENTS.md).
3. Follow the architecture boundaries in [ARCHITECTURE.md](./ARCHITECTURE.md).
4. Use the workflow contracts in [WORKFLOWS.md](./WORKFLOWS.md).
5. Execute the runbooks in [OPERATIONS.md](./OPERATIONS.md).
6. Track implementation and proof in [IMPLEMENTATION-PLAN.md](./IMPLEMENTATION-PLAN.md).

## Acceptance statement

This package is a version-controlled operating blueprint. The Forge platform is not considered fully operational until its code, runner execution, artifact store, environment controls, department workflows, dashboards, and end-to-end acceptance evidence are implemented and independently verified.
