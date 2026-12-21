#!/usr/bin/env python3
"""Fail-closed three-execution G02 acceptance and evidence retrieval.

This module evaluates evidence collected from GitHub Actions and a canonical
self-hosted runner. It never enables a workflow, provisions a runner, deploys,
or authorizes production release. Trusted verifier identity and public-key
configuration must be supplied out of band.
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import io
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request
import zipfile
import zlib
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

SCHEMA_VERSION = "lingo.g02-acceptance.v2"
VERIFICATION_SCHEMA_VERSION = "lingo.g02-verification.v2"
EVIDENCE_MODES = {"LIVE", "TEST"}
SHA_RE = re.compile(r"^[0-9a-f]{40}$")
HASH_RE = re.compile(r"^[0-9a-f]{64}$")
REQUIRED_LABELS = {"self-hosted", "linux", "x64", "lingo-g02"}
ALLOWED_DOWNLOAD_HOSTS = {"api.github.com", "github.com", "objects.githubusercontent.com", "raw.githubusercontent.com"}


def _allowed_download_host(host: str | None) -> bool:
    return bool(host) and (host in ALLOWED_DOWNLOAD_HOSTS or host.endswith(".blob.core.windows.net"))


def canonical_json(value: Any) -> bytes:
    return json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _utc(value: Any) -> datetime | None:
    if not isinstance(value, str) or not value:
        return None
    try:
        dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return None
    return dt.astimezone(timezone.utc) if dt.tzinfo else None


def _read_bytes(path_value: Any) -> bytes | None:
    if not isinstance(path_value, str) or not path_value:
        return None
    try:
        path = Path(path_value)
        if path.is_symlink() or not path.is_file():
            return None
        return path.read_bytes()
    except OSError:
        return None


def _nonempty_zip(raw: bytes) -> bool:
    """Stream stored/deflated entries through ZIP CRC checks without extraction."""
    try:
        with zipfile.ZipFile(io.BytesIO(raw)) as archive:
            entries = archive.infolist()
            if len(entries) > 10000 or sum(e.file_size for e in entries) > 256 * 1024 * 1024:
                return False
            seen = set()
            nonempty = False
            for entry in entries:
                if entry.filename in seen or entry.compress_type not in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED):
                    return False
                seen.add(entry.filename)
                if entry.is_dir() and entry.file_size:
                    return False
                count = 0
                with archive.open(entry) as stream:
                    while chunk := stream.read(65536):
                        count += len(chunk)
                if count != entry.file_size:
                    return False
                nonempty |= count > 0
            return nonempty
    except (zipfile.BadZipFile, OSError, ValueError, RuntimeError, EOFError, zlib.error):
        return False


def _verify_openssl(payload: bytes, signature: bytes, public_key: Path) -> bool:
    if not public_key.is_file() or public_key.is_symlink() or not signature:
        return False
    import tempfile
    try:
        with tempfile.TemporaryDirectory(prefix="lingo-g02-verify-") as td:
            data_path, sig_path = Path(td) / "manifest.json", Path(td) / "manifest.sig"
            data_path.write_bytes(payload)
            sig_path.write_bytes(signature)
            result = subprocess.run(
                ["openssl", "dgst", "-sha256", "-verify", str(public_key), "-signature", str(sig_path), str(data_path)],
                capture_output=True, timeout=15, check=False,
            )
            return result.returncode == 0
    except (OSError, subprocess.TimeoutExpired):
        return False


def verify_signed_manifest(manifest: dict[str, Any], signature_b64: str,
                           public_key: Path, expected_verifier: str) -> tuple[bool, str]:
    """Verify an independent verifier's canonical JSON manifest signature."""
    if not isinstance(manifest, dict) or not expected_verifier:
        return False, "manifest or trusted verifier identity missing"
    if manifest.get("verifier_identity") != expected_verifier:
        return False, "manifest signer identity does not match protected verifier identity"
    if not manifest.get("verified_at_utc") or _utc(manifest.get("verified_at_utc")) is None:
        return False, "manifest verification timestamp is missing or invalid"
    try:
        signature = base64.b64decode(signature_b64, validate=True)
    except (ValueError, TypeError):
        return False, "manifest signature is not valid base64"
    payload = canonical_json(manifest)
    if not _verify_openssl(payload, signature, public_key):
        return False, "manifest signature verification failed"
    return True, "independent manifest signature verified"


