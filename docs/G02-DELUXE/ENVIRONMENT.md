# G02 DELUXE — Environment and Configuration Contract

**Version:** 1.0.0  
**Status:** Variable inventory proposal; no environment values or secrets supplied

## 1. Configuration rules

- Use separate local, Forge TEST, staging and production configurations.
- Keep all secret values in the approved secret manager or execution environment; never commit .env files.
- Browser-exposed variables must use the framework's public prefix and contain public configuration only.
- Never expose Firebase Admin credentials, Supabase service-role keys, database passwords, LINGO ID service credentials, SAAAE credentials, LINGOforge service credentials, signing keys, webhook secrets or payment secrets to the browser.
- A missing, malformed or mismatched environment identity must fail closed.
- Environment values are not proof of actual resource identity; verify provider-side resource IDs and source-to-deployment correlation.
- Do not create production values while G02/G05 are blocked.

## 2. Web public configuration

Potential public build-time variables, only after the actual Firebase app registration is verified:
- NEXT_PUBLIC_FIREBASE_API_KEY
- NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
- NEXT_PUBLIC_FIREBASE_PROJECT_ID
- NEXT_PUBLIC_FIREBASE_APP_ID
- NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID (only if messaging is approved)

Firebase web configuration is not a server credential, but it must still be restricted to the correct project and authorized domains. Do not use it as authorization proof.

## 3. Server-only configuration

Names below are proposed logical configuration keys. Exact issuer, audience, URLs, provider identifiers and secret-manager binding names must be taken from approved existing contracts; do not invent them.

### Identity and policy
- FIREBASE_PROJECT_ID
- FIREBASE_TOKEN_ISSUER
- FIREBASE_TOKEN_AUDIENCE
- LINGO_ID_ISSUER
- LINGO_ID_AUDIENCE
- LINGO_ID_JWKS_URI
- SAAAE_POLICY_ADAPTER_REF

### Database
- SUPABASE_URL
- SUPABASE_ANON_KEY (server/client use only where the approved RLS pattern requires it)
- SUPABASE_POOLER_HOST
- SUPABASE_POOLER_PORT
- SUPABASE_DB_NAME
- SUPABASE_DB_USER
- SUPABASE_DB_PASSWORD (secret)
- SUPABASE_SERVICE_ROLE_KEY (secret; disabled by default and never sent to browser)

Use the ADR-003-approved Firebase third-party-auth/RLS path for user-scoped access. A privileged connection requires a separate least-privilege design and approval. Do not assume direct database URL and Supavisor transaction pooler are interchangeable for migrations or session-dependent features.

### LINGOforge
- LINGOFORGE_CONTROL_PLANE_REF
- LINGOFORGE_SERVICE_IDENTITY_REF
- LINGOFORGE_SIGNING_KEY_REF
- LINGOFORGE_ARTIFACT_ADAPTER_REF

These are references to approved secret/configuration bindings, not raw credentials. The actual Forge API/CLI contract must be discovered and approved before implementation. Do not invent endpoint paths or token formats.

### Observability and cost
- LINGOTRACE_ADAPTER_REF
- G02_COST_POLICY_VERSION
- G02_USAGE_METER_VERSION
- G02_MODEL_REGISTRY_VERSION

### Feature controls
- G02_ENVIRONMENT
- G02_DEVELOPER_LAUNCHPAD_ENABLED
- G02_WORKSPACE_REQUESTS_ENABLED
- G02_AI_COWORKER_ENABLED
- G02_MARKETPLACE_ENABLED

All feature flags default false in production until separately approved. Flags do not replace authentication, authorization, G02 gates or release authorization.

## 4. Secret rotation and access

- Secrets are scoped to one environment and one service identity.
- Use short-lived credentials where supported.
- No shared developer credentials.
- No credentials in agent prompts, tool output, logs, build artifacts or source maps.
- Rotation requires an owner, dependency map, overlap/rollback plan, verification and audit.
- Revocation and emergency lock must be independently verifiable.
- Secret values are never included in this document, issues, PR descriptions or screenshots.

## 5. Environment parity

For each environment, maintain a signed-off non-secret manifest containing:
- environment name and immutable provider resource IDs;
- app build/source SHA;
- API version and schema version;
- Firebase project ID;
- Supabase project ref and region;
- LINGO ID/SAAAE policy versions;
- LINGOforge worker class and image digest;
- artifact store identity;
- feature flag state;
- cost policy and limits;
- secret references (names/versions only);
- observability adapter/version;
- owner, reviewer and last verification time.

Production and staging must not share database, credentials, payment account, artifact namespace or signing key.

## 6. Validation

- Reject production build if staging identifiers or placeholder domains are present.
- Reject public bundles containing known secret-name patterns or secret canaries.
- Verify server-only variables are not referenced by client components.
- Verify required variables exist and are bound to the expected environment.
- Verify token issuer/audience against real signed test tokens.
- Verify no environment variable can clear G02 or authorize production.
