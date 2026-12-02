(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "J34",
  "summary": "Keep an order event compatible with older consumers.",
  "slides": [
    {
      "title": "Serialization",
      "text": "Keep an order event compatible with older consumers.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Serialize explicit DTOs as JSON. Keep stable field semantics and validate messages at the boundary.",
      "code": "record OrderEvent(String orderId, int version) {}"
    },
    {
      "title": "Trade-off",
      "text": "Native Java object deserialization is unsafe for untrusted data. Changing an existing field type can break older consumers."
    },
    {
      "title": "Hands-on exercise",
      "text": "Read fixtures from two schema versions and test missing optional fields."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Keep an order event compatible with older consumers.",
      "a": [
        "Serialize explicit DTOs as JSON. Keep stable field semantics and validate messages at the boundary.",
        "Native Java object deserialization is unsafe for untrusted data. Changing an existing field type can break older consumers."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Serialize explicit DTOs as JSON. Keep stable field semantics and validate messages at the boundary.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Native Java object deserialization is unsafe for untrusted data. Changing an existing field type can break older consumers."
    ]
  ],
  "recap": [
    "Serialize explicit DTOs as JSON. Keep stable field semantics and validate messages at the boundary.",
    "Native Java object deserialization is unsafe for untrusted data. Changing an existing field type can break older consumers.",
    "Read fixtures from two schema versions and test missing optional fields."
  ]
});
})();
