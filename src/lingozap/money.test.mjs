import test from "node:test";
import assert from "node:assert/strict";
import {
  assertBalancedByAsset,
  assertSafeIntegerAmount,
  convertMinorUnitsToSats,
  formatMinorUnits,
  parseMinorUnits,
  totalsByAsset,
} from "./money.mjs";

test("parses fiat cents and bitcoin satoshis without floating point", () => {
  assert.equal(parseMinorUnits("12.34", 2), 1234);
  assert.equal(parseMinorUnits("0.00000001", 8), 1);
  assert.equal(parseMinorUnits("-0.05", 2), -5);
});

test("rejects ambiguous, imprecise, and unsafe amounts", () => {
  for (const value of [12.34, " 1.00", "1e2", "01.00", "1.001", ""]) {
    assert.throws(() => parseMinorUnits(value, 2));
  }
  assert.throws(() => assertSafeIntegerAmount(Number.MAX_SAFE_INTEGER + 1));
});

test("formats integer units deterministically", () => {
  assert.equal(formatMinorUnits(1234, 2), "12.34");
  assert.equal(formatMinorUnits(-1, 8), "-0.00000001");
  assert.equal(formatMinorUnits(42, 0), "42");
});

test("balances journal lines independently for each asset", () => {
  const entries = [
    { assetCode: "USD", amount: 1250 },
    { assetCode: "USD", amount: -1250 },
    { assetCode: "BTC", amount: 900 },
    { assetCode: "BTC", amount: -900 },
  ];
  assert.equal(assertBalancedByAsset(entries), true);
  assert.deepEqual([...totalsByAsset(entries)].map(([asset, total]) => [asset, total.toString()]), [
    ["USD", "0"], ["BTC", "0"],
  ]);
});

test("rejects cross-asset balancing even when the grand total is zero", () => {
  assert.throws(
    () => assertBalancedByAsset([
      { assetCode: "USD", amount: 100 },
      { assetCode: "BTC", amount: -100 },
    ]),
    error => error.code === "UNBALANCED_JOURNAL",
  );
});

test("uses integer rational arithmetic for simulated conversion fixtures", () => {
  assert.equal(convertMinorUnitsToSats(2500, 400, 1), 1_000_000);
  assert.equal(convertMinorUnitsToSats(1, 1, 3), 0);
  assert.throws(() => convertMinorUnitsToSats(1, 1, 0));
});
