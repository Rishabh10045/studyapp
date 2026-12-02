(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P04",
  "summary": "Route log events by level and sink.",
  "slides": [
    {
      "title": "Logger",
      "text": "Route log events by level and sink.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Use immutable events, filtering and sink interfaces. Bound any background buffer and define behavior when a sink is slow.",
      "code": "record LogEvent(String level, String message) {}"
    },
    {
      "title": "Trade-off",
      "text": "Async buffering reduces caller latency but can lose buffered events on crashes."
    },
    {
      "title": "Hands-on exercise",
      "text": "Use a slow test sink and verify overflow and flush behavior."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Route log events by level and sink.",
      "a": [
        "Use immutable events, filtering and sink interfaces. Bound any background buffer and define behavior when a sink is slow.",
        "Async buffering reduces caller latency but can lose buffered events on crashes."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Use immutable events, filtering and sink interfaces. Bound any background buffer and define behavior when a sink is slow.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Async buffering reduces caller latency but can lose buffered events on crashes."
    ]
  ],
  "recap": [
    "Use immutable events, filtering and sink interfaces. Bound any background buffer and define behavior when a sink is slow.",
    "Async buffering reduces caller latency but can lose buffered events on crashes.",
    "Use a slow test sink and verify overflow and flush behavior."
  ]
});
})();
