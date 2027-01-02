# Timed Quiz App

A quiz that runs in the browser: 10 questions about Git, Python and web pages, with 20 seconds for each one. At the end you see your score and a review of every answer.

## Run it

There is nothing to install. Open `index.html` in Chrome, Edge or Firefox (double-click it in your file explorer).

1. Click **Start**.
2. Click an answer before the 20 seconds run out.
3. Click **Next** to go on.

The questions come in a different order each time. Your best score is saved in your browser.

## Change the questions

Edit `questions.js`. Each question needs 4 options, and `answer` is the position of the right one, counting from 0. The tests expect 10 questions.

## Test it

Open `tests.html` in a browser. It checks the rules against the real `quiz.js` and shows how many tests passed.

To check the phone layout, open `index.html`, press F12, turn on the device toolbar and set the width to 320.

## Files

| File | What it is |
|---|---|
| `index.html` | The page, with all three screens |
| `style.css` | Colours and layout |
| `questions.js` | The questions |
| `quiz.js` | The rules, the timer and what is shown |
| `tests.html`, `tests.js` | The tests |

The plan is in `design/quiz-app/`.

## What I learned

- **Screens:** one page can hold all three screens, showing one and hiding the others.
- **Timer:** saving the moment when time runs out is safer than counting down, because browsers slow timers in background tabs.
- **Locking an answer:** answering and running out of time both go through one function, so a question can only end once.
- **Browser storage:** `localStorage` keeps the best score after a reload, but the saved value has to be checked before it is used.
