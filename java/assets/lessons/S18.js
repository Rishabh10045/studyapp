(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S18",
  "summary": "Extract product name, price and evidence into a Java record.",
  "slides": [
    {
      "title": "Structured model output",
      "text": "Extract product name, price and evidence into a Java record.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Map the model response to a typed DTO, then enforce domain constraints and verify the evidence against the input before saving.",
      "code": "Extraction result = chatClient.prompt().user(source).call().entity(Extraction.class);"
    },
    {
      "title": "Trade-off",
      "text": "Successful JSON parsing does not establish that the values are true. Provider-specific schema enforcement and application validation solve different problems."
    },
    {
      "title": "Hands-on exercise",
      "text": "Test malformed output, impossible prices and fabricated evidence."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Extract product name, price and evidence into a Java record.",
      "a": [
        "Map the model response to a typed DTO, then enforce domain constraints and verify the evidence against the input before saving.",
        "Successful JSON parsing does not establish that the values are true. Provider-specific schema enforcement and application validation solve different problems."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Map the model response to a typed DTO, then enforce domain constraints and verify the evidence against the input before saving.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Successful JSON parsing does not establish that the values are true. Provider-specific schema enforcement and application validation solve different problems."
    ]
  ],
  "recap": [
    "Map the model response to a typed DTO, then enforce domain constraints and verify the evidence against the input before saving.",
    "Successful JSON parsing does not establish that the values are true. Provider-specific schema enforcement and application validation solve different problems.",
    "Test malformed output, impossible prices and fabricated evidence."
  ]
});
})();
