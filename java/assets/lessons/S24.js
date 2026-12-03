(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S24",
  "summary": "A prompt update improves average price extraction but returns invented prices for products without a listed price. Decide whether it is an improvement.",
  "slides": [
    {
      "title": "Evaluate extraction quality and cost",
      "text": "A prompt update improves average price extraction but returns invented prices for products without a listed price. Decide whether it is an improvement.",
      "m": "flowchart LR\n  D[Labeled cases and ambiguity slice] --> B[Deterministic baseline]\n  D --> M[Candidate model]\n  B --> S[Score outputs]\n  M --> S\n  S --> G{Thresholds and regression checks}"
    },
    {
      "title": "Trace the workflow",
      "text": "Use the same fixed, labeled inputs for every candidate. Compare exact field matches and count unsupported predictions. Track abstentions explicitly. Split metrics by input type, record model/config versions, latency and cost, and inspect failed cases. The lab's FieldEvaluation test starts with a clean example, a correct abstention and an unsupported number."
    },
    {
      "title": "Worked implementation",
      "text": "Expected and actual values are both empty.",
      "code": "var score = FieldEvaluation.score(List.of(\n    new FieldEvaluation.Case(1299, 1299, true),\n    new FieldEvaluation.Case(null, null, false),\n    new FieldEvaluation.Case(null, 999, false)\n));\n// exactMatch = 2 / 3; unsupported = 1",
      "lang": "java"
    },
    {
      "title": "Change the constraints",
      "text": "Average accuracy can improve while a critical slice regresses. An LLM evaluator can help with open-ended judgments; keep deterministic assertions for fields like cents and source membership."
    },
    {
      "title": "Verify the behavior",
      "text": "Run the scoring test. Add two ambiguous examples and one difficult but answerable page. Run both a direct parser and the fixture or live model on the same rows. Reject a candidate that introduces unsupported predictions on a must-pass slice."
    }
  ],
  "examples": [
    [
      "Correct abstention",
      "Expected and actual values are both empty."
    ],
    [
      "Unsupported prediction",
      "A numeric output exists with no valid evidence. Report it separately from ordinary mismatch."
    ]
  ],
  "pitfalls": [
    "Changing the fixture set between comparisons.",
    "Reporting latency or cost from a provider-free fixture as real inference performance."
  ],
  "quiz": [
    [
      "Average score rises but the no-price slice now has unsupported outputs. What is the sound release decision?",
      [
        "Release because the average rose",
        "Remove no-price examples",
        "Check slice thresholds and block release if the must-pass criterion fails"
      ],
      2,
      "Important failure modes can be hidden by aggregate accuracy."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Run the scoring test. Add two ambiguous examples and one difficult but answerable page. Run both a direct parser and the fixture or live model on the same rows. Reject a candidate that introduces unsupported predictions on a must-pass slice.",
      "a": [
        "Expected and actual values are both empty.",
        "A numeric output exists with no valid evidence. Report it separately from ordinary mismatch.",
        "Average accuracy can improve while a critical slice regresses. An LLM evaluator can help with open-ended judgments; keep deterministic assertions for fields like cents and source membership."
      ]
    }
  ],
  "recap": [
    "Important failure modes can be hidden by aggregate accuracy.",
    "Average accuracy can improve while a critical slice regresses. An LLM evaluator can help with open-ended judgments; keep deterministic assertions for fields like cents and source membership."
  ]
});
})();
