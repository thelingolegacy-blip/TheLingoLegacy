import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, basename } from "node:path";

export async function buildArtifactManifest(paths, { commitSha, correlationId } = {}) {
  const artifacts = [];
  const names = new Set();
  for (const path of [...paths].sort()) {
    const name = basename(path);
    if (names.has(name)) {
      throw new Error(`Duplicate artifact basename is not allowed: ${name}`);
    }
    names.add(name);
    const bytes = await readFile(path);
    artifacts.push({
      name,
      path,
      size_bytes: bytes.byteLength,
      sha256: createHash("sha256").update(bytes).digest("hex")
    });
  }
  return {
    schema_version: 1,
    created_at: new Date().toISOString(),
    commit_sha: commitSha ?? process.env.GITHUB_SHA ?? null,
    correlation_id: correlationId ?? null,
    artifact_count: artifacts.length,
    artifacts
  };
}

export async function writeArtifactManifest(outputPath, paths, metadata = {}) {
  const manifest = await buildArtifactManifest(paths, metadata);
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, JSON.stringify(manifest, null, 2) + "\n", { encoding: "utf8", mode: 0o600 });
  return manifest;
}
