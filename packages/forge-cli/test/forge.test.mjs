import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import crypto from "node:crypto";
import os from "node:os";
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
  const dir = fs.mkdtempSync(path.join(root, ".forge-test-empty-"));
  try {
    const result = spawnSync(process.execPath, [cli, "verify", "--gate", "G02", "--artifacts-dir", path.relative(root, dir)], { cwd: root, encoding: "utf8" });
    assert.equal(result.status, 1);
    assert.match(result.stdout, /Decision: BLOCKED/);
    assert.match(result.stderr, /cannot grant clearance/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("non-G02 prechecks also fail closed when evidence is absent", () => {
  const dir = fs.mkdtempSync(path.join(root, ".forge-test-g03-empty-"));
  try {
    const result = spawnSync(process.execPath, [cli, "verify", "--gate", "G03", "--artifacts-dir", path.relative(root, dir)], { cwd: root, encoding: "utf8" });
    assert.equal(result.status, 1);
    assert.match(result.stdout, /Decision: BLOCKED/);
    assert.match(result.stderr, /precheck is blocked/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

function evidenceCase(mutate, expected) {
  const dir = fs.mkdtempSync(path.join(root, ".forge-test-evidence-"));
  try {
    const core = path.join(dir, "core");
    fs.mkdirSync(core);
    const artifacts = ["repo-inventory.json", "build-graph.json"].map(name => {
      const bytes = Buffer.from("{}\n");
      fs.writeFileSync(path.join(core, name), bytes);
      return {name, size_bytes: bytes.length, sha256: crypto.createHash("sha256").update(bytes).digest("hex")};
    });
    const bundle = {schema_version:"1.0.0", department:"core", repository:process.env.GITHUB_REPOSITORY || "test/repo", commit_sha:process.env.GITHUB_SHA || "a".repeat(40), run:{workflow:"TEST ONLY",run_id:1,run_attempt:1,created_at:new Date().toISOString()},status:"PASS",artifacts};
    mutate(bundle);
    fs.writeFileSync(path.join(core,"evidence-bundle.json"), JSON.stringify(bundle));
    const result = spawnSync(process.execPath,[cli,"verify","--gate","G02","--artifacts-dir",path.relative(root,dir)],{cwd:root,encoding:"utf8"});
    assert.equal(result.status,1);
    const reports = fs.readdirSync(dir).filter(name => name.startsWith("forge-verification-report-"));
    assert.equal(reports.length,1);
    const report = JSON.parse(fs.readFileSync(path.join(dir,reports[0]),"utf8"));
    assert.equal(report.decision,"BLOCKED");
    assert.equal(report.active_hold,"G02");
    assert.equal(report.production_deployments,"BLOCKED");
    if (expected) assert.match(report.invalid_evidence.join("\n"),expected);
    else assert.deepEqual(report.invalid_evidence,[]);
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
}
test("valid integer and artifact metadata pass local structural checks only",()=>evidenceCase(()=>{},null));
test("fractional run ID rejected",()=>evidenceCase(b=>b.run.run_id=1.5,/expected integer/));
test("string run ID rejected",()=>evidenceCase(b=>b.run.run_id="1",/expected integer/));
test("negative artifact size rejected",()=>evidenceCase(b=>b.artifacts[0].size_bytes=-1,/below minimum/));
test("incorrect artifact size rejected",()=>evidenceCase(b=>b.artifacts[0].size_bytes=99,/byte count mismatch/));
test("incorrect artifact checksum rejected",()=>evidenceCase(b=>b.artifacts[0].sha256="0".repeat(64),/checksum mismatch/));
test("duplicate artifact rejected",()=>evidenceCase(b=>b.artifacts.push(b.artifacts[0]),/duplicate artifact/));
test("missing mandatory artifact reference rejected",()=>evidenceCase(b=>b.artifacts.pop(),/required artifact not listed/));
test("absolute artifact filename rejected",()=>evidenceCase(b=>b.artifacts[0].name="/tmp/example.json",/plain filename/));
test("traversal artifact filename rejected",()=>evidenceCase(b=>b.artifacts[0].name="../example.json",/plain filename/));
test("unsafe artifact roots rejected",()=>{
  const outside=fs.mkdtempSync(path.join(os.tmpdir(),"forge-test-outside-"));
  const dir=fs.mkdtempSync(path.join(root,".forge-test-path-"));
  try {
    fs.symlinkSync(outside,path.join(dir,"link"),"dir");
    for(const input of [outside,"../outside",path.relative(root,path.join(dir,"link"))]){
      const result=spawnSync(process.execPath,[cli,"verify","--gate","G02","--artifacts-dir",input],{cwd:root,encoding:"utf8"});
      assert.equal(result.status,1);
      const report=JSON.parse(result.stderr);
      assert.equal(report.decision,"BLOCKED");
      assert.equal(report.production_deployments,"BLOCKED");
      assert.deepEqual(report.mutations,[]);
    }
    assert.deepEqual(fs.readdirSync(outside),[]);
  } finally {fs.rmSync(dir,{recursive:true,force:true});fs.rmSync(outside,{recursive:true,force:true});}
});
