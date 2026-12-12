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

export function scoreRound(rows, solved) {
  if (!solved) return 0;
  const used = rows.length;
  const exact = rows.reduce(
    (sum, row) => sum + row.feedback.filter((status) => status === "correct").length,
    0
  );
  return 100 + Math.max(0, MAX_ATTEMPTS - used) * 20 + exact * 5;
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
