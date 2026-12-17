---
name: lingo-continuous-improvement
description: "Invoke when a workflow has recurring defects, delay, rework, waste, customer friction, unstable quality, excessive cost or an opportunity to improve measurable throughput or reliability."
---

# LINGO Continuous Improvement

## Mission
Improve enterprise processes through measured baselines, root-cause learning, controlled experiments, standard work and sustained outcome verification.

## Trigger
Invoke when a workflow has recurring defects, delay, rework, waste, customer friction, unstable quality, excessive cost or an opportunity to improve measurable throughput or reliability.

## Inputs
- Process owner, customer/user outcome and problem statement
- Current process map, handoffs, queue times, cycle times and quality measures
- Baseline dataset with definitions, grain, freshness and coverage
- Defects, incidents, rework, complaints and prior improvement attempts
- Constraints, risk appetite, change authority and rollback options
- Target outcome, review period and acceptance criteria

## Operating workflow
1. Define the customer or internal outcome and a neutral problem statement without assuming the cause
2. Map the current value stream, process steps, queues, handoffs, decision points and rework loops
3. Establish operational definitions and a baseline for lead time, cycle time, throughput, first-pass yield, defect rate and cost as relevant
4. Validate data quality, sample size, measurement window and segment differences before drawing conclusions
5. Identify waste and bottlenecks using observed evidence; distinguish root cause from correlation and symptoms
6. Prioritize improvement opportunities by impact, effort, risk, reversibility and strategic alignment
7. Design a small controlled experiment with hypothesis, control/baseline, owner, duration, guardrails and rollback
8. Run only in an approved environment and within exact change authority; preserve customer and production safety
9. Compare post-change results with baseline and expected effect; disclose confounders, uncertainty and unintended consequences
10. Standardize successful changes through versioned procedure, training, monitoring and owner assignment
11. Set control limits or review triggers and revisit results to detect regression or benefit decay

## Required outputs
- Process charter and measurable problem statement
- Current-state value-stream/process map
- Metric dictionary, baseline and data-quality notes
- Root-cause and opportunity analysis
- Prioritized improvement backlog with impact/effort/risk
- Experiment charter with hypothesis, control, owner and rollback
- Before/after results with uncertainty and side-effect review
- Updated standard work, training and sustainment controls

## Quality checks
- Measures have clear definitions, denominator, grain, time window and source
- Baseline and post-change periods are comparable
- Correlation is not presented as causation
- Experiment has control, stop conditions and rollback
- Benefits and side effects are both measured
- Sustainment owner and regression trigger are assigned

## Safety, authority and escalation
- Do not optimize a metric at the expense of safety, privacy, rights, accessibility or customer outcomes
- No production experiment, schema change, provider spend or irreversible process change without exact approval
- Preserve source records and make changes traceable; no silent baseline edits
- LINGOforge remains canonical engineering execution; production stays on protected hold until gates pass
- Escalate data-quality defects, gaming incentives, adverse effects and unapproved changes

## Acceptance checklist
- [ ] Scope, owner and authority are explicit.
- [ ] Inputs and authoritative sources are identified with freshness and limitations.
- [ ] Each workflow step is completed or marked BLOCKED/NOT RUN.
- [ ] Required outputs are retrievable and versioned.
- [ ] Quality, rights, privacy, security, accessibility and brand checks are recorded as applicable.
- [ ] Risks, stop conditions and rollback are explicit.
- [ ] Human authorization is obtained for protected, financial or irreversible actions.
- [ ] No protected gate or LINGOforge authority boundary is bypassed.
