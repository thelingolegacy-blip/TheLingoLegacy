# LINGO City Commercial, Community, and Residential districts

Status: implemented in the non-production LingoLaneZone preview with SAMPLE data. Not deployed. Production gated.

Human employee records and payroll stay outside the city data model, outside the city UI, and outside this repository.

## Commercial

SAMPLE headquarters, departments, projects, workstations, assignments, shared folders, and a manager view. Manager view requires a manager or gated admin role plus LINGO ID. Deadlines, progress, and approvals are SAMPLE fields.

## Community

SAMPLE resident profiles, groups, events, and announcements. Profiles are opt-in and show no address.

## Residential

SAMPLE personal spaces, private folder labels, preferences, schedules, and household notices. No real addresses.

## Workstations

An authorized worker or manager can resolve a SAMPLE workstation: files, schedule, responsibilities, and handoffs.

## Permissions

Roles are least privilege. LanePass fails closed on missing identity, unknown role, missing LINGO ID, missing MFA for sensitive areas, and missing admin gate. Access attempts are written to the execution ledger. MFA stays with existing LINGO ID gating.

## Links

Welcome Center onboarding can route to Community or Commercial. Transit stops serve both. Commercial SAMPLE leases can appear as Mall storefront placeholders. Checkout stays off.

## Exclusions

No payroll, salary, employee record, bank account, or home address is stored or shown.
