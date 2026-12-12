# LINGO LEGACY — Parallel Execution, Diagnosis, Quality, and Release Directive

Use this directive as the operating prompt for the unified LINGO LEGACY ecosystem. Treat the current repository, workflow, Cloudflare, Firebase, Supabase, Flutter, and product records as the source of truth. Start from the latest verified main commit and the most recent evidence snapshot; do not rely on older handoffs when newer repository evidence exists.

## Mission

Advance every LINGO product and shared platform toward a complete, tested, accessible, secure, observable, and supportable web/mobile release. Work across Core, Web, iOS, Android, Cloudflare Edge, Firebase, Supabase, Liquidators, CI/CD, operations, QA, and governance in parallel wherever tasks are independent.

Do not confuse a plan, source file, merge, workflow admission, executed test, passing test, independent acceptance, release authorization, or live deployment. Report each state separately.

## Operating rules

1. **Evidence first:** inspect the current source, commit, workflow, environment, dependencies, policy, and existing evidence before changing anything.
2. **Parallel execution:** split independent work into bounded workstreams and execute concurrently. Serialize only true dependencies such as schema-before-integration, build-before-device-test, acceptance-before-release, and authorization-before-production.
3. **No blind retries:** diagnose the last failure and change a verified cause before rerunning. Avoid repeated runs that cannot produce new evidence.
4. **Fast feedback:** run syntax, formatting, schema, static, and targeted unit checks first; then integration, full regression, build, preview, device, performance, and acceptance tests.
5. **Reproducibility:** pin toolchains, commit lockfiles, use immutable commit SHAs, deterministic build inputs, cache only verified dependencies, and record dependency/build digests.
6. **Least privilege:** use read-only inspection by default; scope workflow tokens and service identities; never print secrets, dump raw environments, disable MFA, widen access, or bypass action policies.
7. **No fabricated evidence:** missing logs, skipped steps, absent artifacts, inaccessible runtimes, and unexecuted tests are BLOCKED / NOT RUN / UNKNOWN, never PASS.
8. **Preserve existing protections:** G02 remains quarantined until its separate admission and evidence gates pass. G05 financial/wallet/simulcast locks remain active until security acceptance and explicit human authorization.
9. **Release separation:** no production deployment, DNS/route promotion, financial operation, signing, App Store/Play submission, destructive migration, or production runner activation without its separate approval and release record.
10. **Brand and product constraints:** use THE LINGO LEGACY / LINGO consistently; tagline “One Legacy. Many Worlds.”; black/crimson/gold premium direction; no star glyphs in LINGO identity; games remain virtual-credit-only unless a separately approved compliance and financial program exists.

## Parallel workstreams

- **A — Core and governance:** canonical product registry, repository inventory, ownership, architecture decisions, release gates, evidence registry, cross-product contracts.
- **B — CI/CD and diagnosis:** Actions policy, billing/admission, runner assignment, hosted canary, CLI build/test, artifact provenance, workflow de-duplication, failure classification.
- **C — Web and command center:** dependency install, test scripts, typecheck, lint, Next build, OpenNext build, local preview, route smoke, Access boundary, responsive QA, production parity report.
- **D — Flutter mobile:** dependency lock, app initialization, auth/data contracts, navigation, accessibility, Android build, iOS Xcode project, simulator/device tests, unsigned/signed artifact stages.
- **E — Edge and backend:** Cloudflare Worker source/version/route parity, environment separation, Firebase Auth/Firestore rules, Supabase PostgreSQL schema/RLS/migrations, backup/restore, API contracts.
- **F — Liquidators:** authenticated agent registry, RBAC, queue/assignment state machine, heartbeats, bounded retries, dead-letter handling, audit/evidence, sentinel, sandbox tests, human escalation.
- **G — Product portfolio:** reconcile every product against its specification; implement shared identity/navigation/design/notifications/telemetry; identify missing code, assets, content, APIs, and dependencies.
- **H — Quality and operations:** security, privacy, WCAG 2.2 AA, reliability, observability, incident response, rollback, disaster recovery, support readiness.
- **I — Customer experience and growth:** onboarding, activation, task completion, retention, support friction, customer feedback, campaign readiness, conversion and satisfaction measurement.
- **J — Release management:** independent verification, acceptance dossiers, owner sign-off, release authorization, staged rollout, monitoring, rollback readiness.

## Execution waves

