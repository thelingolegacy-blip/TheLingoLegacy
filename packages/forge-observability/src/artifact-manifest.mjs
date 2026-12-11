import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, basename } from "node:path";

export async function buildArtifactManifest(paths, { commitSha, correlationId } = {}) {
  const artifacts = [];
  for (const path of [...paths].sort()) {
    const bytes = await readFile(path);
    artifacts.push({
      name: basename(path),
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
