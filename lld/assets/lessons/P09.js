(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P09",
  "summary": "Allow controlled bursts while keeping a steady refill rate.",
  "slides": [
    {
      "title": "Rate Limiter",
      "text": "Allow controlled bursts while keeping a steady refill rate.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Store per-key balance and last refill time. Refill and spend atomically, and define queue or rejection policy explicitly.",
      "code": "record Bucket(double tokens, long lastRefillNanos) {}"
    },
    {
      "title": "Trade-off",
      "text": "In-memory state is simple for one process. Shared storage makes the limit global and adds a network dependency."
    },
    {
      "title": "Hands-on exercise",
      "text": "Use a fake clock to test full bucket, depletion, refill and last-token contention."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Allow controlled bursts while keeping a steady refill rate.",
      "a": [
        "Store per-key balance and last refill time. Refill and spend atomically, and define queue or rejection policy explicitly.",
        "In-memory state is simple for one process. Shared storage makes the limit global and adds a network dependency."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Store per-key balance and last refill time. Refill and spend atomically, and define queue or rejection policy explicitly.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "In-memory state is simple for one process. Shared storage makes the limit global and adds a network dependency."
    ]
  ],
  "recap": [
    "Store per-key balance and last refill time. Refill and spend atomically, and define queue or rejection policy explicitly.",
    "In-memory state is simple for one process. Shared storage makes the limit global and adds a network dependency.",
    "Use a fake clock to test full bucket, depletion, refill and last-token contention."
  ]
});
})();
