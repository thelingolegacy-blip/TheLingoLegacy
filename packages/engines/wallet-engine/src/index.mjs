export const ENGINE = Object.freeze({
  "engineId": "wallet",
  "package": "@lingo/wallet-engine",
  "state": "staged",
  "enabled": false,
  "production": false,
  "realMoney": false,
  "rule": "Shared engine target; consumers must not independently reimplement authoritative shared logic."
});

export function getEngineState() {
  return { ...ENGINE, enabled: false, production: false };
}

export function assertDisabled() {
  if (ENGINE.enabled || ENGINE.production) {
    throw new Error(ENGINE.engineId + " must remain staged and disabled");
  }
  return true;
}

export function previewLedger(entry = {}) {
  const blocked = ["deposit", "withdrawal", "lend", "payment", "mainnet", "cashout"];
  const kind = String(entry.kind || "preview").toLowerCase();
  if (blocked.includes(kind)) return { ok: false, code: "REAL_MONEY_BLOCKED", kind };
  return { ok: true, simulation: true, cashValue: false, kind, amount: Number(entry.amount || 0) };
}