def _positive_integer(value: Any) -> bool:
    return type(value) is int and value > 0


def _valid_record_shape(record: Any) -> bool:
    """Reject malformed structures before evaluating or indexing untrusted evidence."""
    if not isinstance(record, dict):
        return False
    if any(not isinstance(record.get(key), dict) for key in
           ("sequence", "source", "run", "runner", "execution", "downloads", "verification")):
        return False
    labels = record["runner"].get("labels")
    steps = record["execution"].get("steps")
    artifacts = record["downloads"].get("artifacts")
    if not isinstance(labels, list) or any(not isinstance(label, str) for label in labels):
        return False
    if not isinstance(steps, list) or any(not isinstance(step, dict) or
            not isinstance(step.get("name"), str) or not step["name"].strip() for step in steps):
        return False
    if not isinstance(artifacts, list) or any(not isinstance(artifact, dict) for artifact in artifacts):
        return False
    # These values are used as set members and ordering operands by the sequence evaluator.
    if any(record["run"].get(key) is not None and type(record["run"].get(key)) is not int
           for key in ("run_id", "job_id", "workflow_id", "run_number", "run_attempt")):
        return False
    if record["runner"].get("id") is not None and type(record["runner"]["id"]) is not int:
        return False
    if any(record[section].get(key) is not None and not isinstance(record[section][key], str)
           for section, key in (("runner", "environment_fingerprint"), ("verification", "verifier_identity"))):
        return False
    return True


