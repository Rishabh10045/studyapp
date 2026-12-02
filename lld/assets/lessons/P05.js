(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P05",
  "summary": "Borrow and return a physical copy of a title.",
  "slides": [
    {
      "title": "Library Management",
      "text": "Borrow and return a physical copy of a title.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Separate book metadata, physical copies and loans. Borrow changes one copy and creates a loan atomically. Return closes the active loan.",
      "code": "record Loan(String copyId, String memberId, java.time.Instant dueAt) {}"
    },
    {
      "title": "Trade-off",
      "text": "Early support for reservations and fines can complicate a simple lending model."
    },
    {
      "title": "Hands-on exercise",
      "text": "Test last-copy contention, duplicate return, and overdue calculation with an injected clock."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Borrow and return a physical copy of a title.",
      "a": [
        "Separate book metadata, physical copies and loans. Borrow changes one copy and creates a loan atomically. Return closes the active loan.",
        "Early support for reservations and fines can complicate a simple lending model."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Separate book metadata, physical copies and loans. Borrow changes one copy and creates a loan atomically. Return closes the active loan.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Early support for reservations and fines can complicate a simple lending model."
    ]
  ],
  "recap": [
    "Separate book metadata, physical copies and loans. Borrow changes one copy and creates a loan atomically. Return closes the active loan.",
    "Early support for reservations and fines can complicate a simple lending model.",
    "Test last-copy contention, duplicate return, and overdue calculation with an injected clock."
  ]
});
})();
