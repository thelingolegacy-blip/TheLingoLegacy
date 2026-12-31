"""Policy tests for LINGOforge Sentinel evidence package validation."""
import hashlib
import json
import tempfile
import unittest
from datetime import datetime, timezone, timedelta
from pathlib import Path

from validate_evidence import FILES, validate_package


class FakeRegistry:
    def __init__(self, manifest):
        self.manifest = manifest
    def get_execution(self, execution_id):
        return dict(self.manifest) if execution_id == self.manifest["execution_id"] else None
    def get_job(self, job_id):
        return {"execution_id": self.manifest["execution_id"]} if job_id == str(self.manifest["job_id"]) else None
    def is_execution_id_unique(self, execution_id): return True
    def is_job_id_unique(self, job_id): return True
    def is_superseded(self, execution_id): return False
    def is_revoked(self, execution_id): return False


class FakeVerifier:
    def verify_runner_attestation(self, payload, manifest): return True
    def verify_image_attestation(self, payload, manifest): return True
    def verify_package_signature(self, review_payload, manifest_payload, checksum_payload): return True


class EvidencePackageTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        now = datetime.now(timezone.utc)
        iso = lambda value: value.isoformat().replace("+00:00", "Z")
        self.manifest = {
            "execution_id": "lf-exec-000001", "job_id": 7001,
            "runner_id": 3001, "image_digest": "sha256:" + "a" * 64,
            "commit_sha": "b" * 40, "environment": "test", "evidence_mode": "TEST",
            "started_at": iso(now - timedelta(minutes=2)),
            "completed_at": iso(now - timedelta(minutes=1)),
            "created_at": iso(now - timedelta(seconds=30)),
            "expires_at": iso(now + timedelta(days=1)),
            "initiated_by": "build-operator", "target_resource": "sentinel-test-fixture", "superseded": False
        }
        payloads = {
            "execution-manifest.json": self.manifest,
            "runner-attestation.json": {"execution_id": "lf-exec-000001", "job_id": self.manifest["job_id"], "environment": "test", "runner_id": 3001, "authenticated": True},
            "container-image-attestation.json": {"execution_id": "lf-exec-000001", "job_id": self.manifest["job_id"], "environment": "test", "image_digest": self.manifest["image_digest"], "immutable": True},
            "execution-timestamps.json": {"execution_id": "lf-exec-000001", "job_id": self.manifest["job_id"], "environment": "test", "started_at": self.manifest["started_at"], "completed_at": self.manifest["completed_at"]},
            "test-results.json": {"execution_id": "lf-exec-000001", "job_id": self.manifest["job_id"], "environment": "test", "status": "completed", "exit_code": 0, "test_ids": ["T-001"]},
            "acceptance-assertions.json": {"execution_id": "lf-exec-000001", "job_id": self.manifest["job_id"], "environment": "test", "assertions": [{"id": "A-001", "result": "PASS", "test_ids": ["T-001"]}]},
            "independent-review.json": {"execution_id": "lf-exec-000001", "job_id": self.manifest["job_id"], "environment": "test", "reviewer_id": "independent-reviewer", "independent": True, "decision": "ACCEPT", "signature": "test-signature"}
        }
        for name, value in payloads.items():
            (self.root / name).write_text(json.dumps(value), encoding="utf-8")
        (self.root / "raw-execution.log").write_bytes(b"real test fixture log\n")
        hashed = [n for n in FILES if n != "sha256-manifest.txt"]
        lines = [f"{hashlib.sha256((self.root / n).read_bytes()).hexdigest()}  {n}" for n in hashed]
        (self.root / "sha256-manifest.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
        self.registry = FakeRegistry(self.manifest)
        self.verifier = FakeVerifier()

    def tearDown(self): self.tmp.cleanup()

    def validate(self, target="test", registry=None, verifier=None):
        return validate_package(self.root, target, registry or self.registry,
                                verifier or self.verifier)

    def test_complete_test_package_is_eligible_not_deployment_authorized(self):
        result = self.validate()
        self.assertEqual(result["decision"], "VERIFIED — ELIGIBLE FOR ACCEPTANCE")
        self.assertFalse(result["deployment_authorized"])

    def test_test_evidence_cannot_satisfy_production(self):
        self.assertEqual(self.validate("production")["decision"], "REJECTED")

    def test_missing_artifact_is_rejected_as_incomplete_package(self):
        (self.root / "raw-execution.log").unlink()
        self.assertEqual(validate_package(self.root, "test")["decision"], "REJECTED")

    def test_unexpected_package_entry_is_rejected(self):
        (self.root / "notes.txt").write_text("not part of the signed package")
        result = self.validate()
        self.assertEqual(result["decision"], "REJECTED")
        self.assertTrue(any("unexpected package entry" in item for item in result["errors"]))

    def test_symlinked_artifact_is_rejected(self):
        outside = self.root.parent / f"{self.root.name}-outside.log"
        outside.write_text("outside package")
        try:
            (self.root / "raw-execution.log").unlink()
            (self.root / "raw-execution.log").symlink_to(outside)
            result = self.validate()
            self.assertEqual(result["decision"], "REJECTED")
            self.assertTrue(any("unsafe package entry" in item for item in result["errors"]))
        finally:
            outside.unlink(missing_ok=True)

    def test_non_object_assertion_is_rejected_without_crashing(self):
        p = self.root / "acceptance-assertions.json"
        data = json.loads(p.read_text()); data["assertions"] = ["not-an-object"]
        p.write_text(json.dumps(data))
        result = self.validate()
        self.assertEqual(result["decision"], "REJECTED")
        self.assertTrue(any("must be an object" in item for item in result["errors"]))

    def test_duplicate_assertion_ids_are_rejected(self):
        p = self.root / "acceptance-assertions.json"
        data = json.loads(p.read_text())
        data["assertions"].append(dict(data["assertions"][0]))
        p.write_text(json.dumps(data))
        result = self.validate()
        self.assertEqual(result["decision"], "REJECTED")
        self.assertTrue(any("duplicate id" in item for item in result["errors"]))

    def test_non_numeric_provider_job_id_is_rejected(self):
        p = self.root / "execution-manifest.json"
        data = json.loads(p.read_text()); data["job_id"] = "lf-job-000001"
        p.write_text(json.dumps(data))
        result = self.validate()
        self.assertEqual(result["decision"], "REJECTED")
        self.assertTrue(any("job_id must be a positive provider-issued numeric ID" in item for item in result["errors"]))

    def test_mismatched_numeric_artifact_job_id_rejected_even_with_matching_checksums(self):
        artifact = self.root / "runner-attestation.json"
        data = json.loads(artifact.read_text())
        data["job_id"] = self.manifest["job_id"] + 1
        artifact.write_text(json.dumps(data), encoding="utf-8")
        # Test-only fixture: recompute checksums so identity validation, not a hash mismatch,
        # must reject the artifact. No production evidence is produced or modified.
        hashed = [name for name in FILES if name != "sha256-manifest.txt"]
        lines = [f"{hashlib.sha256((self.root / name).read_bytes()).hexdigest()}  {name}" for name in hashed]
        (self.root / "sha256-manifest.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
        result = self.validate()
        self.assertEqual(result["decision"], "REJECTED")
        self.assertIn("runner-attestation.json identity mismatch: job_id", result["errors"])
        self.assertFalse(result["deployment_authorized"])

    def test_duplicate_execution_id_is_rejected(self):
        class DuplicateRegistry(FakeRegistry):
            def is_execution_id_unique(self, execution_id): return False
        self.assertEqual(self.validate(registry=DuplicateRegistry(self.manifest))["decision"], "REJECTED")

    def test_mismatched_runner_identity_is_rejected(self):
        p = self.root / "runner-attestation.json"
        data = json.loads(p.read_text()); data["runner_id"] = "other-runner"
        p.write_text(json.dumps(data))
        self.assertEqual(self.validate()["decision"], "REJECTED")

    def test_modified_log_fails_hash_validation(self):
        (self.root / "raw-execution.log").write_bytes(b"altered")
        self.assertEqual(self.validate()["decision"], "REJECTED")

    def test_expired_package_requires_reexecution(self):
        data = json.loads((self.root / "execution-manifest.json").read_text())
        data["expires_at"] = "2000-01-01T00:00:00Z"
        (self.root / "execution-manifest.json").write_text(json.dumps(data))
        self.assertEqual(self.validate()["decision"], "REJECTED")

    def test_superseded_package_is_invalidated(self):
        data = json.loads((self.root / "execution-manifest.json").read_text())
        data["superseded"] = True
        (self.root / "execution-manifest.json").write_text(json.dumps(data))
        self.assertEqual(self.validate()["decision"], "INVALIDATED")

    def test_authoritatively_revoked_execution_is_invalidated(self):
        class RevokedRegistry(FakeRegistry):
            def is_revoked(self, execution_id): return True
        result = self.validate(registry=RevokedRegistry(self.manifest))
        self.assertEqual(result["decision"], "INVALIDATED")
        self.assertIn("authoritative registry has revoked this execution", result["invalidated"])

    def test_revocation_registry_outage_returns_unknown(self):
        class UnavailableRegistry(FakeRegistry):
            def is_revoked(self, execution_id):
                raise TimeoutError("registry unavailable")
        result = self.validate(registry=UnavailableRegistry(self.manifest))
        self.assertEqual(result["decision"], "UNKNOWN")
        self.assertTrue(any("revocation lookup unavailable" in item for item in result["unknown"]))

    def test_self_review_is_rejected(self):
        p = self.root / "independent-review.json"
        data = json.loads(p.read_text()); data["reviewer_id"] = "build-operator"
        p.write_text(json.dumps(data))
        self.assertEqual(self.validate()["decision"], "REJECTED")

    def test_missing_trust_adapters_returns_unknown(self):
        result = validate_package(self.root, "test")
        self.assertEqual(result["decision"], "UNKNOWN")

    def test_no_release_authorization_is_implicit(self):
        self.assertFalse(self.validate()["deployment_authorized"])


if __name__ == "__main__":
    unittest.main()
