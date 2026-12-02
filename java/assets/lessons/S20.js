(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S20",
  "summary": "Answer a policy question using source passages.",
  "slides": [
    {
      "title": "Retrieval-augmented generation",
      "text": "Answer a policy question using source passages.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Retrieve authorized passages, attach them as context and require a cited answer. Return insufficient evidence when retrieval cannot support a claim.",
      "code": "record Answer(String text, List<String> sourceIds) {}"
    },
    {
      "title": "Trade-off",
      "text": "Retrieval can miss the right passage and retrieved text can be untrusted. Evaluate retrieval and answer faithfulness separately."
    },
    {
      "title": "Hands-on exercise",
      "text": "Build a fixed question set with answerable, unanswerable and tenant-boundary cases."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Answer a policy question using source passages.",
      "a": [
        "Retrieve authorized passages, attach them as context and require a cited answer. Return insufficient evidence when retrieval cannot support a claim.",
        "Retrieval can miss the right passage and retrieved text can be untrusted. Evaluate retrieval and answer faithfulness separately."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Retrieve authorized passages, attach them as context and require a cited answer. Return insufficient evidence when retrieval cannot support a claim.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Retrieval can miss the right passage and retrieved text can be untrusted. Evaluate retrieval and answer faithfulness separately."
    ]
  ],
  "recap": [
    "Retrieve authorized passages, attach them as context and require a cited answer. Return insufficient evidence when retrieval cannot support a claim.",
    "Retrieval can miss the right passage and retrieved text can be untrusted. Evaluate retrieval and answer faithfulness separately.",
    "Build a fixed question set with answerable, unanswerable and tenant-boundary cases."
  ]
});
})();
