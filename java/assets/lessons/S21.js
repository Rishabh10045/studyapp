(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S21",
  "summary": "Let an assistant look up order status.",
  "slides": [
    {
      "title": "Tool calling",
      "text": "Let an assistant look up order status.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Expose a narrow read-only function. Validate arguments and authorize the caller at the function boundary. Return structured data and handle timeouts.",
      "code": "record OrderStatusInput(String orderId) {}"
    },
    {
      "title": "Trade-off",
      "text": "The model chooses proposed calls, but app code owns authorization and side effects. A write needs explicit policy and idempotency."
    },
    {
      "title": "Hands-on exercise",
      "text": "Try a valid order, another user's order and a timed-out upstream."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Let an assistant look up order status.",
      "a": [
        "Expose a narrow read-only function. Validate arguments and authorize the caller at the function boundary. Return structured data and handle timeouts.",
        "The model chooses proposed calls, but app code owns authorization and side effects. A write needs explicit policy and idempotency."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Expose a narrow read-only function. Validate arguments and authorize the caller at the function boundary. Return structured data and handle timeouts.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "The model chooses proposed calls, but app code owns authorization and side effects. A write needs explicit policy and idempotency."
    ]
  ],
  "recap": [
    "Expose a narrow read-only function. Validate arguments and authorize the caller at the function boundary. Return structured data and handle timeouts.",
    "The model chooses proposed calls, but app code owns authorization and side effects. A write needs explicit policy and idempotency.",
    "Try a valid order, another user's order and a timed-out upstream."
  ]
});
})();
