import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const safety = JSON.parse(readFileSync(new URL("../../config/monetization/safety-os.json", import.meta.url), "utf8"));
const store = readFileSync(new URL("../../studio-sites/games/doughboys-oasis-store.html", import.meta.url), "utf8");
const worker = readFileSync(new URL("../../worker.js", import.meta.url), "utf8");

test("finance surfaces remain simulation-only", () => {
  assert.equal(safety.livePayments, false);
  assert.equal(safety.liveBackendWrites, false);
  assert.match(store, /SIMULATED BANK/);
  assert.match(store, /does not connect to financial institutions, accept deposits, issue credit or enable withdrawals/);
  assert.match(store, /No real payment was made/);
  assert.doesNotMatch(store, /stripe\.com|checkout\.stripe\.com|mainnet|withdraw funds/i);
  assert.match(worker, /stripe:\s*false/);
});
