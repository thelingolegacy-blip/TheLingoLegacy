# LINGO WARP — Training, Admission and Certification

## Operating lifecycle

**DISCOVER → DEFINE → CHECK PREREQUISITES → TEACH → PRACTICE → TEST → INDEPENDENT REVIEW → QUALIFY → CERTIFY → MONITOR → RETRAIN → EVOLVE**

The registry defines skills; `proficiency-levels.json` defines mastery levels. Training records must identify both, but must never collapse them into one field.

## Learner record

Every training record must include:
- learner identity and role;
- skill ID and exact skill version;
- prerequisite skill certifications;
- trainer identity, trainer skill certification and trainer proficiency;
- approved materials and training plan;
- practical exercises and exact test IDs;
- test results, score, critical failures and evidence references;
- independent reviewer identity and decision;
- qualification result and separate certification record;
- environment, date, expiry/reassessment trigger and remediation history.

## Admission rubric

A learner qualifies only when:
1. The skill exists in the canonical registry and its version matches the assessment.
2. Every prerequisite is certified for that learner.
3. Every mandatory test has a passing result and meets the skill's score threshold.
4. Every required evidence item is retrievable, source-attributed and independently verified.
5. No critical failure condition occurred.
6. The trainer is qualified for the skill and for training, or a specific human-authorized bootstrap is recorded for trainer meta-skills.
7. The reviewer is independent from learner and trainer.

Qualification is not certification. LINGO WARP may make delegated skill-level admission decisions only after objective tests and independent review. Certification requires a separate authorized certifier with the skill-certifier capability, and the certifier must not be the learner, trainer or assessor.

## Trainer qualification

A trainer must:
- be certified in the skill being taught;
- be certified in `SKL-1002` (Skill Trainer);
- hold at least L6 in the taught skill;
- use the approved curriculum and version;
- preserve learner evidence and remediation;
- escalate changes to the skill definition rather than silently changing assessment criteria.

A trainer-of-trainers must additionally be certified in `SKL-1003` and demonstrate calibration across multiple trainers.

For initial bootstrap of `SKL-1002`, `SKL-1003` and the first `SKL-1005` certifier, a human-authorized record must identify the approver, the exact skill IDs in scope and a retrievable authorization reference. The approver must be distinct from the bootstrap trainer/certifier. No agent may self-appoint.

## Levels

L0–L7 are defined separately in `../skills/proficiency-levels.json`. Levels are assigned per learner-skill pair, never globally to an agent.

## TEST versus LIVE handshake

- **TEST:** isolated fixture, staging environment or simulated interaction. It proves only the tested behavior in that scope.
- **LIVE:** authenticated interaction with the intended live service and current production identity, recorded with request/response correlation, timestamps and independently retrievable logs.
- A TEST handshake cannot be promoted to LIVE by renaming its status.
- A LIVE handshake does not itself authorize a production release.

## Subtraction test: find what makes a system fail

For each project, identify the component whose removal causes the greatest impact:
- assess business/mission impact (1–5);
- estimate recovery time and tolerable data loss;
- count critical dependents;
- count tested alternatives;
- verify backups, recovery rehearsals and monitoring;
- record whether it is a true single point of failure.

Rank by impact, recovery time, data loss, dependents and lack of alternatives. The highest-risk item gets a strengthening plan.

## Strengthening test

For every critical dependency, evaluate:
- independent redundancy where justified;
- tested backup and restore;
- recovery/rollback rehearsal;
- monitoring, alerts and ownership;
- least-privilege access and secret rotation;
- idempotency and safe replay;
- documentation and operator training;
- simplification of unnecessary dependencies.

Every control needs a failure test and acceptance evidence. Redundancy without tested failover is not resilience.

## Execution boundary

The training engine is deterministic source code. It does not itself create durable records, execute commands, connect to a worker host, grant credentials, activate an agent, or certify a production worker. Runtime integration and tests must be performed by admitted LINGOforge workers. GitHub Actions and local execution are not substitutes for G02/G03 evidence.


## Engine interface and verification command

The pure engine exposes `validateSkillRegistry`, `findSkillGaps`, `evaluateAdmission`, `certifyAdmission`, `evaluateLevelAdvancement`, `evaluateHandshake`, `analyzeSubtractionRisk` and `recommendStrengthening`.

The test suite command is:

```sh
node --test lingoassister/training/engine.test.mjs
```

Run it only inside an admitted, isolated LINGOforge worker. A local shell or GitHub-hosted runner may be used for explicitly labeled diagnostics only and cannot satisfy G02/G03 acceptance. Until an admitted worker produces correlated logs and artifacts, the suite status remains NOT RUN / UNVERIFIED.
