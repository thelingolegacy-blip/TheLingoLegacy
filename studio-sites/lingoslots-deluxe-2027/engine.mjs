export const MAX_ATTEMPTS = 6;
export const WORD_LENGTH = 5;

export const DEMO_WORDS = Object.freeze([
  "LINGO", "CRANE", "PLANT", "BRICK", "FLAME",
  "GRACE", "DREAM", "WORLD", "TRUST", "SPARK"
]);

export const VALID_GUESSES = new Set([
  ...DEMO_WORDS,
  "APPLE", "ALERT", "ABOUT", "AFTER", "AGAIN", "BEACH",
  "BRAIN", "BRAVE", "CLOUD", "CROWN", "DANCE", "EARTH",
  "FAITH", "FIELD", "FRESH", "GAMES", "GIANT", "GLOVE",
  "HEART", "HOUSE", "JUICE", "LIGHT", "MAGIC", "MONEY",
  "MUSIC", "NIGHT", "OCEAN", "PEACE", "PLACE", "POWER",
  "PRIDE", "QUICK", "QUIET", "RADIO", "RIGHT", "RIVER",
  "SHARE", "SMILE", "SOUND", "STONE", "STYLE", "TABLE",
  "THINK", "TRAIN", "VALUE", "VOICE", "WATER", "YOUTH"
]);

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const FEEDBACK_STATUSES = new Set(["correct", "present", "absent"]);

export function normalizeWord(value) {
  return String(value ?? "").trim().toUpperCase();
}

export function isValidGuess(value, dictionary = VALID_GUESSES) {
  const word = normalizeWord(value);
  return /^[A-Z]{5}$/.test(word) && dictionary.has(word);
}

/**
 * Returns one status per character: correct, present, or absent.
 * Exact matches are consumed before misplaced matches so duplicates
 * cannot be counted more often than they occur in the answer.
 */
export function evaluateGuess(answerValue, guessValue) {
  const answer = normalizeWord(answerValue);
  const guess = normalizeWord(guessValue);
  if (!/^[A-Z]{5}$/.test(answer) || !/^[A-Z]{5}$/.test(guess)) {
    throw new TypeError("Answer and guess must each contain exactly five letters.");
  }

  const result = Array(WORD_LENGTH).fill("absent");
  const remaining = Object.create(null);

  for (let i = 0; i < WORD_LENGTH; i += 1) {
    if (guess[i] === answer[i]) {
      result[i] = "correct";
    } else {
      remaining[answer[i]] = (remaining[answer[i]] || 0) + 1;
    }
  }

  for (let i = 0; i < WORD_LENGTH; i += 1) {
    if (result[i] === "correct") continue;
    const letter = guess[i];
    if ((remaining[letter] || 0) > 0) {
      result[i] = "present";
      remaining[letter] -= 1;
    }
  }

  return result;
}

/**
 * Validates the canonical persisted/in-memory scoring row contract.
 * Rows must be plain records with exactly { word, feedback }; feedback
 * must be a dense five-element array of allowed status strings.
 *
 * This function validates structure and terminal solved-state consistency.
 * It cannot independently prove feedback correctness without the answer;
 * callers must supply rows produced by evaluateGuess().
 */
function assertPlainDataRecord(row, rowIndex) {
  if (row === null || typeof row !== "object" || Array.isArray(row)) throw new TypeError("Scoring row " + rowIndex + " must be a plain object.");
  const prototype = Object.getPrototypeOf(row);
  if (prototype !== Object.prototype && prototype !== null) throw new TypeError("Scoring row " + rowIndex + " must have a plain-record prototype.");
  const keys = Reflect.ownKeys(row);
  if (keys.length !== 2 || !keys.includes("word") || !keys.includes("feedback")) throw new TypeError("Scoring row " + rowIndex + " must contain exactly word and feedback.");
  for (const key of keys) {
    const descriptor = Object.getOwnPropertyDescriptor(row, key);
    if (!descriptor || !("value" in descriptor) || descriptor.enumerable !== true) throw new TypeError("Scoring row " + rowIndex + " must contain enumerable data properties only.");
  }
  return { word: Object.getOwnPropertyDescriptor(row, "word").value, feedback: Object.getOwnPropertyDescriptor(row, "feedback").value };
}

