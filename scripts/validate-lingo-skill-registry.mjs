import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(fs.readFileSync(path.join(root, "skills/lingo/catalog.json"), "utf8"));
const errors = [];
const expected = catalog.scope?.specialist_skill_count;
if (catalog.canonical_home !== "thelingolegacy-blip/TheLingoLegacy") errors.push("canonical home mismatch");
if (catalog.scope?.runtime_installation !== "NOT_INSTALLED") errors.push("runtime must remain NOT_INSTALLED");
if (catalog.authority?.engineering_execution !== "LINGOforge") errors.push("Forge authority mismatch");
if (catalog.authority?.gates?.G02 !== "FAIL_UNVERIFIED_HOLD") errors.push("G02 hold drift");
for (const gate of ["G03", "G04", "G05"]) if (catalog.authority?.gates?.[gate] !== "LOCKED") errors.push(gate + " lock drift");
if (catalog.authority?.production !== "PROTECTED_HOLD") errors.push("production hold drift");
const names = new Set();
for (const skill of catalog.skills ?? []) {
  if (names.has(skill.name)) errors.push("duplicate skill " + skill.name);
  names.add(skill.name);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skill.name)) errors.push("invalid name " + skill.name);
  const expectedPath = `skills/lingo/${skill.name}/SKILL.md`;
  if (skill.path !== expectedPath) errors.push("registry path mismatch " + skill.name);
  const absolute = path.join(root, expectedPath);
  if (!fs.existsSync(absolute)) { errors.push("missing skill file " + expectedPath); continue; }
  const source = fs.readFileSync(absolute, "utf8");
  if (!source.startsWith("---\n")) errors.push("missing frontmatter " + skill.name);
  if (!source.includes(`name: ${skill.name}`)) errors.push("frontmatter name mismatch " + skill.name);
  if (!source.includes(`description: "${skill.description.replace(/"/g, '\\"')}"`)) errors.push("description mismatch " + skill.name);
  for (const heading of ["## Mission", "## Trigger", "## Inputs", "## Operating workflow", "## Required outputs", "## Quality checks", "## Safety, authority and escalation", "## Acceptance checklist"]) {
    if (!source.includes(heading)) errors.push(skill.name + " missing " + heading);
  }
  for (const key of ["mission", "inputs", "workflow", "outputs", "quality_checks", "guardrails"]) {
    if (!skill.operating_contract?.[key] || (Array.isArray(skill.operating_contract[key]) && !skill.operating_contract[key].length)) errors.push(skill.name + " missing catalog " + key);
  }
}
if (catalog.skills?.length !== expected || names.size !== expected) errors.push("specialist skill count mismatch");
if (!fs.existsSync(path.join(root, "skills/lingo/SKILL.md"))) errors.push("master router missing");
if (errors.length) {
  console.error(JSON.stringify({ status: "FAIL", errors }, null, 2));
  process.exitCode = 1;
} else {
  console.log(JSON.stringify({ status: "PASS", specialist_skills: expected, canonical_home: catalog.canonical_home }, null, 2));
}
