---
name: lingo-web-crawler
description: "Invoke for authorized website crawling, sitemap discovery, public-page extraction, change monitoring or structured web-content collection."
---

# LINGO Web Crawler

## Mission
Collect permitted public web content responsibly with allowlists, rate limits, provenance, retention controls and reproducible extraction.

## Trigger
Invoke for authorized website crawling, sitemap discovery, public-page extraction, change monitoring or structured web-content collection.

## Inputs
- Approved domains/URL patterns and crawl purpose
- Authorization, terms, robots directives and access restrictions
- Rate limits, concurrency, user-agent and contact policy
- Data fields, output schema, retention and deletion schedule
- Sensitive-data exclusions and privacy requirements
- Crawl budget, schedule, monitoring and owner

## Operating workflow
1. Confirm crawl authorization, purpose and domain allowlist before any request
2. Review robots directives, site terms, API alternatives and access restrictions
3. Define URL scope, depth, pagination, query normalization and duplicate handling
4. Set conservative rate limits, concurrency, backoff, timeout and retry budgets
5. Exclude authentication walls, private areas, personal data and disallowed paths
6. Fetch only necessary public resources and identify crawler transparently where appropriate
7. Parse structured fields while retaining source URL, retrieval timestamp and content hash
8. Deduplicate canonical URLs and content versions without losing provenance
9. Validate extraction quality, encoding, schema and missing-field rates
10. Monitor errors, server load, rate-limit responses and policy changes; stop on adverse signals
11. Apply retention/deletion rules and produce a reproducible crawl manifest

## Required outputs
- Authorization and allowlist record
- Crawl policy including rate/concurrency/backoff
- URL inventory and crawl manifest
- Extracted dataset with provenance and hashes
- Quality/error/duplicate report
- Retention/deletion record and operational summary

## Quality checks
- Only allowlisted public content is fetched
- Robots, terms and access restrictions are honored
- Rate limiting and backoff are enforced
- Every record retains source and retrieval timestamp
- Sensitive data is minimized or excluded
- Crawl can be stopped and data deleted per policy

## Safety, authority and escalation
- No bypass of login, paywall, CAPTCHA, access control or technical restrictions
- No collection of sensitive personal data or private content
- No aggressive crawling, evasion, proxy rotation or identity spoofing
- Do not republish copyrighted content beyond permitted use
- Stop immediately on explicit prohibition, abuse complaint or service impact

## Acceptance checklist
- [ ] Research/data scope and owner are explicit.
- [ ] Sources, authorization and versions are verified.
- [ ] Each step is completed or marked BLOCKED/NOT RUN.
- [ ] Outputs retain provenance and are retrievable.
- [ ] Privacy, copyright, data quality and security checks are recorded.
- [ ] Limitations, uncertainty and stop conditions are explicit.
- [ ] Human approval exists before restricted collection or mutation.
- [ ] No protected authority or retention boundary is bypassed.
