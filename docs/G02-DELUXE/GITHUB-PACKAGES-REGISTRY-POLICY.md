# G02 DELUXE — GitHub Packages and Container Registry Policy

**Status:** Proposed architecture policy; review required  
**Applies to:** G02 DELUXE, LINGOforge build workers, approved software supply chain  
**Governance:** G02 HOLD; G03/G04/G05 LOCKED; production BLOCKED

## 1. Decision and platform boundary

GitHub Packages may be used as a controlled distribution point for versioned source packages and OCI/Docker build images. It is not a build system, workspace runtime, deployment orchestrator, evidence authority, or replacement for LINGOforge.

- GitHub repositories: source control, code review and package-to-source association.
- GitHub Packages (npm / NuGet where applicable): versioned language packages.
- GitHub Container Registry (GHCR): versioned OCI workspace/base images.
- LINGOforge: canonical build, test, image admission, worker execution, artifact/evidence collection, lifecycle and release orchestration.
- Approved LINGO storage: execution evidence, logs, test outputs, SBOMs, provenance and retained artifacts according to existing data ownership policy.

GitHub-hosted Actions runners are not G02 execution infrastructure and their success cannot be counted as LINGOforge execution evidence. GitHub Actions may be used only for narrowly scoped repository/package administration if separately approved; it must not become a second execution foundation.

## 2. Registry use cases

| Registry | G02 use | Decision |
|---|---|---|
| npm at `npm.pkg.github.com` | Shared private TypeScript/JavaScript packages (SDKs, typed contracts, approved UI/tooling libraries) | Conditional; only when an actual cross-repository reuse need exists |
| GHCR at `ghcr.io` | Immutable workspace base images and approved build/test toolchain images | Preferred candidate after LINGOforge image admission policy is implemented |
| NuGet at `nuget.pkg.github.com` | .NET packages only if a concrete approved .NET component is introduced | Deferred; not part of the current React/Flutter baseline |

Do not publish one-off application code as packages merely to use the registry. Keep workspace images minimal, reproducible, multi-architecture only when needed, and pinned by digest.

## 3. Naming and source association

- Use lowercase package names and scopes as required by npm.
- Candidate npm scope: `@thelingolegacy-blip`; verify the GitHub owner/organization namespace and package policy before first publish.
- Every package manifest must identify its canonical source repository and immutable version.
- GHCR images must include OCI labels:
  - `org.opencontainers.image.source`
  - `org.opencontainers.image.description`
  - `org.opencontainers.image.licenses` only when a valid license decision exists.
- A package or image must not be made public by default. First publication is private unless an explicit publication decision says otherwise.
- Package access should be granted only to the repositories and service identities that need it. Review inherited permissions and granular package access.

## 4. Authentication and secret handling

### 4.1 GitHub Actions

For a narrowly approved workflow operating on a package associated with that same repository, prefer the workflow-scoped `GITHUB_TOKEN` with only the required `packages: read` or `packages: write` permission and explicit package access. Do not add broad `contents`, `repo`, or package-admin rights without a documented need.

A workflow's token is not a general LINGOforge credential. Do not export it to developer workspaces or long-lived workers.

### 4.2 LINGOforge external workers

GitHub's registry documentation specifies personal access tokens (classic) for direct registry authentication outside supported Actions token flows. If LINGOforge must pull a private package/image and package permissions cannot provide an approved alternative:

- Use a dedicated machine/service identity, not a founder's personal token.
- Create a narrowly scoped classic PAT with `read:packages` only for pull operations.
- Use a separate publisher identity/token with `write:packages` only for an explicitly approved publishing job.
- Add `delete:packages` only for a separately approved package-retention administration workflow; do not grant it to build workers.
- Avoid the broad `repo` scope. If GitHub's token UI auto-selects it, remove it and verify the final scope set before creation.
- Enable organization SSO authorization if required.
- Store the token only in the approved LINGOforge secret manager, scoped to the worker/job and registry host. Never place it in source, image layers, build arguments, command history, logs, workspace environment shared with untrusted code, or committed config.
- Mask/redact credentials and rotate/revoke them on worker compromise, staff/role changes, or suspected exposure.
- Do not reuse one token across read, publish, delete, staging and production duties.

No PAT is requested or stored by this policy. Credential creation, secret-manager changes and registry access grants require the applicable human approval.

## 5. npm configuration

A project-level `.npmrc` may contain only the non-secret scope-to-registry mapping, for example:

