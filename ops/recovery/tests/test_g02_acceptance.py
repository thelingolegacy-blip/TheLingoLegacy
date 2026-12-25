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
                         verifier: str, key: Path, source, sequence, run_window, execution):
    manifest = {
        "schema_version": "lingo.g02-verification.v2",
        "evidence_mode": "TEST", "source": source, "sequence": sequence, "run_window": run_window,
        "execution": execution,
        "verifier_identity": verifier,
        "verified_at_utc": "2026-12-19T13:00:00Z",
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


class ArchiveIntegrityTests(unittest.TestCase):
    def test_corrupt_second_member_is_rejected(self):
        import io
        import zipfile

        buffer = io.BytesIO()
        with zipfile.ZipFile(buffer, "w") as archive:
            archive.writestr("first", b"valid", compress_type=zipfile.ZIP_DEFLATED)
            archive.writestr("second", b"original")
        raw = buffer.getvalue()
        self.assertTrue(g02._nonempty_zip(raw))
        self.assertFalse(g02._nonempty_zip(raw.replace(b"original", b"tampered", 1)))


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

    def record(self, run_id=100, attempt=1, job_id=None, start=0, previous=None):
        import copy
        import zipfile
        job_id = run_id + 100 if job_id is None else job_id
        log = self.root / f"logs-{run_id}.zip"
        artifact = self.root / f"artifact-{run_id}.zip"
        for path, name in ((log, "runner.log"), (artifact, "evidence.json")):
            with zipfile.ZipFile(path, "w") as zf: zf.writestr(name, f"run={run_id};{name}")
        log_hash, artifact_hash = hashlib.sha256(log.read_bytes()).hexdigest(), hashlib.sha256(artifact.read_bytes()).hexdigest()
        t0 = datetime(2026, 12, 19, 12, 0, tzinfo=timezone.utc) + timedelta(minutes=start * 10)
        t1 = t0 + timedelta(minutes=2)
        source = {"repository": REPO, "branch": BRANCH, "commit_sha": SHA}
        sequence = {"sequence_id": "g02-seq-001", "position": start + 1, "previous_run_id": previous}
        run_window = {"started_at_utc": t0.isoformat(), "completed_at_utc": t1.isoformat()}
        execution = {"steps": [{"name": "sentinel", "status": "completed", "conclusion": "success"}],
                     "sentinel_exit_code": 0, "sentinel_output_reference": f"run:{run_id}:sentinel"}
        manifest, signature = make_signed_manifest(self.root, run_id, attempt, job_id, log_hash,
            run_id + 500, artifact_hash, "independent-auditor", self.private_key, source.copy(),
            sequence.copy(), run_window, copy.deepcopy(execution))
        return {
            "evidence_mode": "TEST",
            "sequence": sequence,
            "source": source,
            "run": {"run_id": run_id, "run_attempt": attempt, "run_number": run_id - 99, "workflow_id": 44, "job_id": job_id, "head_sha": SHA,
                    "status": "completed", "conclusion": "success", "started_at_utc": t0.isoformat(), "completed_at_utc": t1.isoformat()},
            "runner": {"id": 77, "name": "lingo-legacy-g02", "group": "lingo-g02",
                       "labels": ["self-hosted", "linux", "x64", "lingo-g02"], "environment_fingerprint": "f" * 64},
            "execution": execution,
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
        return g02.evaluate_sequence(records, SHA, REPO, BRANCH, "independent-auditor", self.public_key, "g02-seq-001", "TEST")

    def test_three_consecutive_independently_signed_test_runs_pass_only_in_test_mode(self):
        report = self.evaluate(self.good_sequence())
        self.assertEqual(report["status"], "TEST_PASS")
        self.assertFalse(report["live_evidence_eligible"])
        self.assertFalse(report["production_release_authorized"])
        self.assertEqual(len(report["evidence_index"]), 3)

    def test_test_records_cannot_qualify_for_live_evidence(self):
        report = g02.evaluate_sequence(self.good_sequence(), SHA, REPO, BRANCH,
             "independent-auditor", self.public_key, "g02-seq-001")
        self.assertEqual(report["status"], "BLOCKED")
        self.assertFalse(report["live_evidence_eligible"])

    def test_relabeling_unsigned_mode_cannot_qualify_test_signature(self):
        records = self.good_sequence()
        for record in records:
            record["evidence_mode"] = "LIVE"
        report = g02.evaluate_sequence(records, SHA, REPO, BRANCH,
             "independent-auditor", self.public_key, "g02-seq-001")
        self.assertEqual(report["status"], "BLOCKED")
        self.assertIn("signed manifest LIVE/TEST mode mismatch", report["runs"][0]["errors"])

    def test_missing_mode_blocks(self):
        records = self.good_sequence(); del records[0]["evidence_mode"]
        self.assertEqual(self.evaluate(records)["status"], "BLOCKED")

    def test_malformed_step_records_block(self):
        records = self.good_sequence(); records[0]["execution"]["steps"] = ["not a step"]
        self.assertEqual(self.evaluate(records)["status"], "BLOCKED")

    def test_nameless_step_blocks(self):
        records = self.good_sequence(); del records[0]["execution"]["steps"][0]["name"]
        self.assertEqual(self.evaluate(records)["status"], "BLOCKED")

    def test_non_object_record_blocks_without_exception(self):
        records = self.good_sequence(); records[0] = None
        self.assertEqual(self.evaluate(records)["status"], "BLOCKED")

    def test_malformed_labels_block_without_exception(self):
        records = self.good_sequence(); records[0]["runner"]["labels"] = [{}]
        self.assertEqual(self.evaluate(records)["status"], "BLOCKED")

    def test_boolean_identifier_is_not_integer(self):
        records = self.good_sequence(); records[0]["run"]["job_id"] = True
        self.assertEqual(self.evaluate(records)["status"], "BLOCKED")

    def test_signed_source_cannot_be_rebound_to_another_branch(self):
        records = self.good_sequence()
        for r in records: r["source"]["branch"] = "different-branch"
        report = g02.evaluate_sequence(records, SHA, REPO, "different-branch",
            "independent-auditor", self.public_key, "g02-seq-001", "TEST")
        self.assertEqual(report["status"], "BLOCKED")
        self.assertIn("signed manifest source or sequence scope mismatch", report["runs"][0]["errors"])

    def test_signed_sequence_cannot_be_rebound(self):
        records = self.good_sequence()
        for r in records: r["sequence"]["sequence_id"] = "different-sequence"
        report = g02.evaluate_sequence(records, SHA, REPO, BRANCH,
             "independent-auditor", self.public_key, "different-sequence", "TEST")
        self.assertEqual(report["status"], "BLOCKED")
        self.assertIn("signed manifest source or sequence scope mismatch", report["runs"][0]["errors"])

    def test_unsigned_timestamp_change_blocks(self):
        records = self.good_sequence()
        records[0]["run"]["started_at_utc"] = "2026-12-19T11:59:00Z"
        report = self.evaluate(records)
        self.assertEqual(report["status"], "BLOCKED")
        self.assertIn("signed manifest execution time window mismatch", report["runs"][0]["errors"])

    def test_unsigned_step_substitution_blocks(self):
        records = self.good_sequence()
        records[0]["execution"]["steps"][0]["name"] = "different step"
        report = self.evaluate(records)
        self.assertEqual(report["status"], "BLOCKED")
        self.assertIn("signed manifest execution step or sentinel evidence mismatch", report["runs"][0]["errors"])

    def test_invalid_archives_block_even_when_signed_hash_matches(self):
        records = self.good_sequence()
        record = records[0]
        path = Path(record["downloads"]["logs_path"])
        path.write_bytes(b"not a ZIP")
        digest = g02.sha256_bytes(path.read_bytes())
        record["downloads"]["logs_sha256"] = digest
        manifest = record["verification"]["manifest"]
        manifest["logs_sha256"] = digest
        data, signature = self.root / "resign.json", self.root / "resign.sig"
        data.write_bytes(g02.canonical_json(manifest))
        subprocess.run(["openssl", "dgst", "-sha256", "-sign", str(self.private_key),
                         "-out", str(signature), str(data)], check=True)
        record["verification"]["signature_base64"] = base64.b64encode(signature.read_bytes()).decode()
        report = self.evaluate(records)
        self.assertEqual(report["status"], "BLOCKED")
        self.assertIn("workflow log archive is invalid or contains no nonempty file", report["runs"][0]["errors"])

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
