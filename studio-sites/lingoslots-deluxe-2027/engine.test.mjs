import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  chooseDemoWord,
  evaluateGuess,
  isValidGuess,
  scoreRound,
  spinLetters
} from "./engine.mjs";

test("accepts known five-letter words and rejects invalid guesses", () => {
  assert.equal(isValidGuess("crane"), true);
  assert.equal(isValidGuess("CRANE"), true);
  assert.equal(isValidGuess("cranes"), false);
  assert.equal(isValidGuess("zzzzz"), false);
  assert.equal(isValidGuess("A B C"), false);
});

test("marks exact positions before misplaced duplicate letters", () => {
  assert.deepEqual(evaluateGuess("APPLE", "ALLEY"), [
    "correct", "present", "absent", "present", "absent"
  ]);
});

test("does not over-count duplicate letters", () => {
  assert.deepEqual(evaluateGuess("CRANE", "EERIE"), [
    "absent", "absent", "present", "absent", "correct"
  ]);
});

test("marks a fully solved word as correct", () => {
  assert.deepEqual(evaluateGuess("LINGO", "LINGO"), [
    "correct", "correct", "correct", "correct", "correct"
  ]);
});

test("rejects malformed answer or guess input", () => {
  assert.throws(() => evaluateGuess("CAT", "CRANE"), TypeError);
  assert.throws(() => evaluateGuess("CRANE", "CAT"), TypeError);
});

test("scores a valid solved round using the documented formula", () => {
  const rows = [
    { word: "CRANE", feedback: ["correct", "present", "absent", "absent", "absent"] },
    { word: "LINGO", feedback: ["correct", "correct", "correct", "correct", "correct"] }
  ];
  // 100 solve + 80 unused-attempt + 30 exact-position points.
  assert.equal(scoreRound(rows, true), 210);
});

test("returns zero for a valid unsolved round", () => {
  const rows = [
    { word: "CRANE", feedback: ["present", "absent", "absent", "absent", "absent"] }
  ];
  assert.equal(scoreRound(rows, false), 0);
});

test("rejects non-boolean solved flags", () => {
  const rows = [{ word: "LINGO", feedback: ["correct", "correct", "correct", "correct", "correct"] }];
  assert.throws(() => scoreRound(rows, 1), TypeError);
  assert.throws(() => scoreRound(rows, "true"), TypeError);
});

test("rejects missing, null, non-array and out-of-range row containers", () => {
  assert.throws(() => scoreRound(null, false), TypeError);
  assert.throws(() => scoreRound({}, false), TypeError);
  assert.throws(() => scoreRound([], false), TypeError);
  assert.throws(() => scoreRound(Array(7).fill({ word: "CRANE", feedback: ["absent","absent","absent","absent","absent"] }), false), TypeError);
});

test("rejects sparse scoring-row arrays", () => {
  const rows = [];
  rows.length = 1;
  assert.throws(() => scoreRound(rows, false), TypeError);
});

test("rejects null, array and non-record scoring rows", () => {
  for (const row of [null, [], "CRANE", 7]) {
    assert.throws(() => scoreRound([row], false), TypeError);
  }
});

test("rejects rows with missing or extra fields", () => {
  const feedback = ["absent", "absent", "absent", "absent", "absent"];
  assert.throws(() => scoreRound([{ word: "CRANE" }], false), TypeError);
  assert.throws(() => scoreRound([{ feedback }], false), TypeError);
  assert.throws(() => scoreRound([{ word: "CRANE", feedback, points: 500 }], false), TypeError);
});

test("rejects malformed words", () => {
  const feedback = ["absent", "absent", "absent", "absent", "absent"];
  for (const word of ["crane", "CRAN", "CRANES", "CR4NE", "", null]) {
    assert.throws(() => scoreRound([{ word, feedback }], false), TypeError);
  }
});

test("rejects malformed, sparse, and extended feedback arrays", () => {
  const word = "CRANE";
  for (const feedback of [
    null,
    [],
    ["absent", "absent", "absent", "absent"],
    ["absent", "absent", "absent", "absent", "unknown"],
    ["absent", "absent", "absent", "absent", "absent", "correct"]
  ]) {
    assert.throws(() => scoreRound([{ word, feedback }], false), TypeError);
  }
  const sparse = ["absent", "absent", "absent", "absent", "absent"];
  delete sparse[2];
  assert.throws(() => scoreRound([{ word, feedback: sparse }], false), TypeError);
  const extended = ["absent", "absent", "absent", "absent", "absent"];
  extended.note = "unexpected";
  assert.throws(() => scoreRound([{ word, feedback: extended }], false), TypeError);
});

