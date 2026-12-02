(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P10",
  "summary": "Calculate who owes whom after an expense.",
  "slides": [
    {
      "title": "Splitwise",
      "text": "Calculate who owes whom after an expense.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Store payer, currency, integer minor-unit amounts and participant splits. Validate that splits sum to the expense before updating balances.",
      "code": "record Share(String userId, long minorUnits) {}"
    },
    {
      "title": "Trade-off",
      "text": "Compressed settlements reduce transfers but can obscure the original audit trail; preserve expense history."
    },
    {
      "title": "Hands-on exercise",
      "text": "Test rounding, unequal split and reversal of an earlier expense."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Calculate who owes whom after an expense.",
      "a": [
        "Store payer, currency, integer minor-unit amounts and participant splits. Validate that splits sum to the expense before updating balances.",
        "Compressed settlements reduce transfers but can obscure the original audit trail; preserve expense history."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Store payer, currency, integer minor-unit amounts and participant splits. Validate that splits sum to the expense before updating balances.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Compressed settlements reduce transfers but can obscure the original audit trail; preserve expense history."
    ]
  ],
  "recap": [
    "Store payer, currency, integer minor-unit amounts and participant splits. Validate that splits sum to the expense before updating balances.",
    "Compressed settlements reduce transfers but can obscure the original audit trail; preserve expense history.",
    "Test rounding, unequal split and reversal of an earlier expense."
  ]
});
})();
