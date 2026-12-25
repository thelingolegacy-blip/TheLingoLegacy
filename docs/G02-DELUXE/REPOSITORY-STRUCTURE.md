# G02 DELUXE — Repository Structure and Ownership

**Version:** 1.0.0  
**Status:** Proposed target layout; must be reconciled with the current private Web repository before adding files.

## 1. Repository responsibilities

### Core repository — TheLingoLegacy
Owns:
- product and architecture specifications;
- shared API and security contracts;
- ADRs and governance;
- LINGOforge integration contracts;
- evidence schemas and acceptance records;
- portfolio-level cost and procurement controls.

Does not own the G02 user-facing application shell if that shell belongs to TheLingoLegacy-Web.

### Web repository — TheLingoLegacy-Web
Owns:
- Next.js application routes and UI;
- G02 domain modules and API adapters;
- web tests and accessibility tests;
- non-production application configuration;
- application-specific migration references after database approval.

### Enterprise repository — Lingo-enterprise
Owns organization-wide enterprise capabilities only where the current repository inventory confirms existing ownership. G02 should integrate through documented contracts rather than copy enterprise RBAC, billing or administration modules.

## 2. Proposed Web application layout

The following is a target map, not a claim that these paths already exist. First inspect current route groups, shared component conventions, auth middleware and tests. Adapt to existing conventions instead of forcing this exact layout.

```text
TheLingoLegacy-Web/
  app/
    (authenticated)/
      developer/
        page.tsx
        academy/
          page.tsx
          [courseSlug]/
            page.tsx
        projects/
          page.tsx
          [projectId]/
            page.tsx
        workspaces/
          page.tsx
          [workspaceId]/
            page.tsx
        verification/
          [projectId]/
            page.tsx
        portfolio/
          page.tsx
        settings/
          page.tsx
    api/
      v1/
        developers/
        academy/
        projects/
        workspaces/
        agents/
        executions/
        verification/
        entitlements/
        usage/
  components/
    g02/
      navigation/
      dashboard/
      academy/
      projects/
      workspaces/
      verification/
      portfolio/
      usage/
      approvals/
  features/
    g02/
      identity/
      academy/
      projects/
      workspaces/
      agents/
      executions/
      verification/
      entitlements/
      usage/
      audit/
  lib/
    auth/
    lingo-id/
    saaae/
    api/
    database/
    forge/
    tracing/
    validation/
  contracts/
    g02/
      schemas/
      events/
      api/
  tests/
    g02/
      unit/
      integration/
      contract/
      e2e/
      security/
      accessibility/
```

Do not add a separate microservice directory per logical module. Keep domain boundaries in modules until scale or isolation evidence justifies a service split.

## 3. Core documentation layout

```text
TheLingoLegacy/
  docs/
    G02-DELUXE/
      README.md
      ARCHITECTURE.md
      DATA-MODEL.md
      OPENAPI.yaml
      WORKSPACE-SECURITY.md
      AI-GOVERNANCE.md
      COST-CONTROLS.md
      ENVIRONMENT.md
      ACCEPTANCE-PLAN.md
      REPOSITORY-STRUCTURE.md
      proposed-migrations/
        0001_g02_core.sql.proposed
```

The proposed migration suffix prevents it from being mistaken for an approved migration. Do not move it into the active migration directory until migration custody and approval are complete.

## 4. Module dependency direction

- UI components depend on feature-level view models/hooks, not direct database clients.
- Route handlers depend on validated domain services.
- Domain services depend on interfaces for identity, policy, database, Forge, billing/entitlements and tracing.
- Provider adapters implement those interfaces and are tested with deterministic fakes.
- No domain module imports provider secrets or raw credentials.
- No UI component imports privileged server modules.
- No module calls Docker, shell, Cloudflare account APIs or LINGOforge control-plane internals directly from the browser.

## 5. Code ownership and review

Require reviewers from:
- Web Engineering for route/UI changes;
- Backend/Data for schema and API changes;
- Security/Identity for auth, RLS, permissions and agent tools;
- LINGOforge/Infrastructure for worker, image and execution changes;
- Finance/Procurement for paid usage, budget and billing changes;
- Independent QA for acceptance evidence.

Sensitive policy, migration, and release files require CODEOWNERS protection where repository rules support it. Do not weaken branch protection to accommodate this project.
