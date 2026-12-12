import test from "node:test";
import assert from "node:assert/strict";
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

test("awards deterministic skill points only for solved rounds", () => {
  const rows = [{ feedback: ["correct", "correct", "present", "absent", "absent"] }];
  assert.equal(scoreRound(rows, true), 210);
  assert.equal(scoreRound(rows, false), 0);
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
