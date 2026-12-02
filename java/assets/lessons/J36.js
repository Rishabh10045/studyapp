(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "J36",
  "summary": "Verify one order is written on a successful checkout.",
  "slides": [
    {
      "title": "Testing with JUnit and Mockito",
      "text": "Verify one order is written on a successful checkout.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Arrange fixtures, invoke the use case and assert the returned result and stored state. Stub remote boundaries and use a real DB in an integration test for transactions.",
      "code": "assertEquals(expectedOrderId, result.orderId());"
    },
    {
      "title": "Trade-off",
      "text": "Mock-heavy tests can pass while constraints, SQL and serialization fail."
    },
    {
      "title": "Hands-on exercise",
      "text": "Add success, out-of-stock and duplicate retry tests."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Verify one order is written on a successful checkout.",
      "a": [
        "Arrange fixtures, invoke the use case and assert the returned result and stored state. Stub remote boundaries and use a real DB in an integration test for transactions.",
        "Mock-heavy tests can pass while constraints, SQL and serialization fail."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Arrange fixtures, invoke the use case and assert the returned result and stored state. Stub remote boundaries and use a real DB in an integration test for transactions.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Mock-heavy tests can pass while constraints, SQL and serialization fail."
    ]
  ],
  "recap": [
    "Arrange fixtures, invoke the use case and assert the returned result and stored state. Stub remote boundaries and use a real DB in an integration test for transactions.",
    "Mock-heavy tests can pass while constraints, SQL and serialization fail.",
    "Add success, out-of-stock and duplicate retry tests."
  ]
});
})();
