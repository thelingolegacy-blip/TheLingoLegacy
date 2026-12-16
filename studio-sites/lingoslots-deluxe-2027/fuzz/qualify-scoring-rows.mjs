import { createHash } from "node:crypto";
import { scoreRound } from "../engine.mjs";

const CASES = 100_000;
const seedArg = process.argv[2] ?? "0x4c494e47";
const seed = Number(seedArg);
if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff) {
  throw new TypeError("Seed must be an unsigned 32-bit integer.");
}

let state = seed >>> 0;
function randomInt(max) {
  state ^= state << 13;
  state ^= state >>> 17;
  state ^= state << 5;
  return (state >>> 0) % max;
}
function randomWord() {
  let word = "";
  for (let i = 0; i < 5; i += 1) word += String.fromCharCode(65 + randomInt(26));
  return word;
}
const statuses = ["correct", "present", "absent"];
function randomFeedback() {
  return Array.from({ length: 5 }, () => statuses[randomInt(statuses.length)]);
}
function validCase() {
  const count = 1 + randomInt(6);
  const solved = randomInt(2) === 0;
  const rows = Array.from({ length: count }, () => ({
    word: randomWord(),
    feedback: randomFeedback()
  }));
  if (solved) rows[count - 1].feedback = Array(5).fill("correct");
  else rows[count - 1].feedback[0] = "absent";
  return { rows, solved };
}
function malformedCase() {
  const baseRow = () => ({
    word: randomWord(),
    feedback: Array(5).fill("absent")
  });
  switch (randomInt(13)) {
    case 0: return { rows: null, solved: false };
    case 1: return { rows: {}, solved: false };
    case 2: return { rows: [], solved: false };
    case 3: return { rows: Array.from({ length: 7 }, baseRow), solved: false };
    case 4: return { rows: [null], solved: false };
    case 5: return { rows: [{ feedback: Array(5).fill("absent") }], solved: false };
    case 6: return { rows: [{ ...baseRow(), extra: true }], solved: false };
    case 7: return { rows: [{ ...baseRow(), word: "lower" }], solved: false };
    case 8: return { rows: [{ word: randomWord(), feedback: null }], solved: false };
    case 9: return { rows: [{ word: randomWord(), feedback: ["absent"] }], solved: false };
    case 10: return { rows: [{ word: randomWord(), feedback: ["absent", "absent", "absent", "absent", "invalid"] }], solved: false };
    case 11: return { rows: [baseRow()], solved: "false" };
    default: return { rows: [{ word: randomWord(), feedback: Array(5).fill("correct") }], solved: false };
  }
}
function expectedScore({ rows, solved }) {
  if (!solved) return 0;
  const exact = rows.reduce(
    (sum, row) => sum + row.feedback.filter((status) => status === "correct").length,
    0
  );
  return 100 + (6 - rows.length) * 20 + exact * 5;
}

const inputDigest = createHash("sha256");
const outputDigest = createHash("sha256");
let validCases = 0;
let malformedCases = 0;
for (let index = 0; index < CASES; index += 1) {
  const isValid = randomInt(3) !== 0;
  const generated = isValid ? validCase() : malformedCase();
  // Exercise the JSON data boundary used by persisted/API inputs.
  const vector = JSON.parse(JSON.stringify(generated));
  inputDigest.update(JSON.stringify(vector) + "\n");
  if (isValid) {
    const actual = scoreRound(vector.rows, vector.solved);
    const expected = expectedScore(vector);
    if (actual !== expected) {
      throw new Error("Score mismatch at case " + index + ": expected " + expected + ", received " + actual);
    }
    validCases += 1;
    outputDigest.update(index + ":ACCEPT:" + actual + "\n");
  } else {
    let rejected = false;
    try {
      scoreRound(vector.rows, vector.solved);
    } catch (error) {
      if (!(error instanceof TypeError)) throw error;
      rejected = true;
    }
    if (!rejected) throw new Error("Malformed case was accepted at index " + index);
    malformedCases += 1;
    outputDigest.update(index + ":REJECT\n");
  }
}

process.stdout.write(JSON.stringify({
  suite: "lingoslots-scoring-row-json-fuzz",
  status: "PASS",
  cases: CASES,
  valid_cases: validCases,
  malformed_cases: malformedCases,
  seed: seed >>> 0,
  generator: "xorshift32-v1",
  input_sha256: inputDigest.digest("hex"),
  output_sha256: outputDigest.digest("hex"),
  node_version: process.version,
  scope: "single-runtime JSON scoring-row acceptance and score oracle; not Node/Dart parity or G02 evidence"
}, null, 2) + "\n");