def verify_run_record(record: dict[str, Any], expected_sha: str,
                      expected_repository: str, expected_branch: str,
                      trusted_verifier: str, verifier_public_key: Path,
                      evidence_mode: str = "LIVE") -> dict[str, Any]:
    """Verify one remote run, including actual downloaded bytes and signed review."""
    errors: list[str] = []
    if not _valid_record_shape(record):
        return {"status": "FAIL", "errors": ["malformed evidence record structure"]}
    if evidence_mode not in EVIDENCE_MODES or record.get("evidence_mode") != evidence_mode:
        errors.append("record evidence mode does not match requested LIVE/TEST scope")
    source = record.get("source") or {}
    run = record.get("run") or {}
    runner = record.get("runner") or {}
    execution = record.get("execution") or {}
    downloads = record.get("downloads") or {}
    verification = record.get("verification") or {}

    if not SHA_RE.fullmatch(expected_sha): errors.append("expected source SHA must be full lowercase 40-character SHA")
    if source.get("repository") != expected_repository: errors.append("repository mismatch")
    if source.get("branch") != expected_branch: errors.append("branch mismatch")
    if source.get("commit_sha") != expected_sha or run.get("head_sha") != expected_sha: errors.append("run source SHA mismatch")
    for field in ("run_id", "run_attempt", "run_number", "job_id", "workflow_id"):
        if not _positive_integer(run.get(field)): errors.append(f"positive {field} required")
    if run.get("run_attempt") != 1: errors.append("each qualifying execution must be a fresh workflow run attempt 1")
    if run.get("status") != "completed" or run.get("conclusion") != "success": errors.append("remote workflow run is not completed successfully")
    if runner.get("name") != "lingo-legacy-g02": errors.append("canonical runner name mismatch")
    if not _positive_integer(runner.get("id")): errors.append("canonical runner ID missing")
    labels = runner.get("labels")
    if not isinstance(labels, list) or not REQUIRED_LABELS.issubset(set(labels)): errors.append("canonical runner labels missing")
    if not runner.get("group"): errors.append("runner group missing")
    if not isinstance(runner.get("environment_fingerprint"), str) or not HASH_RE.fullmatch(runner.get("environment_fingerprint", "")):
        errors.append("independently measured environment fingerprint missing or invalid")
    if not execution.get("steps") or not isinstance(execution.get("steps"), list): errors.append("executed step records missing")
    elif any(s.get("status") != "completed" or s.get("conclusion") != "success" for s in execution["steps"] if isinstance(s, dict)):
        errors.append("one or more execution steps did not complete successfully")
    if type(execution.get("sentinel_exit_code")) is not int or execution.get("sentinel_exit_code") != 0: errors.append("sentinel exit code must be zero")
    if not execution.get("sentinel_output_reference"): errors.append("sentinel output source reference missing")

    log_path = downloads.get("logs_path")
    log_bytes = _read_bytes(log_path)
    if not log_bytes: errors.append("downloaded non-empty workflow logs are required")
    else:
        if downloads.get("logs_sha256") != sha256_bytes(log_bytes):
            errors.append("workflow log SHA-256 does not match downloaded bytes")
        if not _nonempty_zip(log_bytes):
            errors.append("workflow log archive is invalid or contains no nonempty file")
    if not downloads.get("logs_source_reference"): errors.append("workflow log source reference missing")

    artifact_records = downloads.get("artifacts")
    artifact_index: list[dict[str, Any]] = []
    if not isinstance(artifact_records, list) or not artifact_records: errors.append("at least one downloaded artifact is required")
    else:
        for i, artifact in enumerate(artifact_records):
            path = artifact.get("path")
            raw = _read_bytes(path)
            if not raw: errors.append(f"artifact {i} is missing, empty, symlinked, or unreadable")
            else:
                if artifact.get("sha256") != sha256_bytes(raw):
                    errors.append(f"artifact {i} SHA-256 does not match downloaded bytes")
                if not _nonempty_zip(raw):
                    errors.append(f"artifact {i} archive is invalid or contains no nonempty file")
            if artifact.get("run_id") != run.get("run_id") or artifact.get("run_attempt") != run.get("run_attempt") or artifact.get("commit_sha") != expected_sha:
                errors.append(f"artifact {i} run/attempt/commit correlation mismatch")
            if not _positive_integer(artifact.get("artifact_id")) or not artifact.get("source_reference"): errors.append(f"artifact {i} identity/source reference missing")
            artifact_index.append({"artifact_id": artifact.get("artifact_id"), "name": artifact.get("name"),
                                   "path": path, "sha256": artifact.get("sha256"),
                                   "source_reference": artifact.get("source_reference")})

    artifact_ids = [a.get("artifact_id") for a in artifact_index]
    if all(_positive_integer(aid) for aid in artifact_ids) and len(artifact_ids) != len(set(artifact_ids)):
        errors.append("duplicate artifact identity")

    producer = verification.get("producer_identity")
    verifier = verification.get("verifier_identity")
    if not producer or not verifier or producer == verifier: errors.append("independent verifier must be identified and distinct from producer")
    if verifier != trusted_verifier: errors.append("verifier identity does not match protected trusted identity")
    manifest = verification.get("manifest")
    signature = verification.get("signature_base64")
    if not isinstance(manifest, dict) or not isinstance(signature, str):
        errors.append("signed verification manifest missing")
    else:
        ok, reason = verify_signed_manifest(manifest, signature, verifier_public_key, trusted_verifier)
        if not ok: errors.append(reason)
        if manifest.get("schema_version") != VERIFICATION_SCHEMA_VERSION:
            errors.append("signed verification manifest version is unsupported")
        if manifest.get("evidence_mode") != evidence_mode:
            errors.append("signed manifest LIVE/TEST mode mismatch")
        if manifest.get("source") != source or manifest.get("sequence") != record["sequence"]:
            errors.append("signed manifest source or sequence scope mismatch")
        if manifest.get("execution") != execution:
            errors.append("signed manifest execution step or sentinel evidence mismatch")
        if manifest.get("run_window") != {key: run.get(key) for key in ("started_at_utc", "completed_at_utc")}:
            errors.append("signed manifest execution time window mismatch")
        verified_at = _utc(manifest.get("verified_at_utc"))
        completed_at = _utc(run.get("completed_at_utc"))
        if verified_at is None or completed_at is None or verified_at < completed_at:
            errors.append("independent verification must follow execution completion")
        if (manifest.get("run_id") != run.get("run_id") or manifest.get("run_attempt") != run.get("run_attempt")
                or manifest.get("run_number") != run.get("run_number") or manifest.get("workflow_id") != run.get("workflow_id")
                or manifest.get("job_id") != run.get("job_id") or manifest.get("commit_sha") != expected_sha):
            errors.append("signed manifest workflow/run/attempt/job/commit correlation mismatch")
        signed_runner = manifest.get("runner")
        expected_runner = {"runner_id": runner.get("id"), "name": runner.get("name"), "group": runner.get("group"),
                           "labels": sorted(runner.get("labels", [])),
                           "environment_fingerprint": runner.get("environment_fingerprint")}
        if signed_runner != expected_runner: errors.append("signed manifest runner identity/environment attestation mismatch")
        if manifest.get("sentinel_exit_code") != execution.get("sentinel_exit_code"):
            errors.append("signed manifest sentinel result mismatch")
        if manifest.get("status") != "PASS": errors.append("signed manifest does not attest PASS")
        if manifest.get("logs_sha256") != downloads.get("logs_sha256"): errors.append("signed manifest log hash mismatch")
        manifest_artifacts = manifest.get("artifacts")
        expected_artifacts = [{"artifact_id": a.get("artifact_id"), "sha256": a.get("sha256")} for a in artifact_records] if isinstance(artifact_records, list) else None
        if manifest_artifacts != expected_artifacts: errors.append("signed manifest artifact index mismatch")

    return {"run_id": run.get("run_id"), "run_attempt": run.get("run_attempt"), "run_number": run.get("run_number"),
            "workflow_id": run.get("workflow_id"), "job_id": run.get("job_id"),
            "commit_sha": source.get("commit_sha"), "runner_id": runner.get("id"),
            "runner_name": runner.get("name"), "environment_fingerprint": runner.get("environment_fingerprint"),
            "started_at_utc": run.get("started_at_utc"), "completed_at_utc": run.get("completed_at_utc"),
            "status": ("TEST_PASS" if evidence_mode == "TEST" else "PASS") if not errors else "FAIL",
            "evidence_mode": evidence_mode, "errors": errors,
            "logs": {"path": log_path, "sha256": downloads.get("logs_sha256"), "source_reference": downloads.get("logs_source_reference")},
            "artifacts": artifact_index, "verifier_identity": verifier,
            "verification_manifest_reference": verification.get("manifest_reference")}


