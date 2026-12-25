# LINGO Command Center — current-main staging preview

This is the current-main, preview-only rebuild of the LINGO operating evidence dashboard.

## Scope
- Static browser UI plus the Pages Function at `functions/api/snapshot.js`.
- Read-only public GitHub metadata and public HTTPS GET probes.
- Explicit source errors; unavailable sources are not rendered as passing.
- Local JSON evidence export for review.

## Build
Cloudflare Pages root: `studio-sites/execution-center`.
No build command is required for this static HTML project.
Output directory: `.` (the project root).
The Pages Functions runtime discovers `functions/api/snapshot.js` at the project root.

## Security boundary
- No API tokens, GitHub secrets, Cloudflare account credentials, Firebase credentials or private data.
- No provider mutations, workflow dispatches, runner controls, DNS changes, production deployments, payments, wallet operations or release approvals.
- This dashboard is not an authorization service and cannot accept or certify a release gate.
- Privileged evidence must be integrated only through a separately reviewed SAAAE Access-protected server-side service with default-deny authorization, audit correlation, idempotency and negative security tests.

## Acceptance status
Preview candidate only. Requires successful Pages deployment, browser QA, endpoint behavior tests, independent security review, and separate acceptance. Production deployment remains disabled.

## Staging preview selection

Cloudflare Pages preview inclusion is explicitly limited to this branch for the current-main candidate. The production branch remains `main` and production deployments remain disabled. A preview URL is not acceptance evidence until the build stages complete and the deployed HTML and `/api/snapshot` endpoint are independently checked.

The preview project branch allowlist contains only this staging branch; its path filter watches this branch's commits so the dashboard and Pages Function can be built together. Production deployment is independently disabled.

Cloudflare Pages watch paths are scoped to this Pages root: root-level files and the Functions directory. Preview branch allowlist remains restricted to this candidate branch.
