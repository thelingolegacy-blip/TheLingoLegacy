#!/usr/bin/env python3
"""Fail-closed LINGOforge Sentinel package policy validator.

This local validator checks package structure and consistency. A PASS requires
trusted execution-registry and cryptographic-verification adapters supplied by
the LINGOforge control plane. Without those adapters the result is UNKNOWN.
It never authorizes or performs deployment.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Protocol

FILES = (
    "execution-manifest.json",
    "runner-attestation.json",
    "container-image-attestation.json",
    "execution-timestamps.json",
    "raw-execution.log",
    "test-results.json",
    "sha256-manifest.txt",
    "acceptance-assertions.json",
    "independent-review.json",
)
SHA256 = re.compile(r"^[a-f0-9]{64}$")
DIGEST = re.compile(r"^sha256:[a-f0-9]{64}$")


class TrustedRegistry(Protocol):
    def get_execution(self, execution_id: str) -> dict[str, Any] | None: ...
    def get_job(self, job_id: str) -> dict[str, Any] | None: ...
    def is_execution_id_unique(self, execution_id: str) -> bool: ...
    def is_job_id_unique(self, job_id: str) -> bool: ...
    def is_superseded(self, execution_id: str) -> bool: ...
    def is_revoked(self, execution_id: str) -> bool: ...


class TrustVerifier(Protocol):
    def verify_runner_attestation(self, payload: bytes, manifest: dict) -> bool: ...
    def verify_image_attestation(self, payload: bytes, manifest: dict) -> bool: ...
    def verify_package_signature(self, review_payload: bytes, manifest_payload: bytes,
                                 checksum_payload: bytes) -> bool: ...


def _json(root: Path, name: str, errors: list[str]) -> dict[str, Any] | None:
    try:
        value = json.loads((root / name).read_text(encoding="utf-8"))
        if not isinstance(value, dict):
            raise ValueError("JSON root must be an object")
        return value
    except (OSError, UnicodeError, json.JSONDecodeError, ValueError) as exc:
        errors.append(f"{name}: missing or invalid ({exc})")
        return None


def _time(value: Any) -> datetime | None:
    if not isinstance(value, str):
        return None
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        return parsed if parsed.tzinfo else None
    except ValueError:
        return None


def _sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _positive_provider_id(value: Any) -> bool:
    """Accept positive integer IDs (or their decimal API string form), never bools."""
    if isinstance(value, bool):
        return False
    if isinstance(value, int):
        return value > 0
    return isinstance(value, str) and value.isdecimal() and int(value) > 0


def _package_boundary_errors(root: Path) -> list[str]:
    """Require an exact flat package of regular files; reject symlinks and extras."""
    errors: list[str] = []
    try:
        entries = list(root.iterdir())
    except OSError as exc:
        return [f"package directory cannot be inspected ({type(exc).__name__})"]
    names = {entry.name for entry in entries}
    expected = set(FILES)
    for name in sorted(expected - names):
        errors.append(f"missing required artifact: {name}")
    for name in sorted(names - expected):
        errors.append(f"unexpected package entry: {name}")
    for entry in entries:
        if entry.name not in expected:
            continue
        try:
            if entry.is_symlink() or not entry.is_file() or entry.resolve().parent != root:
                errors.append(f"unsafe package entry: {entry.name} must be a regular in-directory file")
        except OSError:
            errors.append(f"unsafe package entry: {entry.name} cannot be resolved")
    return errors


def validate_package(
    root: Path,
    target_environment: str,
    registry: TrustedRegistry | None = None,
    verifier: TrustVerifier | None = None,
    now: datetime | None = None,
) -> dict[str, Any]:
    errors: list[str] = []
    unknown: list[str] = []
    invalidated: list[str] = []
    root = root.resolve()
    boundary_errors = _package_boundary_errors(root)
    if boundary_errors:
        return {"decision": "REJECTED", "errors": boundary_errors,
                "unknown": ["package boundary and completeness cannot be established"],
                "deployment_authorized": False}

    manifest = _json(root, "execution-manifest.json", errors)
    runner = _json(root, "runner-attestation.json", errors)
    image = _json(root, "container-image-attestation.json", errors)
    timestamps = _json(root, "execution-timestamps.json", errors)
    tests = _json(root, "test-results.json", errors)
    assertions = _json(root, "acceptance-assertions.json", errors)
    review = _json(root, "independent-review.json", errors)
    if errors:
        return {"decision": "REJECTED", "errors": errors, "unknown": unknown}

    assert manifest and runner and image and timestamps and tests and assertions and review
    required = ("execution_id", "job_id", "runner_id", "image_digest", "commit_sha",
                "environment", "evidence_mode", "started_at", "completed_at",
                "created_at", "expires_at", "initiated_by", "target_resource", "superseded")
    for field in required:
        if field not in manifest or manifest.get(field) is None:
            errors.append(f"execution-manifest.json missing {field}")
        elif isinstance(manifest.get(field), str) and not manifest[field].strip():
            errors.append(f"execution-manifest.json missing {field}")

    execution_id, job_id = manifest.get("execution_id"), manifest.get("job_id")
    env = manifest.get("environment")
    if env != target_environment:
        errors.append(f"ENVIRONMENT_MISMATCH: package={env!r}, target={target_environment!r}")
    if target_environment == "production" and manifest.get("evidence_mode") != "LIVE":
        errors.append("ENVIRONMENT_MISMATCH: production requires evidence_mode=LIVE")
    if manifest.get("evidence_mode") not in ("LIVE", "TEST"):
        errors.append("evidence_mode must be LIVE or TEST for acceptance")
    if not _positive_provider_id(job_id):
        errors.append("job_id must be a positive provider-issued numeric ID")
    if not _positive_provider_id(manifest.get("runner_id")):
        errors.append("runner_id must be a positive provider-issued numeric ID")
    if not isinstance(manifest.get("superseded"), bool):
        errors.append("superseded must be an explicit boolean")
    if not isinstance(manifest.get("target_resource"), str) or not manifest.get("target_resource", "").strip():
        errors.append("target_resource must be a non-empty string")
    if not DIGEST.fullmatch(str(manifest.get("image_digest", ""))):
        errors.append("image_digest must be immutable sha256 digest")
    if not re.fullmatch(r"[a-f0-9]{40}", str(manifest.get("commit_sha", ""))):
        errors.append("commit_sha must be a full 40-character Git commit SHA")

    started, completed = _time(manifest.get("started_at")), _time(manifest.get("completed_at"))
    created, expires = _time(manifest.get("created_at")), _time(manifest.get("expires_at"))
    if not all((started, completed, created, expires)):
        errors.append("execution timestamps must be timezone-aware RFC3339 values")
    elif completed < started or created < completed or expires <= created:
        errors.append("invalid execution/creation/expiration timestamp ordering")
    current = now or datetime.now(timezone.utc)
    if expires and expires <= current:
        errors.append("EXPIRED: fresh execution and verification required")
    if manifest.get("superseded") is True:
        invalidated.append("package manifest marks this execution superseded")

    # Every artifact must carry the same execution/job/environment identity.
    identity = {"execution_id": execution_id, "job_id": job_id, "environment": env}
    for label, payload in (("runner-attestation.json", runner),
                           ("container-image-attestation.json", image),
                           ("execution-timestamps.json", timestamps),
                           ("test-results.json", tests),
                           ("acceptance-assertions.json", assertions),
                           ("independent-review.json", review)):
        for key, expected in identity.items():
            if payload.get(key) != expected:
                errors.append(f"{label} identity mismatch: {key}")

    if runner.get("runner_id") != manifest.get("runner_id") or runner.get("authenticated") is not True:
        errors.append("runner identity is not authenticated or does not match manifest")
    if image.get("image_digest") != manifest.get("image_digest") or image.get("immutable") is not True:
        errors.append("container image attestation does not prove the pinned immutable digest")
    if timestamps.get("started_at") != manifest.get("started_at") or timestamps.get("completed_at") != manifest.get("completed_at"):
        errors.append("execution timestamp attestation does not match manifest")
    if tests.get("exit_code") != 0 or tests.get("status") != "completed":
        errors.append("actual test process must be completed with exit_code=0")

    # Hash manifest covers all eight other artifacts; it does not hash itself.
    checksum_path = root / "sha256-manifest.txt"
    checksum_entries: dict[str, str] = {}
    for line_no, line in enumerate(checksum_path.read_text(encoding="utf-8").splitlines(), 1):
        parts = line.strip().split(None, 1)
        if len(parts) != 2 or not SHA256.fullmatch(parts[0]):
            errors.append(f"sha256-manifest.txt:{line_no}: expected '<sha256>  <filename>'")
            continue
        name = parts[1].lstrip("*")
        if name in checksum_entries:
            errors.append(f"duplicate checksum entry: {name}")
        checksum_entries[name] = parts[0]
    expected_hashed = set(FILES) - {"sha256-manifest.txt"}
    if set(checksum_entries) != expected_hashed:
        errors.append("sha256-manifest.txt must cover exactly the other eight required artifacts")
    for name, expected_hash in checksum_entries.items():
        if name in expected_hashed and (root / name).is_file():
            if _sha((root / name).read_bytes()) != expected_hash:
                errors.append(f"SHA256 mismatch: {name}")

    # Assertion-to-test traceability.
    assertion_items = assertions.get("assertions")
    raw_test_ids = tests.get("test_ids")
    if not isinstance(raw_test_ids, list) or any(not isinstance(item, str) or not item.strip() for item in raw_test_ids):
        errors.append("test-results.json test_ids must be an array of non-empty strings")
        test_ids: set[str] = set()
    else:
        test_ids = set(raw_test_ids)
        if len(test_ids) != len(raw_test_ids):
            errors.append("test-results.json test_ids must be unique")
    if not isinstance(assertion_items, list) or not assertion_items:
        errors.append("acceptance-assertions.json requires a non-empty assertions array")
    else:
        assertion_ids: set[str] = set()
        for index, item in enumerate(assertion_items):
            if not isinstance(item, dict):
                errors.append(f"assertion[{index}] must be an object")
                continue
            assertion_id = item.get("id")
            if not isinstance(assertion_id, str) or not assertion_id.strip():
                errors.append(f"assertion[{index}] requires a non-empty string id")
            elif assertion_id in assertion_ids:
                errors.append(f"assertion[{index}] has a duplicate id")
            else:
                assertion_ids.add(assertion_id)
            if item.get("result") != "PASS":
                errors.append(f"assertion[{index}] is not PASS")
            refs = item.get("test_ids")
            if (not isinstance(refs, list) or not refs
                    or any(not isinstance(ref, str) or not ref.strip() for ref in refs)
                    or len(set(refs)) != len(refs)
                    or not set(refs).issubset(test_ids)):
                errors.append(f"assertion[{index}] is not linked to unique actual test-results.json test IDs")

    # Separation of duties: reviewer must not be the execution initiator or runner identity.
    reviewer_id = review.get("reviewer_id")
    if not reviewer_id or reviewer_id in (manifest.get("initiated_by"), manifest.get("runner_id")):
        errors.append("reviewer independence conflict: reviewer cannot be execution initiator or runner")
    if review.get("independent") is not True or review.get("decision") != "ACCEPT":
        errors.append("independent review must explicitly record independent=true and decision=ACCEPT")
    if not review.get("signature"):
        errors.append("independent-review.json must contain a verifiable reviewer signature")

    # These controls cannot be established from self-asserted JSON fields.
    if registry is None:
        unknown.append("authoritative LINGOforge execution/job/revocation registry adapter unavailable")
    else:
        try:
            authoritative_execution = registry.get_execution(str(execution_id))
            authoritative_job = registry.get_job(str(job_id))
            if not authoritative_execution or not authoritative_job:
                errors.append("execution or job absent from authoritative LINGOforge registry")
            else:
                for field in ("execution_id", "job_id", "runner_id", "image_digest", "commit_sha", "environment"):
                    if authoritative_execution.get(field) != manifest.get(field):
                        errors.append(f"authoritative execution registry mismatch: {field}")
                if authoritative_job.get("execution_id") != execution_id:
                    errors.append("authoritative job is not bound to this execution")
            if not registry.is_execution_id_unique(str(execution_id)) or not registry.is_job_id_unique(str(job_id)):
                errors.append("INVESTIGATION_REQUIRED: duplicate execution or job ID")
            if registry.is_superseded(str(execution_id)):
                invalidated.append("authoritative registry marks execution superseded")
            # Revocation is an authoritative registry decision, never a package self-assertion.
            if registry.is_revoked(str(execution_id)):
                invalidated.append("authoritative registry has revoked this execution")
        except Exception as exc:
            # Registry outages, timeouts, and adapter failures must never be treated as not-revoked.
            unknown.append(f"authoritative registry/revocation lookup unavailable: {type(exc).__name__}")

    if verifier is None:
        unknown.append("trusted cryptographic attestation verifier unavailable")
    else:
        if not verifier.verify_runner_attestation((root / "runner-attestation.json").read_bytes(), manifest):
            errors.append("runner attestation signature/trust verification failed")
        if not verifier.verify_image_attestation((root / "container-image-attestation.json").read_bytes(), manifest):
            errors.append("container image provenance signature/trust verification failed")
        if not verifier.verify_package_signature((root / "independent-review.json").read_bytes(),
                                                 (root / "execution-manifest.json").read_bytes(),
                                                 checksum_path.read_bytes()):
            errors.append("package/reviewer signature verification failed")

    if invalidated:
        decision = "INVALIDATED"
    elif errors:
        decision = "REJECTED"
    elif unknown:
        decision = "UNKNOWN"
    else:
        decision = "VERIFIED — ELIGIBLE FOR ACCEPTANCE"
    return {"decision": decision, "execution_id": execution_id, "job_id": job_id,
            "target_environment": target_environment, "errors": errors, "unknown": unknown,
            "invalidated": invalidated, "deployment_authorized": False}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("package_dir", type=Path)
    parser.add_argument("--environment", required=True,
                        choices=("test", "development", "staging", "production"))
    args = parser.parse_args()
    # CLI deliberately has no implicit trust roots or production credentials.
    result = validate_package(args.package_dir, args.environment)
    print(json.dumps(result, indent=2))
    return 0 if result["decision"] == "VERIFIED — ELIGIBLE FOR ACCEPTANCE" else 2


if __name__ == "__main__":
    sys.exit(main())