function assertCanonicalArray(value, label) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) {
    throw new TypeError(label + " must be an ordinary array.");
  }
}

function validateFeedbackArray(feedback, rowIndex) {
  assertCanonicalArray(feedback, "Scoring row " + rowIndex + " feedback");
  if (feedback.length !== WORD_LENGTH) throw new TypeError("Scoring row " + rowIndex + " feedback must contain exactly five statuses.");
  const keys = Reflect.ownKeys(feedback);
  if (keys.length !== WORD_LENGTH + 1 || !keys.includes("length")) throw new TypeError("Scoring row " + rowIndex + " feedback must be a dense array without extra properties.");
  const values = [];
  for (let position = 0; position < WORD_LENGTH; position += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(feedback, String(position));
    if (!descriptor || !("value" in descriptor) || descriptor.enumerable !== true) throw new TypeError("Scoring row " + rowIndex + " feedback must contain data elements only.");
    if (!FEEDBACK_STATUSES.has(descriptor.value)) throw new TypeError("Scoring row " + rowIndex + " contains an invalid feedback status.");
    values.push(descriptor.value);
  }
  return values;
}

function validateScoringRows(rows, solved) {
  if (typeof solved !== "boolean") throw new TypeError("The solved flag must be a boolean.");
  assertCanonicalArray(rows, "Scoring rows");
  if (rows.length < 1 || rows.length > MAX_ATTEMPTS) throw new TypeError("Scoring rows must contain between 1 and " + MAX_ATTEMPTS + " entries.");
  const validated = [];
  for (let rowIndex = 0; rowIndex < rows.length; rowIndex += 1) {
    const rowDescriptor = Object.getOwnPropertyDescriptor(rows, String(rowIndex));
    if (!rowDescriptor || !("value" in rowDescriptor) || rowDescriptor.enumerable !== true) throw new TypeError("Scoring rows must be a dense data array.");
    const row = assertPlainDataRecord(rowDescriptor.value, rowIndex);
    if (typeof row.word !== "string" || !/^[A-Z]{5}$/.test(row.word)) throw new TypeError("Scoring row " + rowIndex + " word must be five uppercase letters.");
    validated.push({ word: row.word, feedback: validateFeedbackArray(row.feedback, rowIndex) });
  }
  const rowKeys = Reflect.ownKeys(rows);
  if (rowKeys.length !== rows.length + 1 || !rowKeys.includes("length")) throw new TypeError("Scoring rows must not contain extra properties.");
  const finalRowSolved = validated[validated.length - 1].feedback.every((status) => status === "correct");
  if (finalRowSolved !== solved) throw new TypeError("The solved flag must match the final scoring row.");
  return validated;
}
export function scoreRound(rows, solved) {
  const validatedRows = validateScoringRows(rows, solved);
  if (!solved) return 0;

  const used = validatedRows.length;
  const exact = validatedRows.reduce(
    (sum, row) => sum + row.feedback.filter((status) => status === "correct").length,
    0
  );
  const score = 100 + Math.max(0, MAX_ATTEMPTS - used) * 20 + exact * 5;
  if (!Number.isSafeInteger(score) || score < 0) throw new RangeError("Calculated score is outside the safe integer range.");
  return score;
}

export function chooseDemoWord(random = Math.random, words = DEMO_WORDS) {
  if (!Array.isArray(words) || words.length === 0) {
    throw new RangeError("At least one demo answer is required.");
  }
  const sample = random();
  if (!Number.isFinite(sample) || sample < 0 || sample >= 1) {
    throw new RangeError("Random source must return a number in [0, 1).");
  }
  return words[Math.floor(sample * words.length)];
}

export function spinLetters(random = Math.random) {
  return Array.from({ length: WORD_LENGTH }, () => {
    const sample = random();
    if (!Number.isFinite(sample) || sample < 0 || sample >= 1) {
      throw new RangeError("Random source must return a number in [0, 1).");
    }
    return LETTERS[Math.floor(sample * LETTERS.length)];
  }).join("");
}
