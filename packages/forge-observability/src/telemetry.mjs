import { appendFile, mkdir } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { dirname } from "node:path";

const SECRET_KEY = /(token|secret|password|authorization|cookie|api[_-]?key)/i;
function redact(value, key = "") {
  if (SECRET_KEY.test(key)) return "[REDACTED]";
  if (Array.isArray(value)) return value.map((v) => redact(v));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, redact(v, k)]));
  }
  if (typeof value === "string") {
    return value.replace(/(Bearer\s+)[A-Za-z0-9._~+/-]+=*/gi, "$1[REDACTED]");
  }
  return value;
}

export function createCorrelationContext(parent = {}) {
  return Object.freeze({
    correlation_id: parent.correlation_id ?? randomUUID(),
    trace_id: parent.trace_id ?? randomUUID(),
    parent_span_id: parent.span_id ?? null,
    span_id: randomUUID(),
    run_id: parent.run_id ?? process.env.GITHUB_RUN_ID ?? null,
    attempt: Number(parent.attempt ?? process.env.GITHUB_RUN_ATTEMPT ?? 1),
    commit_sha: parent.commit_sha ?? process.env.GITHUB_SHA ?? null,
    repository: parent.repository ?? process.env.GITHUB_REPOSITORY ?? null
  });
}

export async function emitTelemetry(file, event, context = createCorrelationContext()) {
  const record = redact({
    schema_version: 1,
    timestamp: new Date().toISOString(),
    ...context,
    ...event
  });
  await mkdir(dirname(file), { recursive: true });
  await appendFile(file, JSON.stringify(record) + "\n", { encoding: "utf8", mode: 0o600 });
  return record;
}
