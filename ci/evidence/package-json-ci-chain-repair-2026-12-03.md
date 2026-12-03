# Package JSON and Node regression-chain repair

Date: 2026-12-03
Base: 9d738422c76b0a29d406cc5bbd5200c143ec627a
Repair commit: a1cc6b78c99fb5ac088a5de342b6945435b36a05

## Confirmed failure

Three Cloudflare Pages preview builds of Core main failed at the build stage with the same npm error:
- 4c94a5e1-ba2f-42e6-828a-1b7155701566 on 5e407375a286ecb8ac25988eb4fc812d56b920c4
- ceea5891-73dd-4a17-8602-3ee3c05df5c0 on aae4a851e3bc6da6376337467ede64ccf522ad61
- 7094de94-b4e9-441e-871c-735f6b4e1026 on 9d738422c76b0a29d406cc5bbd5200c143ec627a

Provider build logs reported EJSONPARSE at package.json line 10, column 5. Source inspection found a missing comma after the test:tml-public-surface property and duplicate test / test:tml-preview keys.

## Repair

The replacement package.json has unique script keys and one aggregate npm test command covering:
- lingoassister repair-engine tests
- all scripts/tests/*.test.mjs suites, including That’s My Lingo public-surface and LINGOworld directory regressions
- SAAAE unit tests
- Loyalty tests
- Doughboys campaign-state tests
- VSM phase-one tests
- public sitemap, flagship-root portal, and launch-verification checks

Focused named test scripts remain available for diagnosis.

## Validation boundary

- The complete replacement package content parsed successfully with JSON.parse in the connected tool runtime.
- Referenced standalone test files were confirmed present in the repository.
- This document is an evidence record, not a test result.
- Node tests, Cloudflare Pages preview execution, GitHub Actions execution, and independent review remain pending.
- The Pages project is preview-only: production_deployments_enabled=false; preview and production fail_open=false.
- No Worker, DNS, route, production, payment, or database setting was changed by this source repair.

## Follow-up preview execution findings

The first preview run after the JSON repair (deployment 10fe335d-659a-488c-b2ed-baefd7fd32f7) successfully parsed package.json and executed the aggregate Node test command. It exposed two test defects:
1. worker-rate-limit.test.mjs imported worker.js through a data: URL, which broke its relative import of the shared public-path security module; its bucket-saturation loop also reused one edge IP despite the Worker limiting by edge IP.
2. world-directory-canon.test.mjs rejected any archive mention of House of Avalon even though the page correctly states that it remains a separate historical archive and is not current brand guidance.

Follow-up repairs on this branch:
- use a file URL for the Worker module import and distinct edge-IP keys for the bounded-bucket fixture;
- assert that the archive reference is explicitly historical and not a current-brand heading.

These fixes are source changes only. A new preview build is required to establish the updated suite result.

## Follow-up execution and log-capture adjustment

Preview deployment 57e23f61-3e11-45bd-9986-b396c83f2fe3 executed the aggregate test command and reached at least 161 passing TAP subtests in the returned log excerpt, but the build stage still ended in failure. The provider log endpoint returned exactly 1,000 lines and did not include the final TAP summary or a visible failure marker, so the complete result cannot be determined from that response.

The preview-only Pages build command was adjusted to capture the complete test output to a temporary log and emit its final 120 lines, preserving the test process exit code. Production deployments remain explicitly disabled; preview and production fail_open remain false.

A new push is required to capture the next complete diagnostic tail. No production deployment or route change is involved.
