import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { verifyEvidenceBundle } from "./client-spine-evidence.mjs";

function relativeFile(rootReal, relative) {
  if (typeof relative !== "string" || !relative || path.isAbsolute(relative) || relative.split(/[\\/]/).some(x => !x || x === "." || x === "..")) {
    throw new Error("A safe repository-relative file path is required");
  }
  let current = rootReal;
  for (const segment of relative.split(/[\\/]/)) {
    current = path.join(current, segment);
    const stat = fs.lstatSync(current);
    if (stat.isSymbolicLink()) throw new Error("Symlinked pipeline inputs are not permitted");
  }
  const real = fs.realpathSync(current);
  const rel = path.relative(rootReal, real);
  if (!rel || rel.startsWith("..") || path.isAbsolute(rel) || !fs.statSync(real).isFile()) {
    throw new Error("Pipeline input must be a regular file inside repository root");
  }
  return real;
}

export function verifyClientSpinePipeline({ root, manifestPath = ".forge/manifest.yaml", evidenceManifestPath, now = new Date().toISOString() }) {
  const startedAt = new Date(now).toISOString();
  const rootReal = fs.realpathSync(root);
  const stages = [];
  const add = (stage_id, status, detail, evidence_refs = []) => stages.push({ stage_id, status, detail, evidence_refs });
  let manifestDigest = null;

  try {
    const manifestFile = relativeFile(rootReal, manifestPath);
    manifestDigest = crypto.createHash("sha256").update(fs.readFileSync(manifestFile)).digest("hex");
    add("canonical_manifest_snapshot", "OBSERVED", "Canonical manifest exists and was hashed read-only. Semantic YAML/schema validation is not performed by this command.", [{ path: manifestPath, sha256: manifestDigest }]);
  } catch (error) {
    add("canonical_manifest_snapshot", "BLOCKED", error.message);
  }

  let evidence = null;
  if (evidenceManifestPath) {
    try {
      evidence = verifyEvidenceBundle({ root: rootReal, manifestPath: evidenceManifestPath });
      add("evidence_integrity", evidence.status === "PASS_INTEGRITY_ONLY" ? "PASS" : "FAIL", "Unsigned local checksum integrity only; this is not trusted provenance or gate acceptance.", [{ path: evidenceManifestPath, evidence_id: evidence.evidence_id }]);
    } catch (error) {
      add("evidence_integrity", "FAIL", error.message);
    }
  } else {
    add("evidence_integrity", "BLOCKED", "No evidence manifest was supplied.");
  }

  add("trusted_lingoforge_execution", "BLOCKED", "No authenticated LINGOforge worker admission and execution record was supplied.");
  add("provenance_and_signature", "BLOCKED", "Unsigned checksum manifests do not prove provenance or signer identity.");
  add("independent_acceptance", "BLOCKED", "No independent reviewer decision bound to this exact candidate was supplied.");
  add("release_authorization", "BLOCKED", "This verifier cannot issue authorization; production remains governed by the canonical control plane.");

  const failed = stages.some(stage => ["FAIL", "BLOCKED", "UNKNOWN"].includes(stage.status));
  const finishedAt = new Date().toISOString();
  return {
    schema_version: "1.0.0",
    run_id: crypto.randomUUID(),
    started_at: startedAt,
    finished_at: finishedAt,
    mode: "READ_ONLY_PRECHECK",
    trust_class: "LOCAL_UNTRUSTED_DIAGNOSTIC",
    overall_status: failed ? "BLOCKED" : "PASS",
    exit_code: failed ? 1 : 0,
    manifest_sha256: manifestDigest,
    evidence_summary: evidence ? {
      evidence_id: evidence.evidence_id,
      candidate_id: evidence.candidate_id,
      status: evidence.status,
      provenance_verified: evidence.provenance_verified,
      signature_verified: evidence.signature_verified
    } : null,
    stages,
    mutations: [],
    provider_operations: [],
    gate_decisions: "NOT_EVALUATED",
    limitations: [
      "Canonical YAML manifest semantics are not validated by this precheck.",
      "No LINGOforge worker execution or authenticated provenance was performed.",
      "No independent acceptance, gate clearance, release authorization or production deployment is established."
    ]
  };
}
