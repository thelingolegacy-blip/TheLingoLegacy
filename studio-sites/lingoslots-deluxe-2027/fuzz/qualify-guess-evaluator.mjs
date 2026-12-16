import { createHash } from "node:crypto";
import { evaluateGuess } from "../engine.mjs";

const CASES = 100_000;
const seedArg = process.argv[2] ?? "0x4c494e474f";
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
function referenceFeedback(answer, guess) {
  const out = Array(5).fill("absent");
  const remaining = new Map();
  for (let i = 0; i < 5; i += 1) {
    if (answer[i] === guess[i]) out[i] = "correct";
    else remaining.set(answer[i], (remaining.get(answer[i]) ?? 0) + 1);
  }
  for (let i = 0; i < 5; i += 1) {
    if (out[i] === "correct") continue;
    const count = remaining.get(guess[i]) ?? 0;
    if (count > 0) {
      out[i] = "present";
      remaining.set(guess[i], count - 1);
    }
  }
  return out;
}

const digest = createHash("sha256");
for (let index = 0; index < CASES; index += 1) {
  const answer = randomWord();
  const guess = randomWord();
  const actual = evaluateGuess(answer, guess);
  const expected = referenceFeedback(answer, guess);
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error("Mismatch at case " + index + ": " + answer + "/" + guess);
  }
  digest.update(answer + ":" + guess + ":" + actual.join(",") + "\n");
}

process.stdout.write(JSON.stringify({
  suite: "lingoslots-guess-evaluator-reference-fuzz",
  status: "PASS",
  cases: CASES,
  seed: seed >>> 0,
  generator: "xorshift32-v1",
  reference: "independent-two-pass-frequency-oracle",
  output_sha256: digest.digest("hex"),
  node_version: process.version
}, null, 2) + "\n");
