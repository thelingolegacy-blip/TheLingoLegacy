import test from "node:test";
import assert from "node:assert/strict";
import { loadPortfolioBaseline, validatePortfolioBaseline } from "../load-lingo-portfolio-baseline.mjs";

test("loads the canonical baseline as read-only and fail-closed", async () => {
  const baseline = await loadPortfolioBaseline();
  const result = validatePortfolioBaseline(baseline);
  assert.equal(result.valid, true);
  assert.equal(result.productionAuthorized, false);
  assert.equal(baseline.currentControls.activeHold, "G02");
  assert.equal(baseline.governance.releasePosture, "FAIL_CLOSED");
});

test("rejects any baseline that claims production authorization", async () => {
  const baseline = await loadPortfolioBaseline();
  const unsafe = structuredClone(baseline);
  unsafe.governance.productionAuthorized = true;
  assert.throws(() => validatePortfolioBaseline(unsafe), /Production authorization must remain false/);
});

test("rejects an attempted G02 clearance in the baseline", async () => {
  const baseline = await loadPortfolioBaseline();
  const unsafe = structuredClone(baseline);
  unsafe.currentControls.gates.find((gate) => gate.id === "G02").status = "PASS";
  assert.throws(() => validatePortfolioBaseline(unsafe), /G02 must remain HOLD/);
});