def evaluate_sequence(records: list[dict[str, Any]], expected_sha: str,
                      expected_repository: str, expected_branch: str,
                      trusted_verifier: str, verifier_public_key: Path,
                      sequence_id: str, evidence_mode: str = "LIVE") -> dict[str, Any]:
    """Accept exactly three consecutive, reproducible, independently verified runs."""
    errors: list[str] = []
    if not isinstance(records, list) or len(records) != 3:
        errors.append("exactly three run records are required")
        records = records if isinstance(records, list) else []
    if evidence_mode not in EVIDENCE_MODES:
        errors.append("requested evidence mode must be LIVE or TEST")
    if any(not _valid_record_shape(r) for r in records):
        return {"schema_version": SCHEMA_VERSION, "sequence_id": sequence_id,
                "evidence_mode": evidence_mode, "status": "BLOCKED",
                "production_release_authorized": False, "live_evidence_eligible": False,
                "errors": errors + ["malformed evidence record structure"],
                "runs": [], "evidence_index": []}
    results = [verify_run_record(r, expected_sha, expected_repository, expected_branch,
                                 trusted_verifier, verifier_public_key, evidence_mode) for r in records]
    if len(results) != 3: errors.append("three complete run results are required")
    ids = [(r.get("run_id"), r.get("run_attempt"), r.get("job_id")) for r in results]
    if len(set(ids)) != len(ids): errors.append("duplicate run/attempt/job identity detected")
    if len({r.get("run_id") for r in results}) != len(results): errors.append("three distinct remote workflow run IDs required")
    if len({r.get("job_id") for r in results}) != len(results): errors.append("three distinct remote job IDs required")
    if any(r.get("status") != ("TEST_PASS" if evidence_mode == "TEST" else "PASS") for r in results): errors.append("every run must independently pass all evidence checks")
    if any(r.get("commit_sha") != expected_sha for r in results): errors.append("source SHA substitution detected")
    workflow_ids = {record.get("run", {}).get("workflow_id") for record in records}
    run_numbers = [record.get("run", {}).get("run_number") for record in records]
    if len(workflow_ids) != 1 or None in workflow_ids: errors.append("all three runs must belong to the same workflow")
    if any(not _positive_integer(n) for n in run_numbers) or any(run_numbers[i] != run_numbers[i - 1] + 1 for i in range(1, len(run_numbers))):
        errors.append("workflow run numbers must be consecutive with no intervening run")
    fingerprints = {r.get("environment_fingerprint") for r in results}
    runner_ids = {r.get("runner_id") for r in results}
    if len(fingerprints) != 1 or None in fingerprints: errors.append("environment fingerprint must remain identical across all three runs")
    if len(runner_ids) != 1 or None in runner_ids: errors.append("canonical runner identity must remain identical across all three runs")
    verifier_ids = {r.get("verifier_identity") for r in results}
    if len(verifier_ids) != 1 or None in verifier_ids: errors.append("one stable, trusted independent verifier identity is required")

    # Ordering is explicit and tamper-evident: positions 1..3, predecessor links,
    # and strictly increasing, non-overlapping execution timestamps.
    previous_id = None
    previous_end = None
    for i, (record, result) in enumerate(zip(records, results), start=1):
        sequence = record.get("sequence") or {}
        run = record.get("run") or {}
        if sequence.get("sequence_id") != sequence_id or sequence.get("position") != i:
            errors.append(f"run at position {i} has invalid sequence ID/position")
        if sequence.get("previous_run_id") != previous_id:
            errors.append(f"run at position {i} does not link to the immediately preceding run")
        started, ended = _utc(run.get("started_at_utc")), _utc(run.get("completed_at_utc"))
        if started is None or ended is None or ended <= started:
            errors.append(f"run at position {i} has invalid start/completion timestamps")
        if previous_end is not None and started is not None and started <= previous_end:
            errors.append(f"run at position {i} is not strictly consecutive in execution order")
        previous_id = run.get("run_id")
        previous_end = ended

    accepted = not errors and len(results) == 3
    evidence_index = [{"position": i + 1, "run_id": r.get("run_id"), "run_attempt": r.get("run_attempt"),
                       "run_number": r.get("run_number"), "workflow_id": r.get("workflow_id"),
                       "job_id": r.get("job_id"), "commit_sha": r.get("commit_sha"),
                       "logs": r.get("logs"), "artifacts": r.get("artifacts"),
                       "verifier_identity": r.get("verifier_identity"),
                       "verification_manifest_reference": r.get("verification_manifest_reference")}
                      for i, r in enumerate(results)]
    return {"schema_version": SCHEMA_VERSION, "sequence_id": sequence_id,
            "repository": expected_repository, "branch": expected_branch,
            "expected_commit_sha": expected_sha, "required_successful_runs": 3,
            "status": ("TEST_PASS" if evidence_mode == "TEST" else "PASS") if accepted else "BLOCKED",
            "evidence_mode": evidence_mode, "live_evidence_eligible": accepted and evidence_mode == "LIVE",
            "production_release_authorized": False,
            "errors": errors, "runs": results, "evidence_index": evidence_index,
            "generated_at_utc": datetime.now(timezone.utc).isoformat()}


