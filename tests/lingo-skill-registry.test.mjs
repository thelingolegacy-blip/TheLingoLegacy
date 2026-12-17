import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(fs.readFileSync(path.join(root, "skills/lingo/catalog.json"), "utf8"));

test("catalog contains 61 unique skills with matching standalone paths", () => {
  assert.equal(catalog.skills.length, 61);
  assert.equal(new Set(catalog.skills.map(skill => skill.name)).size, 61);
  for (const skill of catalog.skills) assert.equal(skill.path, `skills/lingo/${skill.name}/SKILL.md`);
});
test("Core is canonical and runtime is not falsely marked installed", () => {
  assert.equal(catalog.canonical_home, "thelingolegacy-blip/TheLingoLegacy");
  assert.equal(catalog.scope.runtime_installation, "NOT_INSTALLED");
});
test("gate protections remain fail-closed", () => {
  assert.equal(catalog.authority.gates.G02, "FAIL_UNVERIFIED_HOLD");
  for (const gate of ["G03", "G04", "G05"]) assert.equal(catalog.authority.gates[gate], "LOCKED");
  assert.equal(catalog.authority.production, "PROTECTED_HOLD");
});
test("every module has a complete standalone skill file and operating contract", () => {
  for (const skill of catalog.skills) {
    const source = fs.readFileSync(path.join(root, skill.path), "utf8");
    assert.match(source, /^---\n/);
    assert.ok(source.includes(`name: ${skill.name}`));
    assert.match(source, /description: "Use when /);
    for (const heading of ["## Mission", "## Trigger", "## Inputs", "## Operating workflow", "## Required outputs", "## Quality checks", "## Safety, authority and escalation", "## Acceptance checklist"]) assert.ok(source.includes(heading), `${skill.name} missing ${heading}`);
    for (const key of ["mission", "inputs", "workflow", "outputs", "quality_checks", "guardrails"]) assert.ok(skill.operating_contract[key]?.length, `${skill.name} missing ${key}`);
  }
});
