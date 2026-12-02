(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P06",
  "summary": "Allocate a compatible spot and later close the ticket.",
  "slides": [
    {
      "title": "Parking Lot",
      "text": "Allocate a compatible spot and later close the ticket.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Model Vehicle, Spot, Ticket and a selection strategy. Claim a free spot and create its ticket within one consistency boundary.",
      "code": "record Ticket(String spotId, String vehicleId) {}"
    },
    {
      "title": "Trade-off",
      "text": "Scanning is fine for a small lot; indexes by level and type cost maintenance but speed allocation."
    },
    {
      "title": "Hands-on exercise",
      "text": "Test full lot, incompatible sizes and parallel parking for the final slot."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Allocate a compatible spot and later close the ticket.",
      "a": [
        "Model Vehicle, Spot, Ticket and a selection strategy. Claim a free spot and create its ticket within one consistency boundary.",
        "Scanning is fine for a small lot; indexes by level and type cost maintenance but speed allocation."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Model Vehicle, Spot, Ticket and a selection strategy. Claim a free spot and create its ticket within one consistency boundary.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Scanning is fine for a small lot; indexes by level and type cost maintenance but speed allocation."
    ]
  ],
  "recap": [
    "Model Vehicle, Spot, Ticket and a selection strategy. Claim a free spot and create its ticket within one consistency boundary.",
    "Scanning is fine for a small lot; indexes by level and type cost maintenance but speed allocation.",
    "Test full lot, incompatible sizes and parallel parking for the final slot."
  ]
});
})();