def _github_get(url: str, token: str | None, max_bytes: int = 250 * 1024 * 1024) -> bytes:
    from urllib.parse import urlparse
    parsed = urlparse(url)
    if parsed.scheme != "https" or not _allowed_download_host(parsed.hostname):
        raise ValueError("download URL must use HTTPS and an approved GitHub or GitHub artifact-storage host")

    class SafeRedirectHandler(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, req, fp, code, msg, headers, newurl):
            target = urlparse(newurl)
            if target.scheme != "https" or not _allowed_download_host(target.hostname):
                raise urllib.error.HTTPError(newurl, code, "redirect target is not an approved HTTPS artifact host", headers, fp)
            redirected = super().redirect_request(req, fp, code, msg, headers, newurl)
            if redirected is not None and urlparse(req.full_url).hostname != target.hostname:
                redirected.remove_header("Authorization")
                redirected.remove_unredirected_header("Authorization")
            return redirected

    headers = {"Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "LINGO-G02-Evidence-Collector/1"}
    if token and parsed.hostname == "api.github.com": headers["Authorization"] = f"Bearer {token}"
    request = urllib.request.Request(url, headers=headers)
    opener = urllib.request.build_opener(SafeRedirectHandler)
    try:
        with opener.open(request, timeout=60) as response:
            final_url = urlparse(response.geturl())
            if final_url.scheme != "https" or not _allowed_download_host(final_url.hostname):
                raise ValueError("final download URL is not an approved HTTPS artifact host")
            if response.status != 200: raise RuntimeError(f"download returned HTTP {response.status}")
            data = response.read(max_bytes + 1)
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"GitHub download failed with HTTP {exc.code}") from exc
    if not data or len(data) > max_bytes: raise ValueError("download is empty or exceeds configured size limit")
    return data


