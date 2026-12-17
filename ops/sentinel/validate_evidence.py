#!/usr/bin/env python3
"""Fail-closed validator for LINGO SENTINEL evidence manifests.

This tool validates evidence packets locally. It does not deploy, authorize,
or convert TEST/SIMULATED evidence into LIVE evidence.
"""
from __future__ import annotations
import argparse
import hashlib
import json
import re
import sys
from datetime import datetime
from pathlib import Path
from typing import Any

HEX40 = re.compile(r"^[a-f0-9]{40}$")
SHA256 = re.compile(r"^sha256:[a-f0-9]{64}$")


def parse_time(value: str, field: str, errors: list[str]) -> datetime | None:
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        if parsed.tzinfo is None:
            raise ValueError("timezone required")
        return parsed
    except (TypeError, ValueError):
        errors.append(f"{field}: must be RFC3339 timestamp with timezone")
        return None


def validate(manifest: dict[str, Any], root: Path, require_live: bool = False) -> list[str]:
    errors: list[str] = []
    required = ("manifest_version", "evidence_id", "evidence_mode", "environment",
                "subject", "source", "execution", "artifacts", "assertions", "review")
    for key in required:
        if key not in manifest:
            errors.append(f"missing required field: {key}")
    if errors:
        return errors
    if manifest["manifest_version"] != "1.0.0":
        errors.append("unsupported manifest_version")
    mode = manifest["evidence_mode"]
    if mode not in {"LIVE", "TEST", "SIMULATED", "SYNTHETIC", "REPLAY"}:
        errors.append("invalid evidence_mode")
    if require_live and mode != "LIVE":
        errors.append("live gate requires evidence_mode=LIVE")
    if not isinstance(manifest["evidence_id"], str) or len(manifest["evidence_id"]) < 12:
        errors.append("evidence_id must contain at least 12 characters")

    source = manifest["source"]
    if source.get("repository") is None or not HEX40.fullmatch(str(source.get("commit_sha", ""))):
        errors.append("source requires repository and immutable 40-character commit_sha")

    execution = manifest["execution"]
    for key in ("execution_id", "worker_id", "worker_name", "runner_group"):
        if not execution.get(key):
            errors.append(f"execution.{key} is required")
    if execution.get("platform") != "LINGOforge":
        errors.append("execution.platform must be LINGOforge")
    if not SHA256.fullmatch(str(execution.get("image_digest", ""))):
        errors.append("execution.image_digest must be pinned sha256 digest")
    start = parse_time(execution.get("started_at"), "execution.started_at", errors)
    end = parse_time(execution.get("completed_at"), "execution.completed_at", errors)
    if start and end and end < start:
        errors.append("execution.completed_at precedes started_at")
    if execution.get("status") != "completed" or execution.get("conclusion") != "success":
        errors.append("execution must be completed with success conclusion")
    if execution.get("sentinel_exit_code") != 0:
        errors.append("sentinel_exit_code must be 0")
    steps = execution.get("steps")
    if not isinstance(steps, list) or not steps:
        errors.append("execution.steps must be a non-empty list")
    else:
        for i, step in enumerate(steps):
            if step.get("status") != "success":
                errors.append(f"execution.steps[{i}] is not successful")
            st = parse_time(step.get("started_at"), f"execution.steps[{i}].started_at", errors)
            et = parse_time(step.get("completed_at"), f"execution.steps[{i}].completed_at", errors)
            if st and et and et < st:
                errors.append(f"execution.steps[{i}] has invalid time order")

    artifacts = manifest["artifacts"]
    if not isinstance(artifacts, list) or not artifacts:
        errors.append("artifacts must be a non-empty list")
    else:
        for i, artifact in enumerate(artifacts):
            digest = str(artifact.get("digest", ""))
            if not SHA256.fullmatch(digest):
                errors.append(f"artifacts[{i}].digest must be sha256 digest")
                continue
            uri = str(artifact.get("uri", ""))
            candidate = Path(uri)
            if candidate.is_absolute() or ".." in candidate.parts or "://" in uri:
                errors.append(f"artifacts[{i}].uri must be a safe relative file path")
                continue
            target = (root / candidate).resolve()
            if root.resolve() not in target.parents and target != root.resolve():
                errors.append(f"artifacts[{i}].uri escapes evidence directory")
                continue
            if not target.is_file():
                errors.append(f"artifacts[{i}] file is missing: {uri}")
                continue
            actual = "sha256:" + hashlib.sha256(target.read_bytes()).hexdigest()
            if actual != digest:
                errors.append(f"artifacts[{i}] digest mismatch: {uri}")

    assertions = manifest["assertions"]
    if not isinstance(assertions, list) or not assertions:
        errors.append("assertions must be a non-empty list")
    else:
        for i, assertion in enumerate(assertions):
            if assertion.get("result") != "PASS":
                errors.append(f"assertions[{i}] is not PASS")

    review = manifest["review"]
    if not review.get("reviewer_ref"):
        errors.append("review.reviewer_ref is required")
    if review.get("independent") is not True:
        errors.append("review must be independent")
    if review.get("decision") != "ACCEPT":
        errors.append("review decision must be ACCEPT")
    if not review.get("reviewed_at"):
        errors.append("review.reviewed_at is required")
    else:
        parse_time(review["reviewed_at"], "review.reviewed_at", errors)
    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("--require-live", action="store_true",
                        help="reject TEST/SIMULATED/SYNTHETIC/REPLAY evidence")
    args = parser.parse_args()
    try:
        manifest = json.loads(args.manifest.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(json.dumps({"decision": "FAIL", "errors": [str(exc)]}, indent=2))
        return 2
    if not isinstance(manifest, dict):
        print(json.dumps({"decision": "FAIL", "errors": ["manifest root must be object"]}, indent=2))
        return 2
    errors = validate(manifest, args.manifest.parent, args.require_live)
    print(json.dumps({"decision": "FAIL" if errors else "PASS",
                      "evidence_id": manifest.get("evidence_id"),
                      "evidence_mode": manifest.get("evidence_mode"),
                      "errors": errors}, indent=2))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
