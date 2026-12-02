(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P14",
  "summary": "Validate a move while keeping board and game rules testable.",
  "slides": [
    {
      "title": "Chess",
      "text": "Validate a move while keeping board and game rules testable.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Separate piece movement from game rules such as king safety and turn order. Apply a candidate move to a copy or revert it before committing.",
      "code": "record Square(int rank, int file) {}"
    },
    {
      "title": "Trade-off",
      "text": "Per-piece strategies help basic movement, while whole-position rules still belong to the game logic."
    },
    {
      "title": "Hands-on exercise",
      "text": "Test pinned pieces, promotion, castling restrictions and checkmate."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Validate a move while keeping board and game rules testable.",
      "a": [
        "Separate piece movement from game rules such as king safety and turn order. Apply a candidate move to a copy or revert it before committing.",
        "Per-piece strategies help basic movement, while whole-position rules still belong to the game logic."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Separate piece movement from game rules such as king safety and turn order. Apply a candidate move to a copy or revert it before committing.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Per-piece strategies help basic movement, while whole-position rules still belong to the game logic."
    ]
  ],
  "recap": [
    "Separate piece movement from game rules such as king safety and turn order. Apply a candidate move to a copy or revert it before committing.",
    "Per-piece strategies help basic movement, while whole-position rules still belong to the game logic.",
    "Test pinned pieces, promotion, castling restrictions and checkmate."
  ]
});
})();
