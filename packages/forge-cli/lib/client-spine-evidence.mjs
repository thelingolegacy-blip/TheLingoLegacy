import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const SHA256 = /^[a-f0-9]{64}$/;
const COMMIT = /^[a-f0-9]{40}$/;
const CANDIDATE = /^[a-zA-Z0-9][a-zA-Z0-9._-]{2,95}$/;

function fail(message) {
  throw new Error(message);
}

function safeRelativePath(value, label = "artifact path") {
  if (typeof value !== "string" || value.length === 0 || value.includes("\0")) {
    fail(`Invalid ${label}`);
  }
  if (path.isAbsolute(value) || /^[a-zA-Z]:[\\/]/.test(value)) {
    fail(`${label} must be repository-relative: ${value}`);
  }
  const normalized = value.replaceAll("\\", "/");
  const segments = normalized.split("/");
  if (segments.some(segment => !segment || segment === "." || segment === "..")) {
    fail(`${label} contains an unsafe path segment: ${value}`);
  }
  return segments.join("/");
}

function resolveRegularFile(rootReal, relativePath) {
  const safe = safeRelativePath(relativePath);
  let current = rootReal;
  for (const segment of safe.split("/")) {
    current = path.join(current, segment);
    const stat = fs.lstatSync(current);
    if (stat.isSymbolicLink()) fail(`Symlinks are not permitted: ${safe}`);
  }
  const real = fs.realpathSync(current);
  const rel = path.relative(rootReal, real);
  if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) {
    fail(`Resolved path escapes repository root: ${safe}`);
  }
  const stat = fs.statSync(real);
  if (!stat.isFile()) fail(`Artifact is not a regular file: ${safe}`);
  return { absolute: real, size: stat.size };
}

function ensureSafeOutputParent(rootReal, outputPath) {
  const parentSegments = outputPath.split("/").slice(0, -1);
  let current = rootReal;
  for (const segment of parentSegments) {
    current = path.join(current, segment);
    try {
      const stat = fs.lstatSync(current);
      if (stat.isSymbolicLink()) fail("Symlinked output directory is not permitted: " + segment);
      if (!stat.isDirectory()) fail("Output parent is not a directory: " + segment);
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      fs.mkdirSync(current);
      const created = fs.lstatSync(current);
      if (created.isSymbolicLink() || !created.isDirectory()) fail("Unsafe output directory creation");
    }
    const real = fs.realpathSync(current);
    const relative = path.relative(rootReal, real);
    if (relative.startsWith("..") || path.isAbsolute(relative)) fail("Output directory escapes repository root");
  }
  return current;
}

function digestFile(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function validateRoot(root) {
  const rootReal = fs.realpathSync(root);
  if (!fs.statSync(rootReal).isDirectory()) fail("Repository root must be a directory");
  return rootReal;
}

function validateCandidate(candidateId, commitSha) {
  if (!CANDIDATE.test(candidateId || "")) fail("candidateId must be 3-96 safe characters");
  if (!COMMIT.test(commitSha || "")) fail("commitSha must be a full 40-character lowercase Git SHA");
}

export function generateEvidenceBundle({
  root,
  files,
  candidateId,
  repository,
  commitSha,
  output = ".forge/evidence/candidates/evidence-bundle.json",
  now = new Date().toISOString()
}) {
  const rootReal = validateRoot(root);
  validateCandidate(candidateId, commitSha);
  if (typeof repository !== "string" || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository)) fail("repository must be an exact owner/name identifier");
  if (!Array.isArray(files) || files.length === 0) fail("At least one artifact path is required");
  if (Number.isNaN(Date.parse(now))) fail("now must be a valid timestamp");

  const outputPath = safeRelativePath(output, "output path");
  const unique = new Set();
  const artifacts = files.map(input => {
    const relative = safeRelativePath(input);
    if (unique.has(relative)) fail(`Duplicate artifact path: ${relative}`);
    unique.add(relative);
    if (relative === outputPath) fail("Evidence manifest cannot include itself");
    const resolved = resolveRegularFile(rootReal, relative);
    return {
      path: relative,
      size_bytes: resolved.size,
      sha256: digestFile(resolved.absolute)
    };
  }).sort((a, b) => a.path.localeCompare(b.path));

  const manifest = {
    schema_version: "1.0.0",
    evidence_id: crypto.randomUUID(),
    candidate_id: candidateId,
    repository,
    commit_sha: commitSha,
    generated_at: now,
    status: "UNSIGNED_CHECKSUM_MANIFEST",
    signature: null,
    artifacts
  };

  const outputParent = ensureSafeOutputParent(rootReal, outputPath);
  const absoluteOutput = path.join(outputParent, path.basename(outputPath));
  const payload = JSON.stringify(manifest, null, 2) + "\n";
  fs.writeFileSync(absoluteOutput, payload, { encoding: "utf8", flag: "wx", mode: 0o600 });
  return manifest;
}

