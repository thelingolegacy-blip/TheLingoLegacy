# LINGOWOOD Master Tree Plan
## Target repository and folder structure

This is the target logical structure. It is a blueprint, not a command to create every runtime package immediately. Implement incrementally in the existing canonical repository or approved product repositories; do not create duplicate repositories or overwrite existing trees.

~~~text
TheLingoLegacy/
├── apps/
│   ├── lingowood-web/                 # Central responsive web experience
│   ├── lingowood-admin/               # Privileged operator console
│   ├── lingowood-mobile/              # iOS/Android client when approved
│   └── lingowood-preview/             # Isolated demo shell
├── packages/
│   ├── design-system/
│   ├── experience-shell/
│   ├── create-engine/
│   ├── build-engine/
│   ├── design-engine/
│   ├── identity-contracts/
│   ├── assistant-contracts/
│   ├── avatar-contracts/
│   ├── learning-engine/
│   ├── challenge-engine/
│   ├── progression-engine/
│   ├── rewards-contracts/
│   ├── content-governance/
│   ├── integration-sdk/
│   └── observability/
├── services/
│   ├── experience-api/
│   ├── identity-gateway/
│   ├── assistant-orchestrator/
│   ├── project-registry/
│   ├── asset-service/
│   ├── learning-service/
│   ├── challenge-service/
│   ├── community-service/
│   ├── marketplace-service/           # Disabled until acceptance
│   ├── rewards-ledger/                # Non-cash by default
│   ├── moderation-service/
│   └── notification-service/
├── worlds/
│   ├── plaza/  ├── studios/  ├── arcade/  ├── university/
│   ├── creator-city/  ├── innovation-labs/  ├── marketplace/
│   ├── stadium/  ├── world-tour/  └── hall-of-legacy/
├── integrations/
│   ├── asklingo/  ├── lingo-id/  ├── lingo-nexus/
│   ├── lingo-studios/  ├── lingo-arcade/  ├── lingo-library/
│   ├── lingo-rise/  ├── lingo-spark/  ├── lingo-shield/
│   ├── lingolane/  └── provider-adapters/
├── governance/
│   ├── policies/  ├── privacy/  ├── safety/
│   ├── intellectual-property/  ├── accessibility/
│   ├── age-and-family/  ├── rewards-and-competition/
│   ├── security/  └── release-control/
├── docs/
│   ├── lingowood/  ├── architecture/  ├── api/
│   ├── product/  ├── design/  ├── operations/
│   ├── training/  └── decisions/
├── schemas/
│   ├── manifests/  ├── events/  ├── permissions/
│   └── achievements/  └── integrations/
├── tests/
│   ├── unit/  ├── contract/  ├── integration/
│   ├── e2e/  ├── accessibility/  ├── security/
│   └── performance/
├── scripts/
│   ├── validation/  ├── fixtures/  └── release-evidence/
└── .github/
    ├── workflows/  ├── ISSUE_TEMPLATE/  └── PULL_REQUEST_TEMPLATE/
~~~

## Folder rules
- Every runtime package needs an owner, purpose, dependencies, API contract, test plan and review route before activation.
- Use a monorepo package only where lifecycle and release governance are shared; otherwise integrate through versioned APIs.
- Keep secrets, production exports, personal data, raw user uploads and credentials out of Git.
- Store schemas and fixtures separately from real user data.
- Label demo, test, staging and production environments explicitly. TEST data can never prove LIVE behavior.
- Do not create empty placeholder services and label them operational.
- Avoid duplicate identity, wallet, reward, moderation or analytics systems.
- External adapters default disabled until account ownership, scopes, environment and security are verified.