test("requires solved flag to match the final row feedback", () => {
  const solvedRow = [{ word: "LINGO", feedback: ["correct", "correct", "correct", "correct", "correct"] }];
  const unsolvedRow = [{ word: "CRANE", feedback: ["correct", "present", "absent", "absent", "absent"] }];
  assert.throws(() => scoreRound(solvedRow, false), TypeError);
  assert.throws(() => scoreRound(unsolvedRow, true), TypeError);
});

test("selects a demo answer with an injected random source", () => {
  assert.equal(chooseDemoWord(() => 0), "LINGO");
  assert.equal(chooseDemoWord(() => 0.999999), "SPARK");
  assert.throws(() => chooseDemoWord(() => 1), RangeError);
});

test("spins exactly five letters and supports deterministic testing", () => {
  assert.equal(spinLetters(() => 0), "AAAAA");
  assert.equal(spinLetters(() => 0.999999), "ZZZZZ");
});


test("rejects accessor properties without invoking getters", () => {
  let invoked = false;
  const row = { feedback: ["absent", "absent", "absent", "absent", "absent"] };
  Object.defineProperty(row, "word", { enumerable: true, get() { invoked = true; return "CRANE"; } });
  assert.throws(() => scoreRound([row], false), TypeError);
  assert.equal(invoked, false);
});

test("rejects symbol and non-enumerable row properties", () => {
  const rowWithSymbol = { word: "CRANE", feedback: ["absent", "absent", "absent", "absent", "absent"] };
  rowWithSymbol[Symbol("hidden")] = "unexpected";
  assert.throws(() => scoreRound([rowWithSymbol], false), TypeError);

  const rowWithHidden = { word: "CRANE", feedback: ["absent", "absent", "absent", "absent", "absent"] };
  Object.defineProperty(rowWithHidden, "hidden", { value: true, enumerable: false });
  assert.throws(() => scoreRound([rowWithHidden], false), TypeError);
});

test("rejects unusual row prototypes and feedback accessors", () => {
  const feedback = ["absent", "absent", "absent", "absent", "absent"];
  const unusual = Object.create({ inherited: true });
  unusual.word = "CRANE";
  unusual.feedback = feedback;
  assert.throws(() => scoreRound([unusual], false), TypeError);

  let invoked = false;
  const accessorFeedback = ["absent", "absent", "absent", "absent"];
  Object.defineProperty(accessorFeedback, "4", { enumerable: true, get() { invoked = true; return "absent"; } });
  assert.throws(() => scoreRound([{ word: "CRANE", feedback: accessorFeedback }], false), TypeError);
  assert.equal(invoked, false);
});

test("rejects extra properties on the rows container", () => {
  const rows = [{ word: "CRANE", feedback: ["absent", "absent", "absent", "absent", "absent"] }];
  rows.metadata = "unexpected";
  assert.throws(() => scoreRound(rows, false), TypeError);
});


test("rejects the shared JSON-representable malformed scoring corpus", () => {
  const corpus = JSON.parse(readFileSync(new URL("./contracts/scoring-malformed-vectors-v2.2.json", import.meta.url), "utf8"));
  assert.equal(corpus.contract_version, "2.2.0");
  assert.ok(Array.isArray(corpus.cases) && corpus.cases.length > 0);
  for (const vector of corpus.cases) {
    assert.throws(() => scoreRound(vector.rows, vector.solved), TypeError, vector.id);
  }
});


test("rejects scoring arrays with replaced prototypes", () => {
  const rows = [{ word: "CRANE", feedback: ["absent", "absent", "absent", "absent", "absent"] }];
  Object.setPrototypeOf(rows, Object.create(Array.prototype));
  assert.throws(() => scoreRound(rows, false), TypeError);

  const feedback = ["absent", "absent", "absent", "absent", "absent"];
  Object.setPrototypeOf(feedback, Object.create(Array.prototype));
  assert.throws(() => scoreRound([{ word: "CRANE", feedback }], false), TypeError);
});
