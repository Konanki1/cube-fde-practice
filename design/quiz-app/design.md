# Timed Quiz App: Design

Based on [requirements.md](requirements.md).

## Language and libraries

HTML, CSS and JavaScript, with no libraries. There is nothing to install: open `index.html` in a browser. The best score is kept in the browser's `localStorage`.

## Folder structure

```
mb1/quiz-app/
  index.html      the page, with all three screens
  style.css       colours and layout
  questions.js    the 10 questions
  quiz.js         the rules, the timer and what is shown
  tests.html      opens in a browser and runs the tests
  tests.js        the tests for quiz.js
  README.md       what it does, how to run it, what I learned
```

The questions have their own file, so they can be changed without touching the rules.

## One question

```js
{
  text: "Which command saves staged changes as a commit?",
  options: ["git add", "git commit", "git push", "git status"],
  answer: 1,   // position in the list, counting from 0: "git commit"
}
```

## What the quiz remembers

| Name | Meaning |
|---|---|
| `order` | The questions in the order of this quiz |
| `current` | Which question is showing, counting from 0 |
| `answers` | The option chosen for each question so far, or `null` if time ran out |
| `locked` | True once the current question is answered or out of time |
| `deadline` | The moment the current question runs out of time |
| `best` | The best score |

The score is not stored. It is counted from `answers`, so the score and the review can never disagree.

## Functions in quiz.js

| Function | What it does | Rules |
|---|---|---|
| `startQuiz()` | Shuffles the questions and shows the first one | 1, 2 |
| `shuffle(list)` | Returns a shuffled copy | 2 |
| `showScreen(name)` | Shows one screen and hides the other two | all |
| `showQuestion()` | Shows the question and options, disables Next, starts the timer | 1, 6 |
| `tick()` | Updates the seconds left and checks if time is up | 5 |
| `chooseAnswer(option)` | Ignores the click if locked; otherwise records the answer | 3, 4 |
| `lockQuestion(option)` | Stops the timer, shows right or wrong, enables Next | 3, 4, 5 |
| `nextQuestion()` | Goes to the next question, or to the results | 6, 7 |
| `countScore()` | Counts the right answers | 7 |
| `showResult()` | Shows the score and review, and updates the best score | 7, 8 |
| `loadBest()` and `saveBest()` | Read and write the best score safely | 8 |

## Flow

```
Open page -> load best score -> START SCREEN
                                     |
                                click Start
                                     v
                             shuffle questions <-----------------+
                                     |                           |
                                     v                           |
      +-----------------------> QUESTION                         |
      |                   Next disabled, 20 s timer              |
      |                      /              \                    |
      |              click an option     time runs out           |
      |                      \              /                    |
      |                       v            v                     |
      |                lock, show right or wrong                 |
      |                      enable Next                         |
      |                          |                               |
      |                     click Next                           |
      |                          v                               |
      +---- yes ---- more questions?                             |
                                 | no                            |
                                 v                               |
                          RESULT + REVIEW                        |
                     save the score if it is best                |
                                 |                               |
                                 +------ click Start again ------+
```

## Four choices worth explaining

**The timer uses a deadline.** Taking 1 off a counter every second goes wrong in a background tab, because browsers slow timers down there. Instead, we save the moment time runs out and compare it with the clock.

**Answering and running out of time share one function.** Both end in `lockQuestion()`, so a question can only be locked once, in one place.

**The order is checked after shuffling.** A shuffle can, very rarely, give the same order again. If it does, we shuffle once more, so rule 2 always holds.

**Text is added with `textContent`, not `innerHTML`.** Otherwise a question about `<h1>` would create a real heading instead of showing the text.

## Test plan

Build in this order, and open the page after each step.

| Step | Build | Check |
|---|---|---|
| 1 | The three screens and the questions | The start screen shows; every question has 4 options and a valid answer |
| 2 | Start and show a question | Rules 1, 2 and 6 |
| 3 | Choose and lock an answer | Rules 3 and 4 |
| 4 | Timer | Rule 5, and a click just after time runs out |
| 5 | Result and review | Rule 7 |
| 6 | Best score | Rule 8, and a saved value changed to `abc` in the browser tools |
| 7 | Phone layout | Rule 9, at 320 pixels wide |

`tests.html` checks the rules automatically. Its timer tests move the deadline instead of waiting 20 seconds each time. At the end, also go through every rule in `requirements.md` once by hand, including one real 20-second wait.
