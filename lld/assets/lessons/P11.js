(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P11",
  "summary": "Publish to a topic and let two independent subscriber groups advance at their own pace.",
  "slides": [
    {
      "title": "Pub-Sub / Message Queue",
      "text": "Publish to a topic and let two independent subscriber groups advance at their own pace.",
      "points": [
        "One in-memory topic with increasing offsets, one in-flight record per group and one active reader per group.",
        "An acknowledgment advances only the group that handled the record.",
        "The sample retains all records and models replay. Add bounded retention and durable offsets before using a real broker."
      ],
      "m": "sequenceDiagram\n    participant P as Publisher\n    participant T as Topic\n    participant A as Billing group\n    participant B as Analytics group\n    P->>T: Append event at offset 0\n    A->>T: Poll group billing\n    T-->>A: Event 0\n    A->>T: Acknowledge offset 0\n    B->>T: Poll group analytics\n    T-->>B: Same event 0\n    Note over B,T: Analytics retains offset 0 until it acknowledges"
    },
    {
      "title": "Model and invariants",
      "text": "The log owns immutable records. Each group owns its next position through a cursor. A group can poll a record again before acknowledging it. Application side effects require idempotency because processing can succeed before the acknowledgment reaches the broker."
    },
    {
      "title": "Executable Java example",
      "text": "Save this as `Case11.java` and run `java Case11.java` on Java 17 or later. The checks run without enabling Java assertions.",
      "code": "import java.util.*;\n\npublic class Case11 {\n    record Message(int offset, String payload) {}\n\n    static final class Topic {\n        private final List<Message> records = new ArrayList<>();\n        private final Map<String, Integer> positions = new HashMap<>();\n\n        synchronized void subscribe(String group) {\n            positions.putIfAbsent(group, 0);\n        }\n\n        synchronized Message publish(String payload) {\n            var message = new Message(records.size(), Objects.requireNonNull(payload));\n            records.add(message);\n            return message;\n        }\n\n        synchronized Optional<Message> peek(String group) {\n            int offset = position(group);\n            return offset < records.size() ? Optional.of(records.get(offset)) : Optional.empty();\n        }\n\n        synchronized void acknowledge(String group, int offset) {\n            int expected = position(group);\n            if (offset != expected || offset >= records.size()) {\n                throw new IllegalArgumentException(\"acknowledge the next record in order\");\n            }\n            positions.put(group, expected + 1);\n        }\n\n        private int position(String group) {\n            Integer next = positions.get(group);\n            if (next == null) throw new IllegalArgumentException(\"unknown group\");\n            return next;\n        }\n    }\n\n    public static void main(String[] args) {\n        var topic = new Topic();\n        topic.subscribe(\"billing\");\n        topic.subscribe(\"analytics\");\n        topic.publish(\"invoice:42\");\n        topic.publish(\"invoice:43\");\n        Message first = topic.peek(\"billing\").orElseThrow();\n        if (!first.equals(topic.peek(\"billing\").orElseThrow())) throw new AssertionError(\"retry\");\n        topic.acknowledge(\"billing\", first.offset());\n        if (topic.peek(\"billing\").orElseThrow().offset() != 1) throw new AssertionError(\"billing did not advance\");\n        if (topic.peek(\"analytics\").orElseThrow().offset() != 0) throw new AssertionError(\"analytics was moved\");\n        try {\n            topic.acknowledge(\"analytics\", 1);\n            throw new AssertionError(\"ack skipped a message\");\n        } catch (IllegalArgumentException expected) { }\n        System.out.println(\"Independent cursors, retry and in-order acknowledgment verified\");\n    }\n}"
    },
    {
      "title": "Trace the result",
      "table": [
        [
          "Action",
          "Next offsets"
        ],
        [
          "Both groups start and read offset 0",
          "Billing=0, Analytics=0 until acknowledgment."
        ],
        [
          "Billing writes a side effect and crashes before ack",
          "Billing receives offset 0 again. Deduplicate the side effect using the event ID."
        ],
        [
          "Billing acknowledges 0",
          "Billing=1, Analytics=0. Analytics can continue at its own speed."
        ]
      ]
    },
    {
      "title": "Practice and review",
      "text": "Add a third group and consume all records from the beginning.",
      "points": [
        "subscribe starts that group at 0 in this model.",
        "After acknowledging both records, peek returns empty. Existing groups keep their own positions."
      ]
    }
  ],
  "examples": [
    [
      "Both groups start and read offset 0",
      "Billing=0, Analytics=0 until acknowledgment."
    ],
    [
      "Billing writes a side effect and crashes before ack",
      "Billing receives offset 0 again. Deduplicate the side effect using the event ID."
    ],
    [
      "Billing acknowledges 0",
      "Billing=1, Analytics=0. Analytics can continue at its own speed."
    ]
  ],
  "pitfalls": [
    "Removing a message when one group reads it breaks fan-out to other groups.",
    "Acknowledging before committing a side effect can lose work.",
    "A production broker needs limits for retention, bytes and lag. Define what a group sees after its offset expires."
  ],
  "quiz": [
    [
      "Billing acknowledges offset 0. What happens to the Analytics cursor?",
      [
        "It stays unchanged",
        "It moves to 1",
        "It resets the topic"
      ],
      0,
      "Each group has its own cursor."
    ],
    [
      "Why would a processed record be delivered again?",
      [
        "The payload is immutable",
        "Its offset was published before subscribing",
        "Processing succeeded but acknowledgment was never recorded"
      ],
      2,
      "The broker can only know the stored cursor."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Add a third group and consume all records from the beginning.",
      "a": [
        "subscribe starts that group at 0 in this model.",
        "After acknowledging both records, peek returns empty. Existing groups keep their own positions."
      ]
    },
    {
      "level": "Medium",
      "q": "How would two workers share one group?",
      "a": [
        "Define one in-flight owner per partition or dispatch claim.",
        "Use leasing, bounded retries and assignment generations when ownership can move."
      ]
    }
  ],
  "recap": [
    "The log owns immutable records. Each group owns its next position through a cursor. A group can poll a record again before acknowledging it. Application side effects require idempotency because processing can succeed before the acknowledgment reaches the broker.",
    "Billing=0, Analytics=0 until acknowledgment.",
    "Billing receives offset 0 again. Deduplicate the side effect using the event ID."
  ]
});
})();