```ini
@thelingolegacy-blip:registry=https://npm.pkg.github.com
```

Do not commit `_authToken`, a PAT, username/password credentials, or an unreviewed global registry override. Authentication is injected by the approved build environment at execution time. Keep npmjs.org as the default registry for packages outside the private scope.

For packages intended to publish to GitHub Packages, use an explicit scoped `package.json` name and `publishConfig.registry` or the reviewed project `.npmrc`. Verify repository URL and lowercase naming before first publication. Run dependency audit and lockfile integrity checks through LINGOforge.

## 6. GHCR image supply chain

Before any image can be admitted as a G02 workspace template:

1. Build only from an approved source SHA and reviewed Dockerfile/build context.
2. Use a pinned base image digest; do not use mutable `:latest` in a release or admitted template.
3. Build in an isolated LINGOforge-controlled builder, not in a developer workspace with registry write credentials.
4. Attach the correct `org.opencontainers.image.source` label to associate the image with its source repository.
5. Generate an SBOM and vulnerability scan; record tool versions and policy results.
6. Record the resulting image digest, source SHA, build/run ID, builder identity, SBOM digest and provenance.
7. Verify signature/provenance against an approved trust policy before admission.
8. Publish privately and grant pull access only to the intended LINGOforge service identity.
9. Admit the exact digest through the LINGOforge image/template allowlist after independent review.
10. Rebuild and re-review on base-image/security updates; never silently retarget a digest.

Registry presence, a successful push, a tag, or an image label is not proof of image safety or worker admission.

## 7. Package publication and release controls

- Package publishing is a separate privileged operation from normal build/test.
- Normal developer workspaces receive read-only dependency access at most.
- Only a dedicated release/publisher job may publish, after source review, tests, license review, SBOM and provenance checks.
- Versioning must be immutable and traceable; avoid overwriting published versions.
- Package deletion/restoration is administrative and requires explicit human approval, audit trail and recovery plan.
- Private package access and repository linkage must be reviewed before cross-repository consumption.
- Do not expose private package contents or metadata through public APIs, logs, autocomplete or portfolio pages.
- Apply retention policies only after legal, recovery and dependency-impact review.

## 8. NuGet-specific controls

NuGet is deferred until an approved .NET workload exists. If introduced:
- Keep nuget.org and GitHub Packages as explicit sources.
- Use NuGet Package Source Mapping so only the approved internal package ID prefix resolves from GitHub Packages; public packages resolve from nuget.org.
- Do not put PAT values in committed `nuget.config`.
- Use a narrowly scoped secret injected only during restore/publish.
- Test restore behavior for intermittent private-feed authentication failures and prevent dependency-confusion fallback.

## 9. Required evidence

Each registry-backed build or image admission records:
- repository and exact source SHA;
- package name/version or image digest;
- registry and package access policy;
- build worker identity and LINGOforge execution/job IDs;
- base image digest and Dockerfile/context hash;
- dependency lockfile hash;
- SBOM and vulnerability scan references;
- signature/provenance verification result;
- test results and logs;
- measured storage/transfer/build usage and cost attribution;
- reviewer and explicit admission/publish approval.

If any item is missing, mark the package/image NOT ADMITTED or NOT VERIFIED. Do not infer acceptance from registry availability.

## 10. Cost and vendor lock-in controls

- Use GitHub Packages only where cross-repository distribution, access control or provenance materially benefits the portfolio.
- Track package storage, image layers, transfer/egress, retention and CI/build cost separately.
- Avoid duplicate images, unbounded tags and redundant package versions.
- Keep OCI images portable and maintain a documented export/mirror/rebuild path so LINGOforge is not dependent on a single registry.
- Reconcile actual GitHub account billing and quotas before setting budgets or enabling large images.
- No paid plan upgrade or additional infrastructure purchase is authorized by this policy.

## 11. Acceptance boundary

This document is a proposed policy only. It does not:
- create a GitHub PAT or secret;
- change GitHub package permissions or visibility;
- create, publish, pull or delete a package/image;
- configure npm, NuGet or Docker on a worker;
- enable GitHub Actions or create a workflow;
- provision a LINGOforge host or worker;
- apply a database migration or change a production resource;
- clear G02/G03/G04/G05 or authorize a release.

**Current disposition:** policy proposal for review; registry integration NOT IMPLEMENTED; image admission NOT RUN; G02 HOLD remains in force.
