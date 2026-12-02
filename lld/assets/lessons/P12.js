(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P12",
  "summary": "Dispatch cars to floor requests without starving callers.",
  "slides": [
    {
      "title": "Elevator System",
      "text": "Dispatch cars to floor requests without starving callers.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Separate hall requests from car destinations. Give each car position, direction and door state. Inject a dispatch policy.",
      "code": "record HallCall(int floor, Direction direction) {}"
    },
    {
      "title": "Trade-off",
      "text": "Nearest-car is easy but ignores load and direction. More advanced dispatch needs fairness measurement."
    },
    {
      "title": "Hands-on exercise",
      "text": "Simulate repeated hall requests while a car is moving and assert door safety and eventual service."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Dispatch cars to floor requests without starving callers.",
      "a": [
        "Separate hall requests from car destinations. Give each car position, direction and door state. Inject a dispatch policy.",
        "Nearest-car is easy but ignores load and direction. More advanced dispatch needs fairness measurement."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Separate hall requests from car destinations. Give each car position, direction and door state. Inject a dispatch policy.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Nearest-car is easy but ignores load and direction. More advanced dispatch needs fairness measurement."
    ]
  ],
  "recap": [
    "Separate hall requests from car destinations. Give each car position, direction and door state. Inject a dispatch policy.",
    "Nearest-car is easy but ignores load and direction. More advanced dispatch needs fairness measurement.",
    "Simulate repeated hall requests while a car is moving and assert door safety and eventual service."
  ]
});
})();
