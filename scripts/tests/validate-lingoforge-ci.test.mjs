import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

test("LINGOforge manifest validator accepts the canonical protected G02 manifest", () => {
  const result = spawnSync(process.execPath, ["scripts/validate-lingoforge-ci.mjs", "--manifest-only"], {
    cwd: process.cwd(),
    encoding: "utf8"
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /\[BOUNDARY\]\[PASS\]/);
  assert.match(result.stdout, /"canonical_gates_preserved":true/);
  assert.match(result.stdout, /"production_authorized":false/);
});
