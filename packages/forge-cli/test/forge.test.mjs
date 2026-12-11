import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const cli = path.join(root, "packages/forge-cli/bin/forge.mjs");

test("status reports protected mode and G02 hold", () => {
  const result = spawnSync(process.execPath, [cli, "status"], { cwd: root, encoding: "utf8" });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /G02=HOLD/);
  assert.match(result.stdout, /production=BLOCKED/);
});

test("G02 verification fails closed when evidence is absent", () => {
  const dir = ".forge/test-artifacts-empty";
  const result = spawnSync(process.execPath, [cli, "verify", "--gate", "G02", "--artifacts-dir", dir], { cwd: root, encoding: "utf8" });
  assert.equal(result.status, 1);
  assert.match(result.stdout, /Decision: BLOCKED/);
  assert.match(result.stderr, /cannot grant clearance/);
});
