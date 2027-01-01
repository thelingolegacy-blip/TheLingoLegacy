"""Verify a LingoLaneZone virtual-coin journal. Non-production checker only."""
from __future__ import annotations

import json
import sys
from pathlib import Path

UNIT = "LINGO_COIN_VIRTUAL"
BLOCKED = {
    "payment", "cash-out", "cashout", "transfer-out", "gift-card", "redeem",
    "redeemable-reward", "wager", "wagering", "deposit", "withdrawal", "withdraw",
    "lending", "lend", "credit", "mainnet", "on-chain", "onchain",
}


def verify_journal(entries):
    if not isinstance(entries, list):
        return {"ok": False, "reason": "journal-must-be-a-list"}
    seen_ids = set()
    seen_keys = set()
    balances = {}
    for entry in entries:
        tx_id = entry.get("id")
        key = entry.get("idempotencyKey")
        action = entry.get("action")
        postings = entry.get("postings") or []
        if not tx_id or tx_id in seen_ids:
            return {"ok": False, "reason": "duplicate-or-missing-id"}
        if not key or key in seen_keys:
            return {"ok": False, "reason": "duplicate-or-missing-idempotency-key"}
        if action in BLOCKED:
            return {"ok": False, "reason": "blocked-action-in-journal"}
        if entry.get("unit") != UNIT:
            return {"ok": False, "reason": "unit-mismatch"}
        total = 0
        for posting in postings:
            amount = posting.get("amount")
            if not isinstance(amount, int) or amount == 0:
                return {"ok": False, "reason": "invalid-amount"}
            if posting.get("unit") != UNIT:
                return {"ok": False, "reason": "posting-unit-mismatch"}
            account = posting.get("account")
            balances[account] = balances.get(account, 0) + amount
            total += amount
        if total != 0:
            return {"ok": False, "reason": "unbalanced-postings"}
        seen_ids.add(tx_id)
        seen_keys.add(key)
    trial = sum(balances.values())
    return {"ok": trial == 0, "reason": "reconciled" if trial == 0 else "trial-balance-nonzero", "trialBalance": trial, "balances": balances}


def main(argv):
    if len(argv) != 2:
        print("usage: lingolanezone_wallet_check.py JOURNAL.json", file=sys.stderr)
        return 2
    payload = json.loads(Path(argv[1]).read_text())
    result = verify_journal(payload)
    print(json.dumps(result))
    return 0 if result.get("ok") else 1


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
