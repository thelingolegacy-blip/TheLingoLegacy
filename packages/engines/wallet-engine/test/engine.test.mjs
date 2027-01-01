import test from "node:test";
import assert from "node:assert/strict";
import { ENGINE, getEngineState, assertDisabled } from "../src/index.mjs";
import manifest from "../engine.json" with { type: "json" };

test("wallet engine stays staged, disabled, and non-production", () => {
  assert.equal(ENGINE.engineId, "wallet");
  assert.equal(ENGINE.package, "@lingo/wallet-engine");
  assert.equal(ENGINE.enabled, false);
  assert.equal(ENGINE.production, false);
  assert.equal(ENGINE.realMoney, false);
  assert.equal(getEngineState().enabled, false);
  assert.equal(assertDisabled(), true);
  assert.equal(manifest.enabled, false);
  assert.equal(manifest.state, "staged");
});

test("wallet engine blocks real-money operations", async () => {
  const { previewLedger } = await import("../src/index.mjs");
  for (const kind of ["deposit", "withdrawal", "lend", "payment", "mainnet", "cashout"]) {
    assert.equal(previewLedger({ kind, amount: 10 }).code, "REAL_MONEY_BLOCKED");
  }
  assert.equal(previewLedger({ kind: "preview", amount: 5 }).simulation, true);
});