export function verifyEvidenceBundle({ root, manifestPath }) {
  const rootReal = validateRoot(root);
  const manifestResolved = resolveRegularFile(rootReal, manifestPath);
  const manifest = JSON.parse(fs.readFileSync(manifestResolved.absolute, "utf8"));
  const errors = [];

  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) fail("Evidence manifest must be a JSON object");
  const allowedManifestKeys = new Set(["schema_version", "evidence_id", "candidate_id", "repository", "commit_sha", "generated_at", "status", "signature", "artifacts"]);
  for (const key of Object.keys(manifest)) if (!allowedManifestKeys.has(key)) errors.push("Unexpected manifest property: " + key);
  for (const key of allowedManifestKeys) if (!(key in manifest)) errors.push("Missing manifest property: " + key);
  if (manifest.schema_version !== "1.0.0") errors.push("Unsupported schema_version");
  if (typeof manifest.evidence_id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(manifest.evidence_id)) errors.push("Invalid evidence_id");
  if (typeof manifest.generated_at !== "string" || Number.isNaN(Date.parse(manifest.generated_at))) errors.push("Invalid generated_at");
  if (manifest.status !== "UNSIGNED_CHECKSUM_MANIFEST") errors.push("Manifest status must explicitly identify unsigned checksum evidence");
  if (manifest.signature !== null) errors.push("This verifier does not validate signatures; use a separate protected signature verifier");
  if (!CANDIDATE.test(manifest.candidate_id || "")) errors.push("Invalid candidate_id");
  if (!COMMIT.test(manifest.commit_sha || "")) errors.push("Invalid commit_sha");
  if (typeof manifest.repository !== "string" || !new RegExp("^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$").test(manifest.repository)) errors.push("Invalid repository identity; expected exact owner/name");
  if (!Array.isArray(manifest.artifacts) || manifest.artifacts.length === 0) errors.push("Manifest must contain at least one artifact");

  const manifestRelative = safeRelativePath(manifestPath, "manifest path");
  const seen = new Set();
  const results = [];
  for (const artifact of Array.isArray(manifest.artifacts) ? manifest.artifacts : []) {
    try {
      if (!artifact || typeof artifact !== "object" || Array.isArray(artifact)) fail("Artifact record must be an object");
      const allowedArtifactKeys = new Set(["path", "size_bytes", "sha256"]);
      for (const key of Object.keys(artifact)) if (!allowedArtifactKeys.has(key)) errors.push("Unexpected artifact property: " + key);
      for (const key of allowedArtifactKeys) if (!(key in artifact)) errors.push("Missing artifact property: " + key);
      const relative = safeRelativePath(artifact?.path);
      if (relative === manifestRelative) {
        errors.push("Evidence manifest cannot reference itself");
        continue;
      }
      if (seen.has(relative)) {
        errors.push(`Duplicate artifact path: ${relative}`);
        continue;
      }
      seen.add(relative);
      if (!SHA256.test(artifact?.sha256 || "")) {
        errors.push(`Invalid SHA-256 digest: ${relative}`);
        continue;
      }
      if (!Number.isSafeInteger(artifact?.size_bytes) || artifact.size_bytes < 0) {
        errors.push(`Invalid byte size: ${relative}`);
        continue;
      }
      const resolved = resolveRegularFile(rootReal, relative);
      const actualDigest = digestFile(resolved.absolute);
      const digestMatches = actualDigest === artifact.sha256;
      const sizeMatches = resolved.size === artifact.size_bytes;
      results.push({ path: relative, digest_matches: digestMatches, size_matches: sizeMatches, actual_sha256: actualDigest, actual_size_bytes: resolved.size });
      if (!digestMatches) errors.push(`SHA-256 mismatch: ${relative}`);
      if (!sizeMatches) errors.push(`Byte-size mismatch: ${relative}`);
    } catch (error) {
      errors.push(error.message);
    }
  }

  return {
    schema_version: "1.0.0",
    evidence_id: manifest.evidence_id ?? null,
    candidate_id: manifest.candidate_id ?? null,
    repository: manifest.repository ?? null,
    commit_sha: manifest.commit_sha ?? null,
    manifest_status: manifest.status ?? "UNKNOWN",
    trust_class: "UNSIGNED_LOCAL_CHECKSUMS_ONLY",
    status: errors.length === 0 ? "PASS_INTEGRITY_ONLY" : "FAIL",
    provenance_verified: false,
    signature_verified: false,
    artifacts: results,
    errors
  };
}
