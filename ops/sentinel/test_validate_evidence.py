"""Unit tests for the fail-closed SENTINEL evidence validator."""
import hashlib
import tempfile
import unittest
from pathlib import Path
from validate_evidence import validate


class EvidenceValidatorTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        (self.root / "run.log").write_text("sentinel test log\n", encoding="utf-8")
        digest = "sha256:" + hashlib.sha256((self.root / "run.log").read_bytes()).hexdigest()
        self.manifest = {
            "manifest_version": "1.0.0",
            "evidence_id": "evidence-test-0001",
            "evidence_mode": "TEST",
            "environment": "test",
            "subject": {"kind": "worker", "id": "worker-test", "name": "fixture"},
            "source": {"repository": "owner/repo", "commit_sha": "a" * 40},
            "execution": {
                "platform": "LINGOforge", "execution_id": "exec-test",
                "worker_id": "worker-test", "worker_name": "isolated-test",
                "runner_group": "test-isolated",
                "image_digest": "sha256:" + "b" * 64,
                "started_at": "2026-12-16T10:00:00Z",
                "completed_at": "2026-12-16T10:01:00Z",
                "status": "completed", "conclusion": "success",
                "steps": [{"name": "sentinel", "status": "success",
                           "started_at": "2026-12-16T10:00:10Z",
                           "completed_at": "2026-12-16T10:00:50Z"}],
                "sentinel_exit_code": 0
            },
            "artifacts": [{"artifact_id": "log-1", "kind": "raw_log",
                           "uri": "run.log", "digest": digest}],
            "assertions": [{"assertion_id": "TEST-001", "result": "PASS",
                            "evidence_refs": ["log-1"]}],
            "review": {"reviewer_ref": "independent-reviewer",
                       "independent": True, "decision": "ACCEPT",
                       "reviewed_at": "2026-12-16T10:02:00Z"}
        }

    def tearDown(self):
        self.tmp.cleanup()

    def test_valid_test_packet_passes_non_live_validation(self):
        self.assertEqual(validate(self.manifest, self.root), [])

    def test_simulated_or_test_packet_cannot_pass_live_gate(self):
        errors = validate(self.manifest, self.root, require_live=True)
        self.assertIn("live gate requires evidence_mode=LIVE", errors)

    def test_unpinned_or_missing_runner_fails(self):
        self.manifest["execution"]["worker_id"] = ""
        self.manifest["execution"]["image_digest"] = "latest"
        errors = validate(self.manifest, self.root)
        self.assertTrue(any("worker_id" in e for e in errors))
        self.assertTrue(any("image_digest" in e for e in errors))

    def test_digest_mismatch_fails(self):
        self.manifest["artifacts"][0]["digest"] = "sha256:" + "0" * 64
        self.assertTrue(any("digest mismatch" in e for e in validate(self.manifest, self.root)))

    def test_non_independent_review_fails(self):
        self.manifest["review"]["independent"] = False
        self.assertTrue(any("independent" in e for e in validate(self.manifest, self.root)))


if __name__ == "__main__":
    unittest.main()
