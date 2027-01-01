import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
const registry = JSON.parse(readFileSync(path.join(root, "infrastructure/registry/engines.json"), "utf8"));

test("declared shared engines exist, match registry contracts, and stay disabled", async () => {
  assert.equal(registry.packages.length, 12);
  for (const pkg of registry.packages) {
    const dir = path.join(root, pkg.path);
    assert.equal(existsSync(dir), true, pkg.path);
    const manifest = JSON.parse(readFileSync(path.join(dir, "engine.json"), "utf8"));
    const packageJson = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8"));
    assert.equal(packageJson.name, pkg.package);
    assert.equal(manifest.engineId, pkg.id);
    assert.equal(manifest.package, pkg.package);
    assert.equal(manifest.enabled, false);
    assert.equal(manifest.production, false);
    assert.equal(manifest.realMoney, false);
    assert.equal(manifest.state, "staged");
    const engine = await import(path.join(dir, "src/index.mjs"));
    assert.equal(engine.ENGINE.enabled, false);
    assert.equal(engine.assertDisabled(), true);
  }
});
