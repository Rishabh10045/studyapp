(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P15",
  "summary": "Reserve one room for several nights without overselling.",
  "slides": [
    {
      "title": "Hotel Booking",
      "text": "Reserve one room for several nights without overselling.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Use property timezone and a half-open date range. Reserve every requested night in one transaction, retry idempotently and release on cancellation.",
      "code": "record Stay(java.time.LocalDate checkIn, java.time.LocalDate checkOut) {}"
    },
    {
      "title": "Trade-off",
      "text": "Nightly rows make availability queries and locks explicit. Large ranges can increase lock contention."
    },
    {
      "title": "Hands-on exercise",
      "text": "Test overlapping stays, checkout-date reuse and failed payment recovery."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Reserve one room for several nights without overselling.",
      "a": [
        "Use property timezone and a half-open date range. Reserve every requested night in one transaction, retry idempotently and release on cancellation.",
        "Nightly rows make availability queries and locks explicit. Large ranges can increase lock contention."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Use property timezone and a half-open date range. Reserve every requested night in one transaction, retry idempotently and release on cancellation.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Nightly rows make availability queries and locks explicit. Large ranges can increase lock contention."
    ]
  ],
  "recap": [
    "Use property timezone and a half-open date range. Reserve every requested night in one transaction, retry idempotently and release on cancellation.",
    "Nightly rows make availability queries and locks explicit. Large ranges can increase lock contention.",
    "Test overlapping stays, checkout-date reuse and failed payment recovery."
  ]
});
})();
