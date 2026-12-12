import {
  MAX_ATTEMPTS,
  VALID_GUESSES,
  chooseDemoWord,
  evaluateGuess,
  isValidGuess,
  scoreRound,
  spinLetters
} from "./engine.mjs";

const $ = (selector) => document.querySelector(selector);
const inputs = [...document.querySelectorAll(".letter-reel")];
const board = $("#guess-board");
const status = $("#game-status");
const scoreDisplay = $("#score");
const attemptsDisplay = $("#attempts");
const submitButton = $("#submit-button");
const resultPanel = $("#result-panel");

let answer = chooseDemoWord();
let rows = [];
let totalScore = 0;
let roundNumber = 1;
let finished = false;

function currentGuess() {
  return inputs.map((input) => input.value.toUpperCase()).join("");
}

function setGuess(value) {
  const letters = String(value).toUpperCase().replace(/[^A-Z]/g, "").slice(0, 5);
  inputs.forEach((input, index) => {
    input.value = letters[index] || "";
  });
}

function renderBoard() {
  board.replaceChildren();
  rows.forEach((row) => {
    const line = document.createElement("div");
    line.className = "guess-row";
    line.setAttribute("aria-label", `Guess ${row.word}`);
    [...row.word].forEach((letter, index) => {
      const cell = document.createElement("span");
      cell.className = `guess-cell ${row.feedback[index]}`;
      cell.textContent = letter;
      line.append(cell);
    });
    board.append(line);
  });
}

function renderAttempts() {
  const dots = [...attemptsDisplay.children];
  dots.forEach((dot, index) => {
    dot.classList.toggle("active", index === rows.length && !finished);
    dot.classList.toggle("used", index < rows.length);
  });
  attemptsDisplay.setAttribute(
    "aria-label",
    finished ? "Round complete" : `${MAX_ATTEMPTS - rows.length} attempts remaining`
  );
}

function setInputsEnabled(enabled) {
  inputs.forEach((input) => { input.disabled = !enabled; });
  submitButton.disabled = !enabled;
  $("#spin-button").disabled = !enabled;
  $("#clear-button").disabled = !enabled;
}

function finishRound(won) {
  finished = true;
  setInputsEnabled(false);
  const earned = won ? scoreRound(rows, true) : 0;
  totalScore += earned;
  scoreDisplay.textContent = String(totalScore).padStart(4, "0");
  $("#result-eyebrow").textContent = won ? "LEGACY POINTS EARNED" : "ROUND COMPLETE";
  $("#result-title").textContent = won ? "WORD SOLVED" : "KEEP BUILDING";
  $("#result-copy").textContent = won
    ? `You found ${answer} in ${rows.length} attempt(s) and earned ${earned} points.`
    : `The word was ${answer}. Your next round is ready when you are.`;
  resultPanel.hidden = false;
  status.textContent = won
    ? "Excellent wordplay. Round complete."
    : "Six attempts used. Review the clues and try another round.";
  renderAttempts();
}

function resetRound() {
  answer = chooseDemoWord();
  rows = [];
  finished = false;
  resultPanel.hidden = true;
  $("#round-label").textContent = `ROUND ${String(roundNumber).padStart(2, "0")}`;
  status.textContent = "Spin the reels or type a five-letter word to begin.";
  setGuess("");
  renderBoard();
  renderAttempts();
  setInputsEnabled(true);
  inputs[0].focus();
}

inputs.forEach((input, index) => {
  input.addEventListener("input", () => {
    input.value = input.value.toUpperCase().replace(/[^A-Z]/g, "").slice(-1);
    if (input.value && index < inputs.length - 1) inputs[index + 1].focus();
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Backspace" && !input.value && index > 0) {
      inputs[index - 1].focus();
    }
    if (event.key === "Enter") {
      event.preventDefault();
      $("#guess-form").requestSubmit();
    }
  });
});

$("#spin-button").addEventListener("click", () => {
  if (finished) return;
  setGuess(spinLetters());
  inputs[0].focus();
  status.textContent = "Letters spun. Edit the reels or submit a valid five-letter word.";
});

$("#clear-button").addEventListener("click", () => {
  if (finished) return;
  setGuess("");
  inputs[0].focus();
  status.textContent = "Reels cleared. Enter a five-letter guess.";
});

$("#guess-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (finished) return;
  const guess = currentGuess();
  if (!isValidGuess(guess, VALID_GUESSES)) {
    status.textContent = "Enter a valid five-letter word from the demo dictionary.";
    inputs.find((input) => !input.value)?.focus();
    return;
  }

  const feedback = evaluateGuess(answer, guess);
  rows.push({ word: guess, feedback });
  renderBoard();
  renderAttempts();
  setGuess("");

  if (guess === answer) {
    finishRound(true);
  } else if (rows.length >= MAX_ATTEMPTS) {
    finishRound(false);
  } else {
    status.textContent = `${MAX_ATTEMPTS - rows.length} attempts remaining. Use the color clues to refine your next guess.`;
    inputs[0].focus();
  }
});

$("#next-round").addEventListener("click", () => {
  roundNumber += 1;
  resetRound();
});

resetRound();
