(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P11",
  "summary": "Deliver messages to subscribers that progress at different speeds.",
  "slides": [
    {
      "title": "Pub-Sub Message Queue",
      "text": "Deliver messages to subscribers that progress at different speeds.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Keep a topic log and subscriber offsets. Acknowledge after handling and bound backlog through retention. Model independent subscriber groups.",
      "code": "record Message(long offset, String key, String payload) {}"
    },
    {
      "title": "Trade-off",
      "text": "At-least-once can redeliver. A retry policy and handler idempotency are needed for safe side effects."
    },
    {
      "title": "Hands-on exercise",
      "text": "Replay a message after a worker crash and verify the side effect occurs once."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Deliver messages to subscribers that progress at different speeds.",
      "a": [
        "Keep a topic log and subscriber offsets. Acknowledge after handling and bound backlog through retention. Model independent subscriber groups.",
        "At-least-once can redeliver. A retry policy and handler idempotency are needed for safe side effects."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Keep a topic log and subscriber offsets. Acknowledge after handling and bound backlog through retention. Model independent subscriber groups.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "At-least-once can redeliver. A retry policy and handler idempotency are needed for safe side effects."
    ]
  ],
  "recap": [
    "Keep a topic log and subscriber offsets. Acknowledge after handling and bound backlog through retention. Model independent subscriber groups.",
    "At-least-once can redeliver. A retry policy and handler idempotency are needed for safe side effects.",
    "Replay a message after a worker crash and verify the side effect occurs once."
  ]
});
})();
