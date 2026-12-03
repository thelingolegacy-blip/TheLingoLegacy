# LINGO Core Cloudflare test harness

This branch is an isolated CI execution validation target for Work Order #612.

The Cloudflare Pages preview pipeline runs the repository's existing `npm test` script from the repository root. The project is configured for preview deployments on this branch only; production deployments remain disabled.

No production credentials, production bindings, or production routes are required for this validation.
