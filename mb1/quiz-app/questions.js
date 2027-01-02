// "answer" is the position of the right option, counting from 0.
const questions = [
  // Git
  {
    text: "Which command saves staged changes as a commit?",
    options: ["git add", "git commit", "git push", "git status"],
    answer: 1,
  },
  {
    text: "Which command copies a GitHub repository to your laptop for the first time?",
    options: ["git merge", "git branch", "git clone", "git log"],
    answer: 2,
  },
  {
    text: "Which command creates a new branch called quiz and switches to it?",
    options: ["git switch -c quiz", "git branch -d quiz", "git merge quiz", "git add quiz"],
    answer: 0,
  },
  {
    text: "What is a pull request?",
    options: [
      "A command that downloads a repository",
      "A backup of your laptop",
      "A way to delete a branch",
      "A request to review your changes and merge them",
    ],
    answer: 3,
  },

  // Python
  {
    text: 'What does len("snake") return?',
    options: ["4", "5", "6", "An error"],
    answer: 1,
  },
  {
    text: "Which Python type stores pairs of keys and values?",
    options: ["list", "tuple", "dict", "int"],
    answer: 2,
  },
  {
    text: "What happens when Python runs 10 / 0?",
    options: ["The result is 0", "The result is 10", "The result is infinity", "It raises a ZeroDivisionError"],
    answer: 3,
  },

  // Web pages
  {
    text: "Which HTML tag is for the main heading of a page?",
    options: ["<h6>", "<head>", "<h1>", "<footer>"],
    answer: 2,
  },
  {
    text: "Which language sets the colours and layout of a web page?",
    options: ["CSS", "Python", "JSON", "SQL"],
    answer: 0,
  },
  {
    text: "What does localStorage do?",
    options: [
      "Makes the page load faster",
      "Keeps data in the browser after the page is closed",
      "Sends data to a server",
      "Deletes old files",
    ],
    answer: 1,
  },
];
