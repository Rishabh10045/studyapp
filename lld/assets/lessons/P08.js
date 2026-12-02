(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P08",
  "summary": "Withdraw cash without losing track of account balance or cash dispensed.",
  "slides": [
    {
      "title": "ATM",
      "text": "Withdraw cash without losing track of account balance or cash dispensed.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Authenticate, validate amount and denominations, reserve funds, dispense, and settle or reconcile on failure.",
      "code": "record Withdrawal(String id, int amount) {}"
    },
    {
      "title": "Trade-off",
      "text": "A timeout can mean cash was dispensed. Keep durable operation IDs and inspect hardware outcome before reversing."
    },
    {
      "title": "Hands-on exercise",
      "text": "Test insufficient cash, account denial and retry after unknown dispense result."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Withdraw cash without losing track of account balance or cash dispensed.",
      "a": [
        "Authenticate, validate amount and denominations, reserve funds, dispense, and settle or reconcile on failure.",
        "A timeout can mean cash was dispensed. Keep durable operation IDs and inspect hardware outcome before reversing."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Authenticate, validate amount and denominations, reserve funds, dispense, and settle or reconcile on failure.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "A timeout can mean cash was dispensed. Keep durable operation IDs and inspect hardware outcome before reversing."
    ]
  ],
  "recap": [
    "Authenticate, validate amount and denominations, reserve funds, dispense, and settle or reconcile on failure.",
    "A timeout can mean cash was dispensed. Keep durable operation IDs and inspect hardware outcome before reversing.",
    "Test insufficient cash, account denial and retry after unknown dispense result."
  ]
});
})();
