import test from "node:test";
import assert from "node:assert/strict";
import { ENGINE, getEngineState, assertDisabled } from "../src/index.mjs";
import manifest from "../engine.json" with { type: "json" };

test("analytics engine stays staged, disabled, and non-production", () => {
  assert.equal(ENGINE.engineId, "analytics");
  assert.equal(ENGINE.package, "@lingo/analytics-engine");
  assert.equal(ENGINE.enabled, false);
  assert.equal(ENGINE.production, false);
  assert.equal(ENGINE.realMoney, false);
  assert.equal(getEngineState().enabled, false);
  assert.equal(assertDisabled(), true);
  assert.equal(manifest.enabled, false);
  assert.equal(manifest.state, "staged");
});
