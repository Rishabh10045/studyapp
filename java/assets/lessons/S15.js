(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S15",
  "summary": "Stream search results to a client that reads slowly.",
  "slides": [
    {
      "title": "Spring WebFlux",
      "text": "Stream search results to a client that reads slowly.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Use Mono for zero or one value and Flux for multiple values. Let the demand signal control upstream flow when the producer supports it.",
      "code": "Mono.fromCallable(() -> blockingLookup(id)).subscribeOn(Schedulers.boundedElastic());"
    },
    {
      "title": "Trade-off",
      "text": "Blocking JDBC calls on event-loop threads can stall unrelated requests. Isolate unavoidable blocking work and bound its concurrency."
    },
    {
      "title": "Hands-on exercise",
      "text": "Cancel a stream mid-request and verify the source releases its resources."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Stream search results to a client that reads slowly.",
      "a": [
        "Use Mono for zero or one value and Flux for multiple values. Let the demand signal control upstream flow when the producer supports it.",
        "Blocking JDBC calls on event-loop threads can stall unrelated requests. Isolate unavoidable blocking work and bound its concurrency."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Use Mono for zero or one value and Flux for multiple values. Let the demand signal control upstream flow when the producer supports it.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Blocking JDBC calls on event-loop threads can stall unrelated requests. Isolate unavoidable blocking work and bound its concurrency."
    ]
  ],
  "recap": [
    "Use Mono for zero or one value and Flux for multiple values. Let the demand signal control upstream flow when the producer supports it.",
    "Blocking JDBC calls on event-loop threads can stall unrelated requests. Isolate unavoidable blocking work and bound its concurrency.",
    "Cancel a stream mid-request and verify the source releases its resources."
  ]
});
})();
