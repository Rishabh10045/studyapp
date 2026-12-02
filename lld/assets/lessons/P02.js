(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P02",
  "summary": "Advance a player and apply the snake or ladder on their landing square.",
  "slides": [
    {
      "title": "Snake and Ladder",
      "text": "Advance a player and apply the snake or ladder on their landing square.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Separate Board, Dice and Game. Inject a deterministic dice roll in tests. Define exact-finish and chained jump rules.",
      "code": "interface Dice { int roll(); }"
    },
    {
      "title": "Trade-off",
      "text": "A generic rule engine buys flexibility only when game rules actually vary."
    },
    {
      "title": "Hands-on exercise",
      "text": "Test reaching the end, overshoot, and jumps that would form cycles."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Advance a player and apply the snake or ladder on their landing square.",
      "a": [
        "Separate Board, Dice and Game. Inject a deterministic dice roll in tests. Define exact-finish and chained jump rules.",
        "A generic rule engine buys flexibility only when game rules actually vary."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Separate Board, Dice and Game. Inject a deterministic dice roll in tests. Define exact-finish and chained jump rules.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "A generic rule engine buys flexibility only when game rules actually vary."
    ]
  ],
  "recap": [
    "Separate Board, Dice and Game. Inject a deterministic dice roll in tests. Define exact-finish and chained jump rules.",
    "A generic rule engine buys flexibility only when game rules actually vary.",
    "Test reaching the end, overshoot, and jumps that would form cycles."
  ]
});
})();
