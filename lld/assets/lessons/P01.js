(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P01",
  "summary": "Given a move, update the board and detect a winner.",
  "slides": [
    {
      "title": "Tic-Tac-Toe",
      "text": "Given a move, update the board and detect a winner.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Board validates coordinates and occupancy; Game owns turn and outcome. Check row, column and two diagonals after each move.",
      "code": "record Move(int row, int col, char player) {}"
    },
    {
      "title": "Trade-off",
      "text": "Scanning lines is simpler than tracking counters; counters reduce work on large boards."
    },
    {
      "title": "Hands-on exercise",
      "text": "Test occupied cells, diagonal win, draw and move after a win."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Given a move, update the board and detect a winner.",
      "a": [
        "Board validates coordinates and occupancy; Game owns turn and outcome. Check row, column and two diagonals after each move.",
        "Scanning lines is simpler than tracking counters; counters reduce work on large boards."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Board validates coordinates and occupancy; Game owns turn and outcome. Check row, column and two diagonals after each move.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Scanning lines is simpler than tracking counters; counters reduce work on large boards."
    ]
  ],
  "recap": [
    "Board validates coordinates and occupancy; Game owns turn and outcome. Check row, column and two diagonals after each move.",
    "Scanning lines is simpler than tracking counters; counters reduce work on large boards.",
    "Test occupied cells, diagonal win, draw and move after a win."
  ]
});
})();
