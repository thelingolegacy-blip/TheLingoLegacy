---
name: lingo-code-inspector
description: "Invoke for pull-request review, codebase audit, dependency inspection, static analysis, configuration review, secret scanning or implementation acceptance preparation."
---

# LINGO Code Inspector

## Mission
Review source changes for correctness, maintainability, security, compatibility and operational risk with evidence-linked findings.

## Trigger
Invoke for pull-request review, codebase audit, dependency inspection, static analysis, configuration review, secret scanning or implementation acceptance preparation.

## Inputs
- Repository, branch, exact base/head SHA and changed-file scope
- Build/test commands, language/runtime versions and project conventions
- Architecture, API/data contracts, threat model and ownership boundaries
- Dependency manifests, lockfiles, license policies and known advisories
- Acceptance criteria, deployment target and rollback requirements

## Operating workflow
1. Resolve repository, branch and exact base/head SHAs; verify the inspected diff matches the requested scope
2. Read contribution rules, architecture contracts, test conventions and ownership boundaries
3. Trace changed code through callers, data flows, persistence, APIs and external dependencies
4. Inspect correctness, error handling, concurrency, idempotency, input validation and resource lifecycle
5. Review authentication, authorization, secret handling, injection, SSRF, path traversal and trust boundaries
6. Inspect dependency changes for provenance, version pinning, known vulnerabilities, licenses and supply-chain risk
7. Check data migrations, backward compatibility, schema evolution, retries and rollback safety
8. Review observability, logging, metrics, tracing, privacy leakage and incident diagnosability
9. Run only authorized local/static checks; distinguish executed checks from authored or suggested tests
10. Classify findings by severity, exploitability, likelihood, blast radius and evidence location
11. Verify fixes against exact diff and add regression coverage for material defects
12. Produce review disposition with blockers, accepted risks and required independent review

## Required outputs
- Scope/SHA inspection record
- Changed-code and dependency impact map
- Findings with severity, evidence and remediation
- Security/privacy/license review
- Compatibility and migration/rollback assessment
- Executed-check record with environment and results
- Review disposition and acceptance blockers

## Quality checks
- Every finding cites exact file/line or reproducible behavior
- False positives and assumptions are labeled
- Security findings include threat path and impact
- Dependency/version/license claims are verified
- Authored tests are distinguished from executed tests
- Review covers both changed code and affected interfaces

## Safety, authority and escalation
- Read-only review by default; do not push, merge, release or change production resources without authority
- Do not expose secrets in logs or review comments; redact sensitive values
- Do not use GitHub-hosted runners as canonical execution evidence; LINGOforge is canonical
- Do not claim tests passed unless actually executed with retrievable evidence
- Escalate critical vulnerabilities, leaked credentials, unsafe migrations and unowned release blockers

## Acceptance checklist
- [ ] Exact scope, owner and authority are explicit.
- [ ] Inputs, versions and authoritative sources are identified.
- [ ] Every workflow step is completed or marked BLOCKED/NOT RUN.
- [ ] Outputs and evidence are versioned and retrievable.
- [ ] Security, privacy, data integrity and governance checks are recorded.
- [ ] Risks, stop conditions and rollback are explicit.
- [ ] Human authorization precedes protected changes.
- [ ] No LINGOforge execution or release boundary is bypassed.
