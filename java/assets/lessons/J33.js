(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "J33",
  "summary": "Find methods marked for registration.",
  "slides": [
    {
      "title": "Reflection and annotations",
      "text": "Find methods marked for registration.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Use runtime-retained annotations, inspect public methods, validate signatures once at startup and cache metadata.",
      "code": "method.isAnnotationPresent(Handler.class);"
    },
    {
      "title": "Trade-off",
      "text": "Reflection weakens compile-time guarantees. Strong module boundaries can restrict access."
    },
    {
      "title": "Hands-on exercise",
      "text": "Create a runtime annotation and test invalid method signatures."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Find methods marked for registration.",
      "a": [
        "Use runtime-retained annotations, inspect public methods, validate signatures once at startup and cache metadata.",
        "Reflection weakens compile-time guarantees. Strong module boundaries can restrict access."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Use runtime-retained annotations, inspect public methods, validate signatures once at startup and cache metadata.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Reflection weakens compile-time guarantees. Strong module boundaries can restrict access."
    ]
  ],
  "recap": [
    "Use runtime-retained annotations, inspect public methods, validate signatures once at startup and cache metadata.",
    "Reflection weakens compile-time guarantees. Strong module boundaries can restrict access.",
    "Create a runtime annotation and test invalid method signatures."
  ]
});
})();
