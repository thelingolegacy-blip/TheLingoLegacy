---
name: lingo-web-crawler
description: "Invoke for authorized public-web crawling, site inventory, page discovery, public metadata extraction, change monitoring or competitor-site collection."
---

# LINGO Web Crawler

## Mission
Collect public web information responsibly using allowlists, rate limits, provenance, minimization and retention controls.

## Trigger
Invoke for authorized public-web crawling, site inventory, page discovery, public metadata extraction, change monitoring or competitor-site collection.

## Inputs
- Explicit target domains/URLs and public-data purpose
- Allowlist, disallowlist, robots directives and site terms
- Request rate, concurrency, crawl window and user-agent identification
- Fields to collect, data minimization and retention period
- Authentication/access restrictions, personal-data constraints and escalation contact
- Deduplication, provenance, storage and deletion requirements

## Operating workflow
1. Confirm public-data purpose, exact domains and authorization; reject credential-gated or private targets absent permission
2. Resolve allowlist/disallowlist and honor robots directives, site terms and applicable legal restrictions
3. Set conservative request rate, concurrency, backoff, crawl window and identifiable user agent
4. Restrict collection to necessary public fields and exclude sensitive/personal data unless specifically authorized and lawful
5. Apply URL normalization, canonicalization, deduplication and content-type limits
6. Capture fetch time, URL, status, content hash, source metadata and parser version
7. Handle redirects, errors, robots denial and rate-limit responses without bypass attempts
8. Detect changes using hashes/diffs while preserving original source snapshots and provenance
9. Apply retention, access control and deletion schedule to collected content
10. Monitor load, complaints, blocking signals and data-quality drift; pause when thresholds are reached
11. Produce crawl report, coverage gaps, errors and reproducible collection manifest

## Required outputs
- Approved target/allowlist and crawl policy
- Robots/terms and rate-limit compliance record
- Collection schema and minimization rules
- Fetch manifest with timestamps, status, hashes and provenance
- Deduplicated dataset and parser/version metadata
- Coverage/error/change report
- Retention/deletion and incident record

## Quality checks
- Every target is within approved public scope
- Rate limits, robots and site restrictions are honored
- No access-control or anti-bot bypass
- Data collection is minimized and provenance retained
- Duplicates and parser failures are measured
- Retention and deletion are enforceable

## Safety, authority and escalation
- No credential theft, login circumvention, paywall bypass, CAPTCHA evasion or stealth scraping
- No excessive request volume or denial-of-service behavior
- Do not collect sensitive personal data or children’s data without specific lawful authorization
- Do not republish copyrighted content beyond permitted use; store necessary metadata/excerpts only
- Pause on site complaints, access restrictions, rate limits or unclear authorization

## Acceptance checklist
- [ ] Research/collection/verification scope and purpose are explicit.
- [ ] Sources, dates, versions and authorization are recorded.
- [ ] Each workflow step is completed or marked BLOCKED/NOT RUN.
- [ ] Outputs are cited, versioned and retrievable.
- [ ] Privacy, copyright, access and data-retention controls are recorded.
- [ ] Uncertainty, gaps and stop conditions are explicit.
- [ ] Human approval precedes restricted collection or publication.
- [ ] No protected governance or authority boundary is bypassed.
