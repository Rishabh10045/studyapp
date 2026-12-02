(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P13",
  "summary": "Hold seats temporarily and confirm paid bookings.",
  "slides": [
    {
      "title": "Movie Ticket Booking",
      "text": "Hold seats temporarily and confirm paid bookings.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Use a seat inventory per show. Atomically claim requested seats, set an expiry and use a booking ID for payment and confirmation retries.",
      "code": "enum SeatStatus { AVAILABLE, HELD, BOOKED }"
    },
    {
      "title": "Trade-off",
      "text": "A longer hold improves checkout flexibility and lowers availability. Handle payment after expiry explicitly."
    },
    {
      "title": "Hands-on exercise",
      "text": "Test two buyers, partial seat contention, expiry and repeated payment confirmation."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Hold seats temporarily and confirm paid bookings.",
      "a": [
        "Use a seat inventory per show. Atomically claim requested seats, set an expiry and use a booking ID for payment and confirmation retries.",
        "A longer hold improves checkout flexibility and lowers availability. Handle payment after expiry explicitly."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Use a seat inventory per show. Atomically claim requested seats, set an expiry and use a booking ID for payment and confirmation retries.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "A longer hold improves checkout flexibility and lowers availability. Handle payment after expiry explicitly."
    ]
  ],
  "recap": [
    "Use a seat inventory per show. Atomically claim requested seats, set an expiry and use a booking ID for payment and confirmation retries.",
    "A longer hold improves checkout flexibility and lowers availability. Handle payment after expiry explicitly.",
    "Test two buyers, partial seat contention, expiry and repeated payment confirmation."
  ]
});
})();
