# Timed Quiz App: Requirements

## Goal

A quiz that runs in a web browser. It shows one question at a time with a 20-second timer, then a result screen with the score and a review of every answer.

## Screens

| Screen | What it shows |
|---|---|
| Start | The best score and a Start button |
| Question | "Question 1 of 10", the seconds left, the question, 4 options and a Next button |
| Result | The score, the best score, a review of each answer and a Start again button |

## Rules

| # | If the user does this | This must happen |
|---|---|---|
| 1 | Clicks Start | Question 1 of 10 appears with 4 options |
| 2 | Starts the quiz again | The questions come in a different order |
| 3 | Clicks an option | Right or wrong is shown and the answer locks |
| 4 | Tries to click another option | Nothing changes |
| 5 | Does not answer for 20 seconds | It counts as wrong and Next is enabled |
| 6 | Clicks Next before answering | Not allowed: the button is disabled |
| 7 | Finishes the last question | The score and a review of each answer are shown |
| 8 | Beats the best score and reloads the page | The new best score is still shown |
| 9 | Opens it on a phone-sized screen | Everything fits without sideways scrolling |

## Details we decided

The brief leaves these open.

- There are 10 questions: 4 about Git, 3 about Python and 3 about web pages. Every quiz uses all 10.
- Only the questions are shuffled. The 4 options of a question stay in the same order.
- Each right answer is worth 1 point, so the best possible score is 10.
- After a wrong answer, or when time runs out, the right answer is shown.
- The timer stops when the user answers. Each question starts again at 20 seconds.
- The quiz does not move on by itself. The user always clicks Next.
- On question 10, the button says "See results" instead of "Next".
- Right and wrong are shown in words as well as colour, so colour is not the only clue.
- The review shows each question, the user's answer and the right answer, in the order they were asked.

## Error and edge cases

| Situation | What must happen |
|---|---|
| The user switches to another tab during a question | The timer keeps counting real time |
| An option is clicked just after the time runs out | It counts as out of time |
| An option is clicked twice quickly | Only the first click counts |
| The page is reloaded during a quiz | The quiz goes back to the start screen; the unfinished score is not saved |
| The score equals the best score, or is lower | The best score does not change |
| The saved best score is missing or is not a whole number from 0 to 10 | The best score starts at 0 |
| The browser blocks saved data | The quiz still works, and a message says the best score cannot be saved |
| A question contains code such as `<h1>` | It is shown as text |

## How I will check each rule

| Rule | Check |
|---|---|
| 1 | Click Start: "Question 1 of 10" and 4 options are shown |
| 2 | Note the first three questions, finish, and start again: the order has changed |
| 3 | Click a right answer, and a wrong one on the next question: each shows the correct message |
| 4 | After answering, click the other options: the message and the score stay the same |
| 5 | Wait 20 seconds: "Time's up" appears and Next can be clicked |
| 6 | Before answering, try to click Next: nothing happens |
| 7 | Answer question 10 and click See results: the score matches the review, which lists 10 answers |
| 8 | Beat the best score and reload: the start screen shows the new best score |
| 9 | In the browser tools, set the width to 320 pixels: no screen scrolls sideways |

## Not included

Choosing a topic, a progress bar, and the 1 to 4 keys.
