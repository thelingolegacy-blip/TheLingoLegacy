import base64
import hashlib
import shutil
import subprocess
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

from ops.recovery import g02_acceptance as g02

SHA = "a" * 40
REPO = "thelingolegacy-blip/TheLingoLegacy"
BRANCH = "recovery/g02-unified-gate-clean-20261219"


def make_signed_manifest(root: Path, run_id: int, attempt: int, job_id: int,
                         logs_hash: str, artifact_id: int, artifact_hash: str,
                         verifier: str, key: Path):
    manifest = {
        "schema_version": "lingo.g02-verification.v1",
        "verifier_identity": verifier,
        "verified_at_utc": "2026-12-19T12:00:00Z",
        "status": "PASS", "run_id": run_id, "run_attempt": attempt,
        "job_id": job_id, "run_number": run_id - 99, "workflow_id": 44, "commit_sha": SHA, "logs_sha256": logs_hash,
        "runner": {"runner_id": 77, "name": "lingo-legacy-g02", "group": "lingo-g02",
                   "labels": ["lingo-g02", "linux", "self-hosted", "x64"], "environment_fingerprint": "f" * 64},
        "sentinel_exit_code": 0,
        "artifacts": [{"artifact_id": artifact_id, "sha256": artifact_hash}],
    }
    data = g02.canonical_json(manifest)
    data_path, sig_path = root / f"m-{run_id}.json", root / f"m-{run_id}.sig"
    data_path.write_bytes(data)
    subprocess.run(["openssl", "dgst", "-sha256", "-sign", str(key), "-out", str(sig_path), str(data_path)], check=True)
    return manifest, base64.b64encode(sig_path.read_bytes()).decode()


