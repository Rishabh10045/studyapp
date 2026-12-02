(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S24",
  "summary": "Decide whether a new extractor is better than a deterministic baseline.",
  "slides": [
    {
      "title": "Evaluating AI features",
      "text": "Decide whether a new extractor is better than a deterministic baseline.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Version a labeled dataset. Compare exact match or field-level precision and recall, evidence accuracy, parse errors, latency and cost.",
      "code": "record EvaluationResult(int correctFields, int totalFields, long latencyMs) {}"
    },
    {
      "title": "Trade-off",
      "text": "A higher average can hide regressions on important cases. Inspect error slices and rerun the same dataset after changes."
    },
    {
      "title": "Hands-on exercise",
      "text": "Include missing fields and ambiguous examples, then record failures rather than discarding them."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Decide whether a new extractor is better than a deterministic baseline.",
      "a": [
        "Version a labeled dataset. Compare exact match or field-level precision and recall, evidence accuracy, parse errors, latency and cost.",
        "A higher average can hide regressions on important cases. Inspect error slices and rerun the same dataset after changes."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Version a labeled dataset. Compare exact match or field-level precision and recall, evidence accuracy, parse errors, latency and cost.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "A higher average can hide regressions on important cases. Inspect error slices and rerun the same dataset after changes."
    ]
  ],
  "recap": [
    "Version a labeled dataset. Compare exact match or field-level precision and recall, evidence accuracy, parse errors, latency and cost.",
    "A higher average can hide regressions on important cases. Inspect error slices and rerun the same dataset after changes.",
    "Include missing fields and ambiguous examples, then record failures rather than discarding them."
  ]
});
})();
