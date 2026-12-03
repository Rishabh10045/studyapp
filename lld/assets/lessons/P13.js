(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P13",
  "summary": "Hold multiple seats for a limited time, then confirm exactly that hold after payment.",
  "slides": [
    {
      "title": "Movie Ticket Booking",
      "text": "Hold multiple seats for a limited time, then confirm exactly that hold after payment.",
      "points": [
        "This service models one show and an atomically synchronized in-memory seat inventory.",
        "A hold expires at its deadline. Confirmation at or after expiry fails.",
        "Payment runs outside the inventory lock. A successful payment after expiry needs refund or reconciliation."
      ],
      "m": "stateDiagram-v2\n    [*] --> Available\n    Available --> Held: Claim all requested seats\n    Held --> Available: Expire unpaid hold\n    Held --> Booked: Confirm before expiry\n    Booked --> Booked: Repeat same confirmation\n    note right of Held\n      Hold ID and deadline identify the claim.\n      Another buyer cannot claim these seats.\n    end note"
    },
    {
      "title": "Model and invariants",
      "text": "A seat maps to the hold that owns it. Validate every requested seat before reserving any. Confirmation and expiry use the same lock. Treat the hold ID as an idempotency key and retain a confirmed result so a repeated callback can return it."
    },
    {
      "title": "Executable Java example",
      "text": "Save this as `Case13.java` and run `java Case13.java` on Java 17 or later. The checks run without enabling Java assertions.",
      "code": "import java.time.*;\nimport java.util.*;\n\npublic class Case13 {\n    record Hold(String id, Set<String> seats, Instant until) {}\n\n    static final class Show {\n        private final Set<String> seatIds;\n        private final Map<String, Hold> holds = new HashMap<>();\n        private final Map<String, String> seatOwner = new HashMap<>();\n        private final Set<String> booked = new HashSet<>();\n\n        Show(Set<String> seatIds) {\n            this.seatIds = Set.copyOf(seatIds);\n        }\n\n        synchronized boolean hold(String id, Set<String> seats, Instant now) {\n            expire(now);\n            Set<String> requested = Set.copyOf(seats);\n            if (requested.isEmpty() || !seatIds.containsAll(requested)) {\n                throw new IllegalArgumentException(\"invalid seat set\");\n            }\n            Hold previous = holds.get(id);\n            if (previous != null) return previous.seats().equals(requested)\n                    && (booked.contains(id) || now.isBefore(previous.until()));\n            if (requested.stream().anyMatch(seatOwner::containsKey)) return false;\n            Hold claim = new Hold(id, requested, now.plusSeconds(60));\n            holds.put(id, claim);\n            requested.forEach(seat -> seatOwner.put(seat, id));\n            return true;\n        }\n\n        synchronized boolean confirm(String id, Instant now) {\n            expire(now);\n            if (booked.contains(id)) return true;\n            Hold claim = holds.get(id);\n            if (claim == null || !now.isBefore(claim.until())) return false;\n            booked.add(id);\n            return true;\n        }\n\n        private void expire(Instant now) {\n            for (Hold claim : holds.values()) {\n                if (!booked.contains(claim.id()) && !now.isBefore(claim.until())) {\n                    for (String seat : claim.seats()) seatOwner.remove(seat, claim.id());\n                }\n            }\n        }\n    }\n\n    public static void main(String[] args) {\n        var show = new Show(Set.of(\"A1\", \"A2\", \"A3\"));\n        Instant t0 = Instant.parse(\"2026-01-01T12:00:00Z\");\n        if (!show.hold(\"old\", Set.of(\"A1\", \"A2\"), t0)) throw new AssertionError(\"first hold\");\n        if (show.hold(\"conflict\", Set.of(\"A2\", \"A3\"), t0)) throw new AssertionError(\"partial overlap\");\n        if (!show.hold(\"free\", Set.of(\"A3\"), t0)) throw new AssertionError(\"partial claim leaked\");\n        if (!show.confirm(\"free\", t0.plusSeconds(30))) throw new AssertionError(\"confirm\");\n        if (show.confirm(\"old\", t0.plusSeconds(60))) throw new AssertionError(\"late payment\");\n        if (!show.hold(\"new\", Set.of(\"A1\", \"A2\"), t0.plusSeconds(60))) throw new AssertionError(\"expired hold not released\");\n        if (!show.confirm(\"free\", t0.plusSeconds(90))) throw new AssertionError(\"idempotency\");\n        System.out.println(\"Atomic hold, release, boundary expiry and repeated confirm verified\");\n    }\n}"
    },
    {
      "title": "Trace the result",
      "table": [
        [
          "Moment",
          "Seat ownership"
        ],
        [
          "t=0: old holds A1 and A2",
          "Both seats owned by old until t=60."
        ],
        [
          "Another buyer asks for A2 and A3",
          "The whole request fails. A3 remains free."
        ],
        [
          "t=60: payment arrives for old",
          "Confirmation fails. Reconcile or refund payment, and release the expired hold."
        ],
        [
          "Repeated callback for a prior confirmed booking",
          "Return the same confirmed result."
        ]
      ]
    },
    {
      "title": "Practice and review",
      "text": "Add a test for confirmed seats when another hold expires.",
      "points": [
        "Confirm A3 for one buyer, let A1 expire, then attempt to reserve A3 with a new ID.",
        "A3 remains booked. The new hold fails."
      ]
    }
  ],
  "examples": [
    [
      "t=0: old holds A1 and A2",
      "Both seats owned by old until t=60."
    ],
    [
      "Another buyer asks for A2 and A3",
      "The whole request fails. A3 remains free."
    ],
    [
      "t=60: payment arrives for old",
      "Confirmation fails. Reconcile or refund payment, and release the expired hold."
    ],
    [
      "Repeated callback for a prior confirmed booking",
      "Return the same confirmed result."
    ]
  ],
  "pitfalls": [
    "Holding seats one at a time can leave partial reservations when a later claim fails.",
    "A late payment cannot overwrite a newer hold.",
    "The teaching app scans expired holds and retains their IDs. A production system needs an expiry index and a bounded idempotency retention policy."
  ],
  "quiz": [
    [
      "A2 is held and A3 is free. What happens when a buyer requests both?",
      [
        "A3 becomes held by the buyer",
        "Both are rejected for that buyer",
        "A2 changes owners"
      ],
      1,
      "Claiming a set is one all-or-nothing operation."
    ],
    [
      "A payment succeeds after the hold expires. What should the service do?",
      [
        "Handle refund or reconcile payment separately",
        "Confirm against the newer owner’s claim",
        "Refresh the old hold"
      ],
      0,
      "Booking and payment have separate outcomes."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Add a test for confirmed seats when another hold expires.",
      "a": [
        "Confirm A3 for one buyer, let A1 expire, then attempt to reserve A3 with a new ID.",
        "A3 remains booked. The new hold fails."
      ]
    },
    {
      "level": "Medium",
      "q": "How do you move this to multiple app instances?",
      "a": [
        "Perform conditional multi-seat reservation and confirmation in the database using a consistent lock order.",
        "Use persistent idempotency and coordinate payment outcomes outside the seat transaction. See F04 for the sequence walkthrough."
      ]
    }
  ],
  "recap": [
    "A seat maps to the hold that owns it. Validate every requested seat before reserving any. Confirmation and expiry use the same lock. Treat the hold ID as an idempotency key and retain a confirmed result so a repeated callback can return it.",
    "Both seats owned by old until t=60.",
    "The whole request fails. A3 remains free."
  ]
});
})();
