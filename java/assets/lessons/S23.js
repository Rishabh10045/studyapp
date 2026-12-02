(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S23",
  "summary": "Connect an app to a trusted tool service.",
  "slides": [
    {
      "title": "Model Context Protocol",
      "text": "Connect an app to a trusted tool service.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Inventory the service capabilities, scope credentials, set deadlines and verify the tool input and output at the boundary. Start with one allowlisted read-only tool.",
      "code": "record ToolResult(String source, String content) {}"
    },
    {
      "title": "Trade-off",
      "text": "Tool metadata and results may contain untrusted instructions. The app still owns authorization and approval for sensitive actions."
    },
    {
      "title": "Hands-on exercise",
      "text": "Exercise an allowed tool, an unavailable tool and timeout handling against a local service."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Connect an app to a trusted tool service.",
      "a": [
        "Inventory the service capabilities, scope credentials, set deadlines and verify the tool input and output at the boundary. Start with one allowlisted read-only tool.",
        "Tool metadata and results may contain untrusted instructions. The app still owns authorization and approval for sensitive actions."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Inventory the service capabilities, scope credentials, set deadlines and verify the tool input and output at the boundary. Start with one allowlisted read-only tool.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Tool metadata and results may contain untrusted instructions. The app still owns authorization and approval for sensitive actions."
    ]
  ],
  "recap": [
    "Inventory the service capabilities, scope credentials, set deadlines and verify the tool input and output at the boundary. Start with one allowlisted read-only tool.",
    "Tool metadata and results may contain untrusted instructions. The app still owns authorization and approval for sensitive actions.",
    "Exercise an allowed tool, an unavailable tool and timeout handling against a local service."
  ]
});
})();
