/**
 * LINGOzap money primitives.
 *
 * Pure deterministic helpers only. No database, network, wallet, key, provider,
 * or payment side effects. Amounts are integers in explicit asset base units.
 */

export function assertSafeIntegerAmount(value, label = "amount") {
  if (!Number.isSafeInteger(value)) {
    throw new TypeError(`${label} must be a safe integer in the asset's smallest unit`);
  }
  return value;
}

function assertScale(scale) {
  if (!Number.isInteger(scale) || scale < 0 || scale > 9) {
    throw new RangeError("scale must be an integer between 0 and 9");
  }
  return scale;
}

/**
 * Parse a decimal string into integer minor/base units without rounding.
 * Examples: parseMinorUnits("12.34", 2) === 1234;
 *           parseMinorUnits("0.00000001", 8) === 1.
 * Number inputs, exponent notation, excess precision and whitespace are rejected.
 */
export function parseMinorUnits(decimal, scale) {
  assertScale(scale);
  if (typeof decimal !== "string" || decimal.length === 0 || decimal.trim() !== decimal) {
    throw new TypeError("decimal must be a non-empty, whitespace-free string");
  }
  const match = /^(-?)(0|[1-9]\d*)(?:\.(\d+))?$/.exec(decimal);
  if (!match) throw new TypeError("decimal must use plain base-10 notation");
  const fraction = match[3] ?? "";
  if (fraction.length > scale) throw new RangeError("decimal has more precision than the asset supports");
  const factor = 10n ** BigInt(scale);
  const whole = BigInt(match[2]) * factor;
  const fractional = BigInt((fraction + "0".repeat(scale)).slice(0, scale) || "0");
  const signed = (whole + fractional) * (match[1] === "-" ? -1n : 1n);
  const result = Number(signed);
  return assertSafeIntegerAmount(result);
}

export function formatMinorUnits(amount, scale) {
  assertScale(scale);
  assertSafeIntegerAmount(amount);
  const negative = amount < 0;
  const absolute = BigInt(Math.abs(amount));
  const factor = 10n ** BigInt(scale);
  const whole = absolute / factor;
  const fraction = (absolute % factor).toString().padStart(scale, "0");
  return `${negative ? "-" : ""}${whole.toString()}${scale === 0 ? "" : `.${fraction}`}`;
}

/**
 * Returns a deterministic per-asset total map. Every line must carry an
 * explicit assetCode and a safe-integer amount in that asset's base unit.
 */
export function totalsByAsset(entries) {
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new TypeError("entries must be a non-empty array");
  }
  const totals = new Map();
  for (const [index, entry] of entries.entries()) {
    if (!entry || typeof entry.assetCode !== "string" || !/^[A-Z][A-Z0-9]{1,11}$/.test(entry.assetCode)) {
      throw new TypeError(`entries[${index}].assetCode must be an explicit uppercase asset code`);
    }
    const amount = assertSafeIntegerAmount(entry.amount, `entries[${index}].amount`);
    const next = (totals.get(entry.assetCode) ?? 0n) + BigInt(amount);
    totals.set(entry.assetCode, next);
  }
  return totals;
}

/** Throws unless every asset balances independently to zero. */
export function assertBalancedByAsset(entries) {
  const totals = totalsByAsset(entries);
  const unbalanced = [...totals.entries()]
    .filter(([, total]) => total !== 0n)
    .map(([assetCode, total]) => ({ assetCode, total: total.toString() }));
  if (unbalanced.length) {
    const error = new Error("journal transaction is not balanced independently for each asset");
    error.code = "UNBALANCED_JOURNAL";
    error.unbalanced = unbalanced;
    throw error;
  }
  return true;
}

/**
 * Exact integer conversion for display/test fixtures only.
 * numerator/denominator describe sats per fiat minor unit.
 * Rounding is explicitly toward zero; callers must label the result simulated.
 */
export function convertMinorUnitsToSats(fiatMinorUnits, numerator, denominator) {
  assertSafeIntegerAmount(fiatMinorUnits, "fiatMinorUnits");
  assertSafeIntegerAmount(numerator, "numerator");
  assertSafeIntegerAmount(denominator, "denominator");
  if (numerator < 0 || denominator <= 0) throw new RangeError("conversion ratio must be non-negative with a positive denominator");
  const result = (BigInt(fiatMinorUnits) * BigInt(numerator)) / BigInt(denominator);
  const asNumber = Number(result);
  return assertSafeIntegerAmount(asNumber, "satoshis");
}
