(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P15",
  "summary": "Reserve inventory for every night in a stay with one all-or-nothing state change.",
  "slides": [
    {
      "title": "Hotel Booking",
      "text": "Reserve inventory for every night in a stay with one all-or-nothing state change.",
      "points": [
        "A room type has a capacity per night. The date range includes check-in and excludes checkout.",
        "Stay dates are local dates for the property. The caller interprets time zones before sending dates.",
        "This version handles availability, reservation and cancellation. Payment has its own lifecycle."
      ],
      "m": "erDiagram\n    ROOM_TYPE ||--o{ NIGHT_INVENTORY : has\n    BOOKING ||--|{ BOOKING_NIGHT : claims\n    NIGHT_INVENTORY ||--o{ BOOKING_NIGHT : backs\n    BOOKING {\n        string booking_id PK\n        date check_in\n        date check_out\n    }\n    NIGHT_INVENTORY {\n        string room_type PK\n        date night PK\n        int remaining\n    }"
    },
    {
      "title": "Model and invariants",
      "text": "Check all nights before decrementing any night. A stable booking ID supports retries. Store the exact booking status so a cancellation can release each night once. The sample serializes changes to one room type within one process."
    },
    {
      "title": "Executable Java example",
      "text": "Save this as `Case15.java` and run `java Case15.java` on Java 17 or later. The checks run without enabling Java assertions.",
      "code": "import java.time.LocalDate;\nimport java.util.*;\n\npublic class Case15 {\n    record Stay(LocalDate checkIn, LocalDate checkout) {\n        Stay {\n            if (!checkIn.isBefore(checkout)) throw new IllegalArgumentException(\"empty or reversed stay\");\n        }\n    }\n    record Booking(Stay stay, boolean cancelled) {}\n\n    static final class Inventory {\n        private final int capacity;\n        private final Map<LocalDate, Integer> remaining = new HashMap<>();\n        private final Map<String, Booking> bookings = new HashMap<>();\n\n        Inventory(int capacity) {\n            if (capacity < 1) throw new IllegalArgumentException(\"positive capacity required\");\n            this.capacity = capacity;\n        }\n\n        synchronized boolean reserve(String id, Stay stay) {\n            Booking previous = bookings.get(id);\n            if (previous != null) return previous.stay().equals(stay) && !previous.cancelled();\n            var nights = stay.checkIn().datesUntil(stay.checkout()).toList();\n            if (nights.stream().anyMatch(night -> available(night) == 0)) return false;\n            nights.forEach(night -> remaining.put(night, available(night) - 1));\n            bookings.put(id, new Booking(stay, false));\n            return true;\n        }\n\n        synchronized boolean cancel(String id) {\n            Booking booking = bookings.get(id);\n            if (booking == null) return false;\n            if (booking.cancelled()) return true;\n            Stay stay = booking.stay();\n            stay.checkIn().datesUntil(stay.checkout())\n                    .forEach(night -> remaining.put(night, available(night) + 1));\n            bookings.put(id, new Booking(stay, true));\n            return true;\n        }\n\n        synchronized int available(LocalDate night) {\n            return remaining.getOrDefault(night, capacity);\n        }\n    }\n\n    public static void main(String[] args) {\n        var rooms = new Inventory(1);\n        var monday = LocalDate.of(2026, 1, 5);\n        var first = new Stay(monday, monday.plusDays(2));\n        var overlaps = new Stay(monday.plusDays(1), monday.plusDays(3));\n        var next = new Stay(monday.plusDays(2), monday.plusDays(3));\n        if (!rooms.reserve(\"A\", first) || !rooms.reserve(\"A\", first)) throw new AssertionError(\"reserve/retry\");\n        if (rooms.reserve(\"B\", overlaps)) throw new AssertionError(\"overlapping stay\");\n        if (!rooms.reserve(\"C\", next)) throw new AssertionError(\"checkout-date reuse\");\n        if (!rooms.cancel(\"A\") || !rooms.cancel(\"A\") || rooms.available(monday) != 1) {\n            throw new AssertionError(\"duplicate cancellation\");\n        }\n        if (rooms.available(monday.plusDays(2)) != 0) throw new AssertionError(\"unrelated stay changed\");\n        System.out.println(\"Night bounds, overlap, replay and duplicate cancellation verified\");\n    }\n}"
    },
    {
      "title": "Trace the result",
      "table": [
        [
          "Request",
          "Result"
        ],
        [
          "A reserves Monday to Wednesday",
          "Monday and Tuesday go from one room to zero. Wednesday is still open."
        ],
        [
          "B asks for Tuesday to Thursday",
          "Rejected atomically due to Tuesday. Wednesday remains open."
        ],
        [
          "C asks for Wednesday to Thursday",
          "Accepted. Reusing A’s checkout date is allowed."
        ],
        [
          "A cancels twice",
          "Monday and Tuesday return to one room exactly once. C remains booked."
        ]
      ]
    },
    {
      "title": "Practice and review",
      "text": "Add a capacity-two test for a third overlapping booking.",
      "points": [
        "Initialize capacity to two and submit three different IDs for the same night.",
        "The first two succeed. The third fails and capacity is still zero."
      ]
    }
  ],
  "examples": [
    [
      "A reserves Monday to Wednesday",
      "Monday and Tuesday go from one room to zero. Wednesday is still open."
    ],
    [
      "B asks for Tuesday to Thursday",
      "Rejected atomically due to Tuesday. Wednesday remains open."
    ],
    [
      "C asks for Wednesday to Thursday",
      "Accepted. Reusing A’s checkout date is allowed."
    ],
    [
      "A cancels twice",
      "Monday and Tuesday return to one room exactly once. C remains booked."
    ]
  ],
  "pitfalls": [
    "Including checkout day in the occupied interval rejects valid back-to-back stays.",
    "Decrementing nights before validating the full range can leave partial bookings.",
    "Concurrent writers across instances need atomic updates with a consistent night ordering. Bound stay length and idempotency retention in production."
  ],
  "quiz": [
    [
      "A stays from Monday to Wednesday. Which dates are reserved?",
      [
        "Tuesday and Wednesday",
        "Monday through Wednesday",
        "Monday and Tuesday"
      ],
      2,
      "Dates form a half-open interval."
    ],
    [
      "Why lock nightly rows in the same order in a database?",
      [
        "To reduce deadlock risk on overlapping ranges",
        "To remove the need for a transaction",
        "To allow the same booking ID to reserve twice"
      ],
      0,
      "Consistent ordering removes cycles caused by sessions locking the same rows in opposite orders."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Add a capacity-two test for a third overlapping booking.",
      "a": [
        "Initialize capacity to two and submit three different IDs for the same night.",
        "The first two succeed. The third fails and capacity is still zero."
      ]
    },
    {
      "level": "Medium",
      "q": "A payment request times out after reserved inventory. What next?",
      "a": [
        "Represent pending and confirmed separately, give pending holds a deadline and reconcile by payment idempotency key.",
        "A late success after expiry needs reconciliation. It does not permit treating already reserved inventory as available."
      ]
    }
  ],
  "recap": [
    "Check all nights before decrementing any night. A stable booking ID supports retries. Store the exact booking status so a cancellation can release each night once. The sample serializes changes to one room type within one process.",
    "Monday and Tuesday go from one room to zero. Wednesday is still open.",
    "Rejected atomically due to Tuesday. Wednesday remains open."
  ]
});
})();
