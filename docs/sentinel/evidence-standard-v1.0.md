# LINGOforge Sentinel Evidence Standard v1.0

Status: normative acceptance policy; implementation and runtime qualification remain separate.

## Scope
Applies to every build, Worker, Liquidator, agent, product, infrastructure change, and production release. GitHub stores source and review artifacts; LINGOforge is the sole execution authority. This standard does not make GitHub Actions or AppDeploy execution authorities.

## Required package
Every execution submitted for acceptance contains exactly these required named artifacts (additional files may be retained only when declared by policy):

1. execution-manifest.json
2. runner-attestation.json
3. container-image-attestation.json
4. execution-timestamps.json
5. raw-execution.log
6. test-results.json
7. sha256-manifest.txt
8. acceptance-assertions.json
9. independent-review.json

The checksum manifest covers the other eight artifacts. It does not hash itself; its integrity is bound into a cryptographic package signature recorded in independent-review.json and verified against an externally managed trust root.

## Identity binding
All JSON attestations carry execution_id, job_id, and environment. The execution manifest additionally binds runner_id, immutable image_digest, full commit_sha, start/completion timestamps, creation/expiration, initiator, evidence_mode, target resource, and supersession status. The authoritative LINGOforge registry must confirm execution/job existence, uniqueness, and matching identity. A local JSON field is never proof of its own authenticity.

## Hard controls
- TEST evidence never satisfies LIVE/production acceptance.
- Missing package artifacts or authoritative records produce UNKNOWN and block acceptance.
- Invalid signatures, mismatched identity, duplicate IDs, or checksum mismatch are rejected and investigated.
- Expired evidence requires a fresh execution. Superseded/revoked evidence is invalidated.
- Reviewer identity must differ from execution initiator and runner identity; conflict-of-interest policy is enforced by the independent review service.
- Acceptance is bound to exact environment, target resource, commit, and image digest.
- Technical verification, acceptance, human release authorization, and deployment are separate decisions.
- A successful execution never grants deployment permission.

## Decision states
UNKNOWN = proof unavailable/incomplete; REJECTED = proof invalid or policy violated; INVALIDATED = superseded/revoked; INVESTIGATION_REQUIRED = identity collision or suspected replay; VERIFIED = cryptographic, registry, integrity, and assertion checks passed; ELIGIBLE_FOR_ACCEPTANCE = VERIFIED plus independent review. No state in this validator authorizes deployment.

## Trust boundary
The Python validator performs local structure, identity-consistency, expiry, assertion-linkage, and SHA-256 checks. A PASS requires trusted LINGOforge registry and cryptographic verifier adapters. The CLI ships without implicit trust roots and therefore returns UNKNOWN. Test doubles in unit tests validate policy behavior only; they are not execution evidence.

## Required negative tests
TEST-to-LIVE substitution; missing artifact; duplicate execution/job ID; mismatched runner/job/image/commit/environment; modified log; expired package; superseded/revoked execution; reviewer self-approval; untrusted signatures; missing registry; missing verifier; no release authorization.