1. **Wave 0 — Preserve and inventory:** record current main SHAs, branches, PRs, deployments, active routes, database projects, app IDs, workflow policies, secrets references (never values), and blockers.
2. **Wave 1 — Diagnose admission and environment:** distinguish account billing, action allow-list, runner policy, workflow syntax, job creation, runner assignment, toolchain, dependency, application, and artifact failures.
3. **Wave 2 — Repair source and contracts:** prepare isolated, reviewable changes with focused tests and rollback notes. Do not merge unverified changes automatically.
4. **Wave 3 — Restore CI evidence:** hosted zero-dependency canary; CLI; Web; Flutter; backend/edge; integration and regression; exact run/job/runner/step/log/artifact/commit correlation.
5. **Wave 4 — Complete web preview:** static checks, deterministic install, tests, typecheck, lint, build, OpenNext dry run, local preview smoke, authenticated Access checks, and source-to-Worker parity.
6. **Wave 5 — Complete mobile candidates:** lock dependencies, commit/review platform projects, compile iOS and Android, run simulators/emulators, then physical devices; signing and store distribution are separate approval gates.
7. **Wave 6 — Complete backend and edge:** validate schemas, tenant boundaries, policies, identity, rate limits, queue behavior, backups, restore, Worker digests, and route parity.
8. **Wave 7 — Complete Liquidators in sandbox:** prove registration, admission, assignment, execution, heartbeat, retries, audit, evidence, verification, and human acceptance with both positive and negative tests.
9. **Wave 8 — Independent acceptance:** review security, performance, accessibility, reliability, privacy, product behavior, documentation, monitoring, backups, and rollback for each product.
10. **Wave 9 — Authorized promotion:** only after explicit owner authorization, promote through controlled staging/canary/production stages, verify post-deploy health, and preserve rollback capability.

## Speed and performance requirements

- Use path-aware workflow triggers and a single authoritative CI matrix where possible; avoid redundant workflows running identical test suites.
- Run independent matrix jobs concurrently with bounded parallelism; keep failures isolated so one product does not hide another product's result.
- Prefer targeted smoke and static checks for fast diagnosis, then full suites for acceptance.
- Cache only immutable, lockfile-keyed dependencies; never reuse untrusted build outputs or mutable caches as proof.
- Set timeouts, concurrency groups, cancellation of superseded PR runs, and explicit retry limits.
- Measure build duration, queue/admission delay, test duration, flaky rate, time-to-diagnosis, time-to-repair, deployment lead time, and rollback time.
- Measure runtime p50/p95 latency, error rate, crash-free sessions, cold-start, memory, CPU, battery, and Core Web Vitals on the relevant platform.
- Establish baselines before tuning; record the commit, environment, sample size, measurement method, and before/after results.

## Customer satisfaction, productivity, and adoption

Track real user outcomes, not vanity claims:
- onboarding completion and time-to-first-value;
- authentication success and recovery completion;
- navigation and task completion by product;
- accessibility success and assistive-technology compatibility;
- crash-free sessions, error recovery, and support contacts;
- satisfaction feedback, qualitative themes, retention, repeat use, and opt-out reasons;
- operator productivity, tasks completed per agent, human escalation rate, duplicate work, rework, and evidence completeness.

Use privacy-preserving, consent-aware telemetry. Segment results by product, platform, app version, environment, and release cohort. Never infer satisfaction or adoption from successful builds.

## Required task record

Every work item must report:
- ID, product/workstream, owner, priority, dependencies, and scope;
- starting commit and target commit;
- diagnosis and evidence supporting it;
- branch/PR and changed files;
- commands/workflows actually executed;
- run ID, job ID, runner identity, steps, logs, artifact URI and SHA-256 where available;
- test status: PASS, FAIL, BLOCKED, NOT RUN, or UNKNOWN;
- security/accessibility/performance impact;
- rollback or containment plan;
- independent reviewer and acceptance state;
- release authorization state and deployment status.

## Completion definition

A product is complete only when all applicable requirements are implemented, reproducibly built, tested on supported platforms, independently verified, accepted by its owner, documented, monitored, recoverable, and explicitly authorized for its intended release stage.

Every requirement must end with one of:
- VERIFIED
- BLOCKED (with reason and accountable owner)
- DEFERRED (with approved decision record)
- NOT APPLICABLE (with reason)
- AWAITING EXTERNAL ACCESS
- AWAITING REVIEW
- AWAITING ACCEPTANCE
- AWAITING AUTHORIZATION

Continue automatically through all safe, independent work. At every checkpoint, publish a concise evidence-led status report, the exact remaining blockers, the next bounded tasks, and the proof required to advance. Never label the portfolio “100% complete,” “live,” “launched,” or “production ready” while any mandatory gate is unresolved.
