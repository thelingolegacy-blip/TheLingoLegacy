#!/usr/bin/env node
/**
 * Read-only loader for the canonical THE LINGO LEGACY portfolio baseline.
 *
 * This module intentionally performs no network access, credential loading,
 * provisioning, migrations, deployment, gate mutation, or authorization.
 * It reports the checkpoint exactly as recorded and fails closed if the
 * baseline attempts to claim production authorization while a gate is held.
 */
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
export const DEFAULT_BASELINE_PATH = resolve(
  here,
  "../docs/portfolio-establishment/portfolio-baseline.json",
);

export async function loadPortfolioBaseline(path = DEFAULT_BASELINE_PATH) {
  const raw = await readFile(path, "utf8");
  const baseline = JSON.parse(raw);
  validatePortfolioBaseline(baseline);
  return Object.freeze(baseline);
}

export function validatePortfolioBaseline(baseline) {
  const errors = [];
  if (!baseline || typeof baseline !== "object" || Array.isArray(baseline)) {
    throw new TypeError("Portfolio baseline must be a JSON object.");
  }
  if (baseline.schemaVersion !== "1.0.0") errors.push("Unsupported schemaVersion.");
  if (!baseline.baselineId) errors.push("baselineId is required.");
  if (!Array.isArray(baseline.governance?.sequence)) errors.push("governance.sequence is required.");
  if (baseline.governance?.productionAuthorized !== false) {
    errors.push("Production authorization must remain false in this baseline.");
  }
  if (baseline.governance?.releasePosture !== "FAIL_CLOSED") {
    errors.push("releasePosture must remain FAIL_CLOSED.");
  }
  const gates = baseline.currentControls?.gates;
  if (!Array.isArray(gates) || gates.length !== 5) {
    errors.push("Exactly five gate records are required.");
  } else {
    const g02 = gates.find((gate) => gate.id === "G02");
    if (g02?.status !== "HOLD") errors.push("G02 must remain HOLD.");
    for (const id of ["G03", "G04", "G05"]) {
      if (gates.find((gate) => gate.id === id)?.status !== "LOCKED") {
        errors.push(`${id} must remain LOCKED.`);
      }
    }
  }
  if (baseline.currentControls?.activeHold !== "G02") {
    errors.push("activeHold must remain G02.");
  }
  if (baseline.governance?.paidProvisioningAuthorized !== false) {
    errors.push("Paid provisioning must remain unauthorized.");
  }
  if (baseline.governance?.livePaymentsAuthorized !== false) {
    errors.push("Live payments must remain unauthorized.");
  }
  if (errors.length) {
    throw new Error(`Portfolio baseline rejected: ${errors.join(" ")}`);
  }
  return { valid: true, baselineId: baseline.baselineId, productionAuthorized: false };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const baseline = await loadPortfolioBaseline();
    const result = validatePortfolioBaseline(baseline);
    process.stdout.write(JSON.stringify({
      status: "BASELINE_LOADED_READ_ONLY",
      baselineId: baseline.baselineId,
      effectiveDate: baseline.effectiveDate,
      activeHold: baseline.currentControls.activeHold,
      gates: baseline.currentControls.gates,
      productionAuthorized: result.productionAuthorized,
      sideEffects: false,
    }, null, 2) + "\n");
  } catch (error) {
    process.stderr.write(`BASELINE_LOAD_REJECTED: ${error.message}\n`);
    process.exitCode = 1;
  }
}
