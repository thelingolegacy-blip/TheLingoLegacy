import json
import unittest
from pathlib import Path

from ops.dispatch.contract import ContractError, validate_job

EXAMPLES = Path(__file__).resolve().parents[1] / "examples"


class DispatchExampleTests(unittest.TestCase):
    def load(self, name):
        return json.loads((EXAMPLES / name).read_text(encoding="utf-8"))

    def test_preview_registry_validation_example_is_valid(self):
        validate_job(self.load("preview-registry-validation.json"))

    def test_production_release_example_is_rejected(self):
        with self.assertRaisesRegex(ContractError, "production jobs require a separate release authorization path"):
            validate_job(self.load("production-release-denied.json"))


if __name__ == "__main__":
    unittest.main()
