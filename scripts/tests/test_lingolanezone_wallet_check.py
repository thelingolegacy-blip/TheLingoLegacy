import json
import tempfile
import unittest
from pathlib import Path

from scripts.lingolanezone_wallet_check import verify_journal


def tx(tx_id, key, postings, action="issue"):
    return {
        "id": tx_id,
        "idempotencyKey": key,
        "action": action,
        "unit": "LINGO_COIN_VIRTUAL",
        "postings": postings,
    }


class WalletJournalCheck(unittest.TestCase):
    def test_balanced_journal_reconciles(self):
        journal = [
            tx("ltx-000001", "k1", [
                {"account": "acct-treasury", "amount": -10, "unit": "LINGO_COIN_VIRTUAL"},
                {"account": "acct-resident-a", "amount": 10, "unit": "LINGO_COIN_VIRTUAL"},
            ])
        ]
        result = verify_journal(journal)
        self.assertTrue(result["ok"])
        self.assertEqual(result["trialBalance"], 0)
        self.assertEqual(result["balances"]["acct-resident-a"], 10)

    def test_unbalanced_journal_fails(self):
        journal = [
            tx("ltx-000001", "k1", [
                {"account": "acct-treasury", "amount": -10, "unit": "LINGO_COIN_VIRTUAL"},
                {"account": "acct-resident-a", "amount": 9, "unit": "LINGO_COIN_VIRTUAL"},
            ])
        ]
        self.assertEqual(verify_journal(journal)["reason"], "unbalanced-postings")

    def test_duplicate_idempotency_fails(self):
        postings = [
            {"account": "acct-treasury", "amount": -4, "unit": "LINGO_COIN_VIRTUAL"},
            {"account": "acct-resident-a", "amount": 4, "unit": "LINGO_COIN_VIRTUAL"},
        ]
        journal = [tx("ltx-000001", "same", postings), tx("ltx-000002", "same", postings)]
        self.assertEqual(verify_journal(journal)["reason"], "duplicate-or-missing-idempotency-key")

    def test_blocked_action_fails_closed(self):
        journal = [
            tx("ltx-000001", "k1", [
                {"account": "acct-treasury", "amount": -1, "unit": "LINGO_COIN_VIRTUAL"},
                {"account": "acct-resident-a", "amount": 1, "unit": "LINGO_COIN_VIRTUAL"},
            ], action="deposit")
        ]
        self.assertEqual(verify_journal(journal)["reason"], "blocked-action-in-journal")

    def test_cli_reads_journal_file(self):
        from scripts.lingolanezone_wallet_check import main
        journal = [
            tx("ltx-000001", "k1", [
                {"account": "acct-treasury", "amount": -2, "unit": "LINGO_COIN_VIRTUAL"},
                {"account": "acct-resident-a", "amount": 2, "unit": "LINGO_COIN_VIRTUAL"},
            ])
        ]
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "journal.json"
            path.write_text(json.dumps(journal))
            self.assertEqual(main(["check", str(path)]), 0)


if __name__ == "__main__":
    unittest.main()