class G02AcceptanceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if not shutil.which("openssl"):
            raise unittest.SkipTest("OpenSSL is required for signed-manifest tests")

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.private_key, self.public_key = self.root / "private.pem", self.root / "public.pem"
        subprocess.run(["openssl", "genpkey", "-algorithm", "RSA", "-pkeyopt", "rsa_keygen_bits:2048", "-out", str(self.private_key)], check=True, capture_output=True)
        subprocess.run(["openssl", "pkey", "-in", str(self.private_key), "-pubout", "-out", str(self.public_key)], check=True, capture_output=True)

    def tearDown(self): self.tmp.cleanup()

    def record(self, run_id=100, attempt=1, job_id=200, start=0, previous=None):
        import zipfile
        log = self.root / f"logs-{run_id}.zip"
        artifact = self.root / f"artifact-{run_id}.zip"
        for path, name in ((log, "runner.log"), (artifact, "evidence.json")):
            with zipfile.ZipFile(path, "w") as zf: zf.writestr(name, f"run={run_id};{name}")
        log_hash, artifact_hash = hashlib.sha256(log.read_bytes()).hexdigest(), hashlib.sha256(artifact.read_bytes()).hexdigest()
        manifest, signature = make_signed_manifest(self.root, run_id, attempt, job_id, log_hash, run_id + 500, artifact_hash, "independent-auditor", self.private_key)
        t0 = datetime(2026, 12, 19, 12, 0, tzinfo=timezone.utc) + timedelta(minutes=start * 10)
        t1 = t0 + timedelta(minutes=2)
        return {
            "sequence": {"sequence_id": "g02-seq-001", "position": start + 1, "previous_run_id": previous},
            "source": {"repository": REPO, "branch": BRANCH, "commit_sha": SHA},
            "run": {"run_id": run_id, "run_attempt": attempt, "run_number": run_id - 99, "workflow_id": 44, "job_id": job_id, "head_sha": SHA,
                    "status": "completed", "conclusion": "success", "started_at_utc": t0.isoformat(), "completed_at_utc": t1.isoformat()},
            "runner": {"id": 77, "name": "lingo-legacy-g02", "group": "lingo-g02",
                       "labels": ["self-hosted", "linux", "x64", "lingo-g02"], "environment_fingerprint": "f" * 64},
            "execution": {"steps": [{"name": "sentinel", "status": "completed", "conclusion": "success"}],
                          "sentinel_exit_code": 0, "sentinel_output_reference": f"run:{run_id}:sentinel"},
            "downloads": {"logs_path": str(log), "logs_sha256": log_hash, "logs_source_reference": f"run:{run_id}:logs",
                          "artifacts": [{"artifact_id": run_id + 500, "name": "evidence.zip", "path": str(artifact),
                                         "sha256": artifact_hash, "run_id": run_id, "run_attempt": attempt,
                                         "commit_sha": SHA, "source_reference": f"run:{run_id}:artifact"}]},
            "verification": {"producer_identity": "collector-agent", "verifier_identity": "independent-auditor",
                             "manifest": manifest, "signature_base64": signature,
                             "manifest_reference": f"audit:{run_id}"},
        }

    def good_sequence(self):
        return [self.record(100, start=0), self.record(101, start=1, previous=100),
                self.record(102, start=2, previous=101)]

    def evaluate(self, records):
        return g02.evaluate_sequence(records, SHA, REPO, BRANCH, "independent-auditor", self.public_key, "g02-seq-001")

    def test_three_consecutive_independently_signed_runs_pass(self):
        report = self.evaluate(self.good_sequence())
        self.assertEqual(report["status"], "PASS")
        self.assertFalse(report["production_release_authorized"])
        self.assertEqual(len(report["evidence_index"]), 3)

    def test_missing_run_blocks(self):
        self.assertEqual(self.evaluate(self.good_sequence()[:2])["status"], "BLOCKED")

    def test_duplicate_run_identity_blocks(self):
        records = self.good_sequence(); records[1] = records[0]
        self.assertEqual(self.evaluate(records)["status"], "BLOCKED")

    def test_missing_previous_link_blocks(self):
        records = self.good_sequence(); records[2]["sequence"]["previous_run_id"] = 100
        self.assertEqual(self.evaluate(records)["status"], "BLOCKED")

    def test_nonconsecutive_timestamps_block(self):
        records = self.good_sequence(); records[2]["run"]["started_at_utc"] = records[1]["run"]["started_at_utc"]
        self.assertEqual(self.evaluate(records)["status"], "BLOCKED")

    def test_source_sha_substitution_blocks(self):
        records = self.good_sequence(); records[1]["source"]["commit_sha"] = "b" * 40
        self.assertEqual(self.evaluate(records)["status"], "BLOCKED")

    def test_corrupted_downloaded_log_bytes_fail(self):
        records = self.good_sequence(); Path(records[1]["downloads"]["logs_path"]).write_bytes(b"tampered")
        report = self.evaluate(records)
        self.assertEqual(report["runs"][1]["status"], "FAIL")
        self.assertIn("workflow log SHA-256 does not match downloaded bytes", report["runs"][1]["errors"])

    def test_corrupted_artifact_bytes_fail(self):
        records = self.good_sequence(); Path(records[0]["downloads"]["artifacts"][0]["path"]).write_bytes(b"tampered")
        self.assertEqual(self.evaluate(records)["runs"][0]["status"], "FAIL")

    def test_artifact_from_other_run_fails_correlation(self):
        records = self.good_sequence(); records[0]["downloads"]["artifacts"][0]["run_id"] = 999
        self.assertEqual(self.evaluate(records)["runs"][0]["status"], "FAIL")

    def test_wrong_runner_identity_fails(self):
        records = self.good_sequence(); records[1]["runner"]["name"] = "ubuntu-latest"
        self.assertEqual(self.evaluate(records)["runs"][1]["status"], "FAIL")

    def test_runner_fingerprint_change_blocks_sequence(self):
        records = self.good_sequence(); records[2]["runner"]["environment_fingerprint"] = "e" * 64
        self.assertEqual(self.evaluate(records)["status"], "BLOCKED")

    def test_failed_remote_run_fails(self):
        records = self.good_sequence(); records[1]["run"]["conclusion"] = "failure"
        self.assertEqual(self.evaluate(records)["runs"][1]["status"], "FAIL")

    def test_missing_log_blocks_run(self):
        records = self.good_sequence(); records[0]["downloads"]["logs_path"] = str(self.root / "absent")
        self.assertEqual(self.evaluate(records)["runs"][0]["status"], "FAIL")

    def test_wrong_verifier_identity_fails(self):
        records = self.good_sequence(); records[0]["verification"]["verifier_identity"] = "collector-agent"
        self.assertEqual(self.evaluate(records)["runs"][0]["status"], "FAIL")

    def test_signature_tampering_fails(self):
        records = self.good_sequence(); records[0]["verification"]["manifest"]["status"] = "FAIL"
        self.assertEqual(self.evaluate(records)["runs"][0]["status"], "FAIL")

    def test_bad_manifest_signature_fails(self):
        records = self.good_sequence(); records[0]["verification"]["signature_base64"] = base64.b64encode(b"bad").decode()
        self.assertEqual(self.evaluate(records)["runs"][0]["status"], "FAIL")

    def test_manifest_artifact_hash_substitution_fails(self):
        records = self.good_sequence(); records[0]["verification"]["manifest"]["artifacts"][0]["sha256"] = "0" * 64
        self.assertEqual(self.evaluate(records)["runs"][0]["status"], "FAIL")

    def test_environment_hash_must_be_valid(self):
        records = self.good_sequence(); records[0]["runner"]["environment_fingerprint"] = "not-a-hash"
        self.assertEqual(self.evaluate(records)["runs"][0]["status"], "FAIL")

    def test_intervening_workflow_run_number_blocks(self):
        records = self.good_sequence(); records[2]["run"]["run_number"] = 105
        self.assertEqual(self.evaluate(records)["status"], "BLOCKED")

    def test_different_workflows_block_sequence(self):
        records = self.good_sequence(); records[2]["run"]["workflow_id"] = 45
        self.assertEqual(self.evaluate(records)["status"], "BLOCKED")

    def test_rerun_attempt_is_not_a_fresh_execution(self):
        records = self.good_sequence(); records[1]["run"]["run_attempt"] = 2
        self.assertEqual(self.evaluate(records)["runs"][1]["status"], "FAIL")

    def test_only_exactly_three_runs_are_allowed(self):
        records = self.good_sequence() + [self.record(103, start=3, previous=102)]
        self.assertEqual(self.evaluate(records)["status"], "BLOCKED")


if __name__ == "__main__": unittest.main()
