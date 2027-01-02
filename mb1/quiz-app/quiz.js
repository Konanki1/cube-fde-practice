// ---------- Settings ----------

const SECONDS_PER_QUESTION = 20;
const BEST_KEY = "quiz-best-score";

// ---------- Parts of the page ----------

const screens = {
  start: document.getElementById("start-screen"),
  question: document.getElementById("question-screen"),
  result: document.getElementById("result-screen"),
};
const progressText = document.getElementById("progress");
const timeText = document.getElementById("time");
const questionText = document.getElementById("question-text");
const optionsBox = document.getElementById("options");
const feedbackText = document.getElementById("feedback");
const nextButton = document.getElementById("next-button");
const reviewList = document.getElementById("review");
const warningText = document.getElementById("warning");

// ---------- What the quiz remembers ----------

let order = [];      // the questions in the order of this quiz
let current = 0;     // which question is showing, counting from 0
let answers = [];    // the option chosen for each question, or null if time ran out
let locked = false;  // true once the current question is answered or out of time
let deadline = 0;    // the moment the current question runs out of time
let timer;
let best = loadBest();

// ---------- Starting ----------

function startQuiz() {
  const previous = order;
  do {
    order = shuffle(questions);
  } while (sameOrder(order, previous)); // very rare, but then shuffle once more
  current = 0;
  answers = [];
  showScreen("question");
  showQuestion();
}

// Returns a shuffled copy. Goes from the end to the start, swapping each
// item with a random one at or before its own position.
function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function sameOrder(a, b) {
  return a.length === b.length && a.every((item, i) => item === b[i]);
}

function showScreen(name) {
  for (const key in screens) screens[key].hidden = key !== name;
}

// ---------- One question ----------

function showQuestion() {
  const question = order[current];
  locked = false;
  progressText.textContent = "Question " + (current + 1) + " of " + order.length;
  questionText.textContent = question.text;
  feedbackText.textContent = "";
  nextButton.disabled = true;
  nextButton.textContent = current === order.length - 1 ? "See results" : "Next";

  optionsBox.replaceChildren(); // remove the old options
  question.options.forEach(function (text, option) {
    const button = document.createElement("button");
    button.textContent = text; // not innerHTML, so "<h1>" is shown as text
    button.addEventListener("click", () => chooseAnswer(option));
    optionsBox.append(button);
  });

  deadline = Date.now() + SECONDS_PER_QUESTION * 1000;
  clearInterval(timer); // never have two timers running
  timer = setInterval(tick, 200);
  tick();
}

// Compares the clock with the deadline. Counting ticks would go wrong in a
// background tab, where browsers slow timers down.
function tick() {
  const left = deadline - Date.now();
  timeText.textContent = Math.max(0, Math.ceil(left / 1000));
  if (left <= 0) lockQuestion(null);
}

function chooseAnswer(option) {
  if (locked) return;
  // The time can run out just before the next tick notices.
  const outOfTime = Date.now() >= deadline;
  lockQuestion(outOfTime ? null : option);
}

// Ends the question. "option" is null when time ran out.
function lockQuestion(option) {
  const question = order[current];
  locked = true;
  clearInterval(timer);
  answers.push(option);

  const rightText = "The right answer is: " + question.options[question.answer];
  if (option === question.answer) feedbackText.textContent = "Correct!";
  else if (option === null) feedbackText.textContent = "Time's up! " + rightText;
  else feedbackText.textContent = "Wrong. " + rightText;

  [...optionsBox.children].forEach(function (button, i) {
    button.disabled = true;
    if (i === question.answer) button.className = "right";
    else if (i === option) button.className = "wrong";
  });
  nextButton.disabled = false;
}

function nextQuestion() {
  if (!locked) return;
  current++;
  if (current < order.length) showQuestion();
  else showResult();
}

// ---------- Result ----------

function countScore() {
  return order.filter((question, i) => answers[i] === question.answer).length;
}

function showResult() {
  const score = countScore();
  const isNewBest = score > best;
  if (isNewBest) {
    best = score;
    saveBest();
  }
  document.getElementById("result-score").textContent = "You scored " + score + " out of " + order.length;
  document.getElementById("result-best").textContent = isNewBest ? "New best score!" : getBestText();

  reviewList.replaceChildren();
  order.forEach(function (question, i) {
    const isRight = answers[i] === question.answer;
    const item = document.createElement("li");
    const chosen = answers[i] === null ? "no answer, time ran out" : question.options[answers[i]];
    addLine(item, question.text);
    addLine(item, (isRight ? "Right: " : "Wrong: ") + chosen, isRight ? "right-text" : "wrong-text");
    if (!isRight) addLine(item, "Right answer: " + question.options[question.answer]);
    reviewList.append(item);
  });
  showScreen("result");
}

function addLine(parent, text, className = "") {
  const line = document.createElement("p");
  line.textContent = text;
  line.className = className;
  parent.append(line);
}

// ---------- Best score ----------

function getBestText() {
  return best === 0 ? "No best score yet." : "Best score: " + best + " out of " + questions.length;
}

function loadBest() {
  try {
    const saved = Number(localStorage.getItem(BEST_KEY));
    return Number.isInteger(saved) && saved >= 0 && saved <= questions.length ? saved : 0;
  } catch (error) {
    showSaveWarning();
    return 0;
  }
}

function saveBest() {
  try {
    localStorage.setItem(BEST_KEY, String(best));
  } catch (error) {
    showSaveWarning();
  }
}

function showSaveWarning() {
  warningText.textContent = "Your browser is blocking saved data, so the best score cannot be saved.";
}

// ---------- Run ----------

document.getElementById("start-button").addEventListener("click", startQuiz);
document.getElementById("again-button").addEventListener("click", startQuiz);
nextButton.addEventListener("click", nextQuestion);
document.getElementById("start-best").textContent = getBestText();
