// Open tests.html in a browser to run these tests against the real quiz.js.
// Rule 9 (phone screens) is about layout, so check it by hand.

let passed = 0;
let failed = 0;

function check(name, ok) {
  if (ok) passed++;
  else failed++;
  const line = document.createElement("li");
  line.textContent = (ok ? "PASS: " : "FAIL: ") + name;
  line.style.color = ok ? "green" : "red";
  document.getElementById("results").append(line);
}

function click(id) {
  document.getElementById(id).click();
}

function clickOption(option) {
  optionsBox.children[option].click();
}

function rightOption() {
  return order[current].answer;
}

function wrongOption() {
  return (order[current].answer + 1) % 4;
}

// Moves the deadline to now, instead of waiting 20 seconds.
function runOutOfTime() {
  deadline = Date.now();
}

// Plays a whole quiz with this many right answers. The rest are wrong.
function playQuiz(rightAnswers) {
  click("start-button");
  for (let i = 0; i < questions.length; i++) {
    clickOption(i < rightAnswers ? rightOption() : wrongOption());
    click("next-button");
  }
}

function wait(ms) {
  return new Promise((done) => setTimeout(done, ms));
}

async function runTests() {
  // The questions
  check("questions: there are 10", questions.length === 10);
  check("questions: each has 4 different options and a valid answer",
    questions.every((q) => new Set(q.options).size === 4 && q.options.length === 4 && q.options[q.answer] !== undefined));

  // Rules 1 and 6
  check("start: only the start screen shows", !screens.start.hidden && screens.question.hidden && screens.result.hidden);
  click("start-button");
  check("rule 1: Start shows question 1 of 10", !screens.question.hidden && screens.start.hidden && progressText.textContent === "Question 1 of 10");
  check("rule 1: there are 4 options", optionsBox.children.length === 4);
  check("rule 1: the timer starts at 20", timeText.textContent === "20");
  check("rule 6: Next is disabled before an answer", nextButton.disabled);
  click("next-button");
  nextQuestion();
  check("rule 6: Next does nothing before an answer", current === 0);

  // Rules 3 and 4
  clickOption(rightOption());
  check("rule 3: a right answer says Correct", feedbackText.textContent === "Correct!");
  check("rule 3: Next is enabled after an answer", !nextButton.disabled);
  clickOption(wrongOption());
  chooseAnswer(wrongOption());
  check("rule 4: a second click changes nothing", answers.length === 1 && feedbackText.textContent === "Correct!" && countScore() === 1);
  click("next-button");
  check("next: question 2 is open for an answer", progressText.textContent === "Question 2 of 10" && nextButton.disabled && !locked);
  clickOption(wrongOption());
  check("rule 3: a wrong answer shows the right one",
    feedbackText.textContent === "Wrong. The right answer is: " + order[current].options[rightOption()]);
  check("rule 3: the options are marked right and wrong",
    optionsBox.children[rightOption()].className === "right" && optionsBox.children[wrongOption()].className === "wrong");
  click("next-button");

  // Rule 5
  runOutOfTime();
  tick();
  check("rule 5: out of time shows a message and enables Next", feedbackText.textContent.startsWith("Time's up!") && !nextButton.disabled);
  check("rule 5: out of time counts as wrong", answers[2] === null && countScore() === 1);
  clickOption(rightOption());
  check("rule 5: no answer is accepted afterwards", answers.length === 3 && countScore() === 1);
  click("next-button");
  runOutOfTime();
  clickOption(rightOption());
  check("edge: a click just after time runs out is too late", answers[3] === null);
  click("next-button");
  deadline = Date.now() + 300;
  await wait(800);
  check("rule 5: the real timer notices by itself", locked && answers[4] === null && timeText.textContent === "0");
  click("next-button");
  clickOption(rightOption());
  deadline = Date.now() - 1;
  await wait(500);
  check("timer: it stops after an answer", answers.length === 6 && feedbackText.textContent === "Correct!");

  // Rule 2
  const previous = order;
  click("start-button");
  check("rule 2: a new quiz has a different order", !sameOrder(order, previous));
  check("rule 2: it has the same 10 questions", new Set(order).size === 10 && order.every((q) => questions.includes(q)));
  const realShuffle = shuffle;
  const before = order;
  let calls = 0;
  shuffle = (list) => (++calls === 1 ? [...before] : realShuffle(list));
  click("start-button");
  shuffle = realShuffle;
  check("edge: the same order twice is shuffled again", calls > 1 && !sameOrder(order, before));

  // Rule 7
  best = 0;
  playQuiz(7);
  const review = [...reviewList.children].map((item) => item.textContent);
  check("rule 7: the result screen shows the score",
    !screens.result.hidden && screens.question.hidden && document.getElementById("result-score").textContent === "You scored 7 out of 10");
  check("rule 7: the review lists all 10 questions in order", review.length === 10 && order.every((q, i) => review[i].includes(q.text)));
  check("rule 7: the review matches the score", review.filter((text) => text.includes("Right: ")).length === 7);
  check("rule 7: wrong answers show the right one", review.filter((text) => text.includes("Right answer: ")).length === 3);

  // Rule 8
  check("rule 8: a new best score is saved", localStorage.getItem(BEST_KEY) === "7" && loadBest() === 7);
  playQuiz(5);
  check("rule 8: a lower score does not replace it", localStorage.getItem(BEST_KEY) === "7");
  check("rule 8: the result screen shows the best score", document.getElementById("result-best").textContent === "Best score: 7 out of 10");
  playQuiz(10);
  check("rule 8: a higher score does", localStorage.getItem(BEST_KEY) === "10" && document.getElementById("result-best").textContent === "New best score!");
  for (const bad of ["abc", "-5", "1.5", "11", ""]) {
    localStorage.setItem(BEST_KEY, bad);
    check('edge: a saved best score of "' + bad + '" becomes 0', loadBest() === 0);
  }
  localStorage.removeItem(BEST_KEY);
  check("edge: no saved best score becomes 0", loadBest() === 0);

  const realSetItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function () { throw new Error("blocked"); };
  best = 0;
  playQuiz(3);
  Storage.prototype.setItem = realSetItem;
  check("edge: if saving is blocked, the result still shows, with a warning", !screens.result.hidden && warningText.textContent !== "");

  // Code in a question
  order = [questions.find((q) => q.options.includes("<h1>"))];
  current = 0;
  answers = [];
  showQuestion();
  check("edge: <h1> is shown as text", optionsBox.textContent.includes("<h1>") && !optionsBox.querySelector("h1"));
  check("last question: the button says See results", nextButton.textContent === "See results");
}

// Keep the player's real best score safe while the tests change it.
const realBest = localStorage.getItem(BEST_KEY);
runTests()
  .catch((error) => check("the tests stopped early: " + error.message, false))
  .finally(() => {
    clearInterval(timer);
    if (realBest === null) localStorage.removeItem(BEST_KEY);
    else localStorage.setItem(BEST_KEY, realBest);
    document.getElementById("summary").textContent = passed + " passed, " + failed + " failed";
  });
