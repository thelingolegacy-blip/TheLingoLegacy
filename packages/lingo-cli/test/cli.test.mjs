import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const entry = resolve("dist/index.js");
function run(args, env = {}) {
  return spawnSync(process.execPath, [entry, ...args], {
    encoding: "utf8",
    env: { ...process.env, ...env }
  });
}
test("help lists both CLI entry points and command surface", () => {
  const r = run(["help"]);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /liquidators/);
  assert.match(r.stdout, /release/);
});
test("release gate fails closed without explicit approvals", () => {
  const r = run(["release"], { G02_ACCEPTED: "", LINGO_RELEASE_AUTHORIZED: "", ROLLBACK_VERIFIED: "" });
  assert.equal(r.status, 2);
  assert.match(r.stdout, /RELEASE: BLOCKED/);
});
test("liquidators diagnostics never claim an unconfigured runtime is connected", () => {
  const r = run(["liquidators"], { LINGO_LIQUIDATORS_URL: "", LINGO_LIQUIDATORS_TOKEN: "" });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Runtime connection: NOT VERIFIED/);
  assert.match(r.stdout, /Bots, workers, hosts, supervisors/i);
});