def retrieve_github_run(repository: str, run_id: int, artifact_dir: Path,
                        token: str | None = None) -> dict[str, Any]:
    """Download run metadata, job/step records, log ZIP, and artifact ZIPs.

    Requires a token with Actions read access for private repositories. Returned
    hashes cover the exact downloaded ZIP bytes, not API metadata. Runner
    environment fingerprint and independent verifier attestation are collected
    separately and must be bound into the signed manifest.
    """
    if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", repository) or run_id <= 0:
        raise ValueError("repository or run ID invalid")
    artifact_dir.mkdir(parents=True, exist_ok=True)
    if artifact_dir.is_symlink(): raise ValueError("artifact directory must not be a symlink")
    base = f"https://api.github.com/repos/{repository}/actions/runs/{run_id}"
    run_meta = json.loads(_github_get(base, token).decode("utf-8"))
    jobs_meta = json.loads(_github_get(base + "/jobs?per_page=100", token).decode("utf-8"))
    jobs = jobs_meta.get("jobs")
    if not isinstance(jobs, list) or not jobs: raise ValueError("GitHub returned no job records for this run")
    if isinstance(jobs_meta.get("total_count"), int) and jobs_meta["total_count"] != len(jobs):
        raise ValueError("job listing is incomplete; paginate before evidence acceptance")
    logs = _github_get(base + "/logs", token)
    logs_path = artifact_dir / f"run-{run_id}-logs.zip"
    logs_path.write_bytes(logs)
    if not zipfile.is_zipfile(logs_path): raise ValueError("downloaded workflow logs are not a valid ZIP archive")
    meta = json.loads(_github_get(base + "/artifacts?per_page=100", token).decode("utf-8"))
    items = meta.get("artifacts")
    if not isinstance(items, list) or not items: raise ValueError("no workflow artifacts were returned")
    if isinstance(meta.get("total_count"), int) and meta["total_count"] != len(items):
        raise ValueError("artifact listing is incomplete; paginate before evidence acceptance")
    artifact_records = []
    for item in items:
        aid = item.get("id")
        if not isinstance(aid, int) or aid <= 0: raise ValueError("artifact metadata has no valid ID")
        raw = _github_get(f"https://api.github.com/repos/{repository}/actions/artifacts/{aid}/zip", token)
        path = artifact_dir / f"run-{run_id}-artifact-{aid}.zip"
        path.write_bytes(raw)
        if not zipfile.is_zipfile(path): raise ValueError(f"artifact {aid} download is not a valid ZIP archive")
        artifact_records.append({"artifact_id": aid, "name": item.get("name"), "path": str(path),
                                 "sha256": sha256_bytes(raw), "run_id": run_id,
                                 "run_attempt": run_meta.get("run_attempt"),
                                 "commit_sha": run_meta.get("head_sha"),
                                 "source_reference": f"{base}/artifacts/{aid}"})
    return {"run_metadata": run_meta, "jobs": jobs,
            "logs_path": str(logs_path), "logs_sha256": sha256_bytes(logs),
            "logs_source_reference": base + "/logs", "artifacts": artifact_records}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sequence", required=True, help="JSON file containing exactly three run records")
    parser.add_argument("--expected-sha", required=True)
    parser.add_argument("--repository", required=True)
    parser.add_argument("--branch", required=True)
    parser.add_argument("--sequence-id", required=True)
    parser.add_argument("--trusted-verifier", required=True)
    parser.add_argument("--verifier-public-key", required=True, help="Out-of-band pinned verifier public key")
    parser.add_argument("--evidence-mode", choices=sorted(EVIDENCE_MODES), default="LIVE")
    parser.add_argument("--report", required=True, help="Machine-readable report output path")
    args = parser.parse_args()
    try:
        records = json.loads(Path(args.sequence).read_text(encoding="utf-8"))
        if not isinstance(records, list): raise ValueError("sequence input must be a JSON array")
        report = evaluate_sequence(records, args.expected_sha, args.repository, args.branch,
                                   args.trusted_verifier, Path(args.verifier_public_key), args.sequence_id, args.evidence_mode)
        output = Path(args.report)
        if output.is_symlink(): raise ValueError("report output must not be a symlink")
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(json.dumps(report, indent=2, sort_keys=True) + "\n", encoding="utf-8")
        print(json.dumps({"status": report["status"], "evidence_mode": report["evidence_mode"],
                          "live_evidence_eligible": report["live_evidence_eligible"], "report": str(output),
                          "production_release_authorized": False, "errors": report["errors"]}, indent=2))
        return 0 if report["status"] == "PASS" else 1
    except (OSError, ValueError, json.JSONDecodeError) as exc:
        print(json.dumps({"status": "BLOCKED", "error": str(exc), "production_release_authorized": False}))
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
