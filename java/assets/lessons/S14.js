(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S14",
  "summary": "Route an order request to a service that can temporarily fail.",
  "slides": [
    {
      "title": "Spring Cloud microservices",
      "text": "Route an order request to a service that can temporarily fail.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Separate central configuration, edge routing and service calls. Set a deadline, bound concurrent requests, and open a circuit after repeated downstream failures.",
      "code": "var result = circuitBreaker.run(() -> orders.find(id), error -> fallback(id));"
    },
    {
      "title": "Trade-off",
      "text": "Retries on unsafe writes can duplicate effects. Use idempotency and stay within the caller's deadline."
    },
    {
      "title": "Hands-on exercise",
      "text": "Simulate a slow downstream and verify fallback, timeout and recovery."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Route an order request to a service that can temporarily fail.",
      "a": [
        "Separate central configuration, edge routing and service calls. Set a deadline, bound concurrent requests, and open a circuit after repeated downstream failures.",
        "Retries on unsafe writes can duplicate effects. Use idempotency and stay within the caller's deadline."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Separate central configuration, edge routing and service calls. Set a deadline, bound concurrent requests, and open a circuit after repeated downstream failures.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Retries on unsafe writes can duplicate effects. Use idempotency and stay within the caller's deadline."
    ]
  ],
  "recap": [
    "Separate central configuration, edge routing and service calls. Set a deadline, bound concurrent requests, and open a circuit after repeated downstream failures.",
    "Retries on unsafe writes can duplicate effects. Use idempotency and stay within the caller's deadline.",
    "Simulate a slow downstream and verify fallback, timeout and recovery."
  ]
});
})();
