(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P04",
  "summary": "Build a logger that filters below a threshold and delivers accepted events to independent sinks.",
  "slides": [
    {
      "title": "Logger",
      "text": "Build a logger that filters below a threshold and delivers accepted events to independent sinks.",
      "points": [
        "This first version writes synchronously so its delivery results are easy to inspect.",
        "A failure in one sink is counted and does not skip later sinks.",
        "A returned count describes this call. It gives no durability guarantee."
      ],
      "m": "flowchart TD\n    C[\"Request thread calls log\"] --> L{\"Meets level threshold?\"}\n    L -->|No| F[\"Filtered\"]\n    L -->|Yes| E[\"Create immutable event\"]\n    E --> S[\"Attempt each sink independently\"]\n    S --> R[\"Return delivered and failed counts\"]"
    },
    {
      "title": "Model and invariants",
      "text": "The level rule belongs to Logger. A Sink handles delivery. The immutable event keeps call context stable as the event moves through the system. A synchronized sink can be shared by concurrent callers as long as its implementation owns that policy."
    },
    {
      "title": "Executable Java example",
      "text": "Save this as `Case04.java` and run `java Case04.java` on Java 17 or later. The checks run without enabling Java assertions.",
      "code": "import java.time.*;\nimport java.util.*;\n\npublic class Case04 {\n    enum Level { DEBUG, INFO, WARN, ERROR }\n    record Event(Instant at, Level level, String message) {}\n    record Result(int delivered, int failed) {}\n    interface Sink { void write(Event event); }\n\n    static final class Logger {\n        private final Level minimum;\n        private final Clock clock;\n        private final List<Sink> sinks;\n\n        Logger(Level minimum, Clock clock, List<Sink> sinks) {\n            this.minimum = minimum;\n            this.clock = clock;\n            this.sinks = List.copyOf(sinks);\n        }\n\n        Result log(Level level, String message) {\n            if (level.compareTo(minimum) < 0) return new Result(0, 0);\n            var event = new Event(clock.instant(), level, Objects.requireNonNull(message));\n            int delivered = 0, failed = 0;\n            for (Sink sink : sinks) {\n                try {\n                    sink.write(event);\n                    delivered++;\n                } catch (RuntimeException failure) {\n                    failed++;\n                }\n            }\n            return new Result(delivered, failed);\n        }\n    }\n\n    public static void main(String[] args) {\n        var output = new ArrayList<Event>();\n        Sink brokenSink = event -> { throw new IllegalStateException(\"disk unavailable\"); };\n        Clock clock = Clock.fixed(Instant.parse(\"2026-01-01T00:00:00Z\"), ZoneOffset.UTC);\n        var logger = new Logger(Level.INFO, clock, List.of(brokenSink, output::add));\n        if (!logger.log(Level.DEBUG, \"hidden\").equals(new Result(0, 0))) throw new AssertionError(\"filter\");\n        if (!logger.log(Level.ERROR, \"visible\").equals(new Result(1, 1))) throw new AssertionError(\"isolated failure\");\n        if (!output.get(0).at().equals(clock.instant())) throw new AssertionError(\"clock\");\n        System.out.println(\"Threshold, timestamp and isolated sink failures verified\");\n    }\n}"
    },
    {
      "title": "Trace the result",
      "table": [
        [
          "Event",
          "Result"
        ],
        [
          "DEBUG with INFO threshold",
          "Filtered. No sink calls."
        ],
        [
          "ERROR with broken disk sink and working memory sink",
          "Disk fails. Memory receives the event. Returned counts are delivered=1 and failed=1."
        ]
      ]
    },
    {
      "title": "Practice and review",
      "text": "Add a second working sink and verify the delivery counts.",
      "points": [
        "Use an independent event list for the second sink.",
        "One failed sink and two working sinks produce Result(2, 1)."
      ]
    }
  ],
  "examples": [
    [
      "DEBUG with INFO threshold",
      "Filtered. No sink calls."
    ],
    [
      "ERROR with broken disk sink and working memory sink",
      "Disk fails. Memory receives the event. Returned counts are delivered=1 and failed=1."
    ]
  ],
  "pitfalls": [
    "Logging a sink failure by calling the same logger can recurse into the failing sink.",
    "An in-memory queue can lose events on a crash. An admitted event and durable delivery are different milestones.",
    "If callers share sinks across threads, choose thread-safe sinks and specify ordering."
  ],
  "quiz": [
    [
      "What does this logger do after the first sink fails?",
      [
        "Retries indefinitely",
        "Attempts the remaining sinks",
        "Changes the event to WARN"
      ],
      1,
      "Failures are scoped to each delivery attempt."
    ],
    [
      "An async queue is full when an ERROR arrives. Which decision must the design specify?",
      [
        "The enum declaration order",
        "The clock time zone",
        "Whether to block briefly, reject, or hand off durably"
      ],
      2,
      "There is no automatic lossless behavior when bounded capacity runs out."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Add a second working sink and verify the delivery counts.",
      "a": [
        "Use an independent event list for the second sink.",
        "One failed sink and two working sinks produce Result(2, 1)."
      ]
    },
    {
      "level": "Medium",
      "q": "Move writes off the request thread. How does shutdown work?",
      "a": [
        "Use a bounded queue and decide how each level behaves on full capacity.",
        "Stop admitting new events before enqueueing the worker's stop marker. Drain admitted work, count delivery failures and bound sink calls. See F30 for the worked queue variant."
      ]
    }
  ],
  "recap": [
    "The level rule belongs to Logger. A Sink handles delivery. The immutable event keeps call context stable as the event moves through the system. A synchronized sink can be shared by concurrent callers as long as its implementation owns that policy.",
    "Filtered. No sink calls.",
    "Disk fails. Memory receives the event. Returned counts are delivered=1 and failed=1."
  ]
});
})();
