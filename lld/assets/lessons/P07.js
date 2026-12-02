(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P07",
  "summary": "Accept payment, choose a product and dispense it safely.",
  "slides": [
    {
      "title": "Vending Machine",
      "text": "Accept payment, choose a product and dispense it safely.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Model Idle, Credit and Dispensing states. Reserve inventory before dispensing and define refund behavior on hardware failure.",
      "code": "enum VendingState { IDLE, CREDIT, DISPENSING }"
    },
    {
      "title": "Trade-off",
      "text": "Hardware actuation and DB writes cannot share one simple transaction; record attempts and reconcile outcomes."
    },
    {
      "title": "Hands-on exercise",
      "text": "Test insufficient funds, out of stock, exact change and jam recovery."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Accept payment, choose a product and dispense it safely.",
      "a": [
        "Model Idle, Credit and Dispensing states. Reserve inventory before dispensing and define refund behavior on hardware failure.",
        "Hardware actuation and DB writes cannot share one simple transaction; record attempts and reconcile outcomes."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Model Idle, Credit and Dispensing states. Reserve inventory before dispensing and define refund behavior on hardware failure.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Hardware actuation and DB writes cannot share one simple transaction; record attempts and reconcile outcomes."
    ]
  ],
  "recap": [
    "Model Idle, Credit and Dispensing states. Reserve inventory before dispensing and define refund behavior on hardware failure.",
    "Hardware actuation and DB writes cannot share one simple transaction; record attempts and reconcile outcomes.",
    "Test insufficient funds, out of stock, exact change and jam recovery."
  ]
});
})();
