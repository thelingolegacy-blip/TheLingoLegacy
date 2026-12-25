# LINGO Forge — Unified Engineering & Production Workshop

**Status:** Blueprint and governance baseline submitted for review.  
**Canonical source:** `thelingolegacy-blip/TheLingoLegacy`.  
**Operating principle:** One Legacy. Many Worlds.  
**Release posture:** Protected Hold; fail closed.

LINGO Forge is the portfolio-wide engineering system for planning, building, integrating, testing, packaging, documenting, and evidencing LINGO web applications, mobile applications, games, AI agents, APIs, and infrastructure. It is not merely a dashboard, an agent persona, or a CI workflow. It is a coordinated operating model backed by source repositories, reproducible toolchains, isolated environments, accountable departments, auditable evidence, and independent release gates.

## What this delivery establishes

This documentation defines the Forge operating model, department charters, reference architecture, workflow contracts, environment boundaries, evidence model, operational runbooks, and implementation backlog. It does **not** claim that every runtime, worker, connector, agent, environment, or deployment has been provisioned or passed acceptance. Those are execution work items and must be evidenced separately.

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

Every department has a charter, accountable role, required collaborators, inputs, outputs, standard workflows, measures, and non-negotiable controls in [DEPARTMENTS.md](./DEPARTMENTS.md). The Client Spine v2.1 crosswalk preserves all 15 departments and identifies the eight evidence-producing execution units without creating duplicate departments.

## Platform topology

- **Source of truth:** GitHub repositories and reviewed commits.
- **Execution authority:** LINGOforge isolated workers, pinned toolchains, inspectable execution records and governed artifacts.
- **Source-control automation:** GitHub events/PR metadata may trigger or describe work, but GitHub-hosted runners are not trusted G02/G03 execution evidence.
- **Application runtime:** approved Cloudflare Workers/OpenNext architecture.
- **Mobile:** Flutter with Firebase services where explicitly configured and verified.
- **Data:** server-authoritative APIs and databases; LINGO-owned ledger for financial records.
- **AI:** bounded services and agents with scoped tools, audit trails, evaluation, and human approval for consequential actions.
- **Documentation:** versioned Markdown, architecture decision records, runbooks, API contracts, and release evidence.
- **Excluded execution path:** AppDeploy.

See [ARCHITECTURE.md](./ARCHITECTURE.md).

## Standard lifecycle

`INTAKE → DISCOVERY → SPECIFICATION → DESIGN → IMPLEMENTATION → INTEGRATION → VALIDATION → INDEPENDENT ACCEPTANCE → AUTHORIZATION → RELEASE → OPERATIONS`

Client Spine evidence lifecycle:

`PRESERVED → CANDIDATE → BUILT → EVIDENCE_GENERATED → INDEPENDENTLY_VERIFIED → ACCEPTED → RELEASE_AUTHORIZED → DEPLOYED → POSTCHECKED → CLOSED`

A phase may be marked complete only when its defined exit criteria are met. A plan, draft, mockup, queued workflow, successful compile, local checksum, or green badge alone is not proof of end-to-end completion.

## Evidence states

- **PLANNED:** work is defined but not started.
- **IN_PROGRESS:** implementation is underway.
- **IMPLEMENTED:** code or configuration exists at a known commit.
- **EXECUTED:** the relevant action actually ran in the named execution environment.
- **VERIFIED:** output and evidence were inspected and correlated.
- **ACCEPTED:** an independent reviewer approved the defined criteria.
- **AUTHORIZED:** the proper human authority approved the next gate.
- **RELEASED:** the approved release was promoted and observed.
- **BLOCKED / UNKNOWN / FAILED:** preserved as such; never silently converted to success.

A SHA-256 checksum is an integrity digest, not a cryptographic signature or proof of trusted execution. LINGOforge execution provenance and protected signing identity are separate requirements.

## Current known constraints

- The canonical manifest remains in `PROTECTED_BUILD_AND_RECOVERY` mode with active hold G02, production deployments BLOCKED, G02 HOLD, and G03/G04/G05 LOCKED.
- G02 trusted worker admission and independent evidence acceptance remain unresolved.
- G03/G04/G05 remain blocked until their own evidence, reviews and authorization prerequisites are met.
- Production deployment, DNS, Worker routes, production secrets, live payments, production Firebase resources, data migrations, and paid infrastructure provisioning are outside this documentation change.
- Stripe remains test-first; virtual Play Coins remain non-redeemable and non-cashout.
- Vercel is not an approved production hosting dependency in the canonical Core architecture.
- Cloudflare production identity and routing must remain unchanged absent a separately approved release record.
- AppDeploy and GitHub-hosted runners are not the trusted LINGOforge execution foundation.

## Start here

1. Read [GOVERNANCE.md](./GOVERNANCE.md).
2. Load department ownership and interfaces from [DEPARTMENTS.md](./DEPARTMENTS.md).
3. Follow the architecture boundaries in [ARCHITECTURE.md](./ARCHITECTURE.md).
4. Use the workflow contracts in [WORKFLOWS.md](./WORKFLOWS.md).
5. Execute the runbooks in [OPERATIONS.md](./OPERATIONS.md).
6. Track implementation and proof in [IMPLEMENTATION-PLAN.md](./IMPLEMENTATION-PLAN.md).
7. Review [Client Spine v2.1 controlled pipeline, release and recovery](./CLIENT-SPINE-v2.1-CONTROLLED-PIPELINE-RELEASE-RECOVERY.md).
8. Use the [Client Spine v2.1 machine-readable acceptance matrix](./CLIENT-SPINE-v2.1-ACCEPTANCE-MATRIX.json).

## Acceptance statement

This package is a version-controlled operating blueprint and implementation specification. The Forge platform is not considered fully operational until its code, LINGOforge worker execution, artifact store, environment controls, department workflows, dashboards, and end-to-end acceptance evidence are implemented and independently verified. This documentation does not clear a gate or authorize production release.
