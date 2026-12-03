(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S18",
  "summary": "The model proposes a typed price. Opening the price field should only be possible when the source line supports that exact amount.",
  "slides": [
    {
      "title": "Structured output and evidence validation",
      "text": "The model proposes a typed price. Opening the price field should only be possible when the source line supports that exact amount.",
      "m": "flowchart LR\n  M[Model JSON] --> P[Map to Price record]\n  P --> V{Exact source line and amount?}\n  V -->|Yes| A[Return price]\n  V -->|No or ambiguous| R[Review required]"
    },
    {
      "title": "Trace the workflow",
      "text": "Use the lab's Price record with integer cents and a literal evidence line. Conversion to the Java type catches structural problems. Verify the amount against a recognized source line, and route ambiguous inputs to review. A schema gives field types and constraints; proof comes from the source."
    },
    {
      "title": "Worked implementation",
      "text": "Input contains one recognized line with 1299 cents and the model returns the same claim.",
      "code": "record Price(int priceCents, String evidence) {}\n// Example fixture output:\n// {\"priceCents\":1299,\"evidence\":\"Price: 1299 cents\"}\n// In the lab, PriceExtractor.verify checks the exact input line and parsed amount.",
      "lang": "java"
    },
    {
      "title": "Change the constraints",
      "text": "Rejecting ambiguous evidence can reduce recall. Measure how often review is needed alongside how often unsupported prices are accepted."
    },
    {
      "title": "Verify the behavior",
      "text": "Run PriceLabTest. It sends a matching source and a mismatched source, then checks ambiguous prices. Add an empty-input case. Add a fake model that returns malformed JSON and define an HTTP response for the resulting converter failure."
    }
  ],
  "examples": [
    [
      "Valid",
      "Input contains one recognized line with 1299 cents and the model returns the same claim."
    ],
    [
      "Valid JSON, unsupported",
      "The model returns 1299 cents for an input containing only 2999 cents. The lab returns 422."
    ]
  ],
  "pitfalls": [
    "Treating a parsed record as a verified fact.",
    "Parsing currency with floating point or conflating provider failures with missing input evidence."
  ],
  "quiz": [
    [
      "The model's JSON is valid but the amount is missing from the source. What should happen?",
      [
        "Save the amount as verified",
        "Retry until the same structure appears",
        "Send the item to review or abstain"
      ],
      2,
      "Type conversion establishes shape. Evidence validation establishes support for the value."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Run PriceLabTest. It sends a matching source and a mismatched source, then checks ambiguous prices. Add an empty-input case. Add a fake model that returns malformed JSON and define an HTTP response for the resulting converter failure.",
      "a": [
        "Input contains one recognized line with 1299 cents and the model returns the same claim.",
        "The model returns 1299 cents for an input containing only 2999 cents. The lab returns 422.",
        "Rejecting ambiguous evidence can reduce recall. Measure how often review is needed alongside how often unsupported prices are accepted."
      ]
    }
  ],
  "recap": [
    "Type conversion establishes shape. Evidence validation establishes support for the value.",
    "Rejecting ambiguous evidence can reduce recall. Measure how often review is needed alongside how often unsupported prices are accepted."
  ]
});
})();
