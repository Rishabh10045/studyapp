(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "J35",
  "summary": "Create an immutable batch configuration.",
  "slides": [
    {
      "title": "Java design idioms",
      "text": "Create an immutable batch configuration.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Validate through a static factory. Make defensive copies of mutable collections and use meaningful names for alternative construction paths.",
      "code": "List<String> stable = List.copyOf(input);"
    },
    {
      "title": "Trade-off",
      "text": "A record is shallowly immutable. Copy nested mutable values when callers can modify them."
    },
    {
      "title": "Hands-on exercise",
      "text": "Test that mutating the caller's list leaves the configuration unchanged."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Create an immutable batch configuration.",
      "a": [
        "Validate through a static factory. Make defensive copies of mutable collections and use meaningful names for alternative construction paths.",
        "A record is shallowly immutable. Copy nested mutable values when callers can modify them."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Validate through a static factory. Make defensive copies of mutable collections and use meaningful names for alternative construction paths.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "A record is shallowly immutable. Copy nested mutable values when callers can modify them."
    ]
  ],
  "recap": [
    "Validate through a static factory. Make defensive copies of mutable collections and use meaningful names for alternative construction paths.",
    "A record is shallowly immutable. Copy nested mutable values when callers can modify them.",
    "Test that mutating the caller's list leaves the configuration unchanged."
  ]
});
})();
