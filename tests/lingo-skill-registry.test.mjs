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
    assert.match(source, /description: "(?:Use when |Invoke (?:when|for) )/);
    for (const heading of ["## Mission", "## Trigger", "## Inputs", "## Operating workflow", "## Required outputs", "## Quality checks", "## Safety, authority and escalation", "## Acceptance checklist"]) assert.ok(source.includes(heading), `${skill.name} missing ${heading}`);
    for (const key of ["mission", "inputs", "workflow", "outputs", "quality_checks", "guardrails"]) assert.ok(skill.operating_contract[key]?.length, `${skill.name} missing ${key}`);
    assert.ok(skill.operating_contract.workflow.length >= 8, `${skill.name} workflow is not substantive`);
    assert.ok(skill.operating_contract.outputs.length >= 5, `${skill.name} outputs are not substantive`);
  }
});

test("specialist skills have real triggers and domain-specific procedures", () => {
  const contracts = new Set();
  for (const skill of catalog.skills) {
    const source = fs.readFileSync(path.join(root, skill.path), "utf8");
    const trigger = source.match(/^## Trigger\s*\n+([^\n#]+)/m)?.[1]?.trim();
    assert.ok(trigger && !/^undefined$/i.test(trigger) && !/placeholder|todo|tbd/i.test(trigger), `${skill.name} has no usable trigger`);
    const workflow = source.split("## Operating workflow")[1]?.split(/^## /m)[0] ?? "";
    const outputs = source.split("## Required outputs")[1]?.split(/^## /m)[0] ?? "";
    assert.ok(workflow.trim().length >= 180, `${skill.name} needs a substantive workflow`);
    assert.ok(outputs.trim().length >= 80, `${skill.name} needs domain-specific outputs`);
    const normalized = `${workflow}\n${outputs}`.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    assert.ok(!contracts.has(normalized), `${skill.name} duplicates another skill's workflow and outputs`);
    contracts.add(normalized);
  }
});

test("master router indexes every canonical specialist exactly once", () => {
  const router = fs.readFileSync(path.join(root, "skills/lingo/SKILL.md"), "utf8");
  for (const skill of catalog.skills) {
    const occurrences = router.split(`\`${skill.name}\``).length - 1;
    assert.equal(occurrences, 1, `master router must index ${skill.name} exactly once`);
  }
});
