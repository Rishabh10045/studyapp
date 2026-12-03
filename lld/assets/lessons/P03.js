(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P03",
  "summary": "Implement a fixed-capacity cache that evicts the least recently used key after insertion.",
  "slides": [
    {
      "title": "LRU Cache",
      "text": "Implement a fixed-capacity cache that evicts the least recently used key after insertion.",
      "points": [
        "Capacity is positive. Reads and updates refresh recency. A miss leaves ordering unchanged.",
        "The sample stores non-null keys and values.",
        "The synchronized methods protect one local cache instance."
      ],
      "m": "flowchart TD\n    H[\"Least recent · A\"] --> T[\"Most recent · B\"]\n    T --> R[\"get(A) moves A to most recent\"]\n    R --> I[\"put(C) adds C after A\"]\n    I --> E[\"Evict B · remains A → C\"]"
    },
    {
      "title": "Model and invariants",
      "text": "A hash table locates a key and a linked ordering tracks eviction. Java's access-order LinkedHashMap supplies both. A successful get changes the order, so reads need the same lock as writes."
    },
    {
      "title": "Executable Java example",
      "text": "Save this as `Case03.java` and run `java Case03.java` on Java 17 or later. The checks run without enabling Java assertions.",
      "code": "import java.util.*;\n\npublic class Case03 {\n    static final class Cache<K, V> {\n        private final int capacity;\n        private final LinkedHashMap<K, V> values = new LinkedHashMap<>(16, 0.75f, true);\n\n        Cache(int capacity) {\n            if (capacity < 1) throw new IllegalArgumentException(\"positive capacity required\");\n            this.capacity = capacity;\n        }\n\n        synchronized Optional<V> get(K key) {\n            return Optional.ofNullable(values.get(Objects.requireNonNull(key)));\n        }\n\n        synchronized void put(K key, V value) {\n            values.put(Objects.requireNonNull(key), Objects.requireNonNull(value));\n            if (values.size() > capacity) {\n                var oldest = values.keySet().iterator();\n                oldest.next();\n                oldest.remove();\n            }\n        }\n\n        synchronized List<K> oldestFirst() {\n            return List.copyOf(values.keySet());\n        }\n    }\n\n    public static void main(String[] args) {\n        var cache = new Cache<String, Integer>(2);\n        cache.put(\"A\", 1);\n        cache.put(\"B\", 2);\n        if (!cache.get(\"A\").equals(Optional.of(1))) throw new AssertionError(\"hit\");\n        cache.put(\"C\", 3);\n        if (cache.get(\"B\").isPresent()) throw new AssertionError(\"B is oldest\");\n        cache.put(\"A\", 9);\n        if (!cache.oldestFirst().equals(List.of(\"C\", \"A\"))) throw new AssertionError(\"order\");\n        var one = new Cache<String, Integer>(1);\n        one.put(\"A\", 1);\n        one.put(\"A\", 2);\n        if (!one.get(\"A\").equals(Optional.of(2))) throw new AssertionError(\"replace at capacity\");\n        System.out.println(\"Eviction, replacement and recency verified\");\n    }\n}"
    },
    {
      "title": "Trace the result",
      "table": [
        [
          "Operation",
          "Oldest → newest"
        ],
        [
          "put A, put B",
          "A → B"
        ],
        [
          "get A",
          "B → A"
        ],
        [
          "put C",
          "A → C, B evicted"
        ],
        [
          "put A again",
          "C → A with an updated value"
        ]
      ]
    },
    {
      "title": "Practice and review",
      "text": "Use a capacity of two. Insert A and B, get X, then insert C.",
      "points": [
        "X returns Optional.empty().",
        "A is still the least recent and is evicted. B and C remain."
      ]
    }
  ],
  "examples": [
    [
      "put A, put B",
      "A → B"
    ],
    [
      "get A",
      "B → A"
    ],
    [
      "put C",
      "A → C, B evicted"
    ],
    [
      "put A again",
      "C → A with an updated value"
    ]
  ],
  "pitfalls": [
    "A default LinkedHashMap uses insertion order. Use access order for LRU.",
    "Access-order get changes shared structure. Concurrent readers cannot safely treat it as a read-only operation.",
    "One local cache per process gives one recency order per process."
  ],
  "quiz": [
    [
      "Which statement distinguishes FIFO and LRU here?",
      [
        "FIFO evicts the largest value",
        "LRU ignores cache hits",
        "A successful read refreshes LRU recency"
      ],
      2,
      "The hit can change the next victim."
    ],
    [
      "Why take the same lock in get and put?",
      [
        "get rearranges the access-order map",
        "Optional requires a lock",
        "Both always delete a key"
      ],
      0,
      "Protect lookup, ordering and eviction as one invariant."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Use a capacity of two. Insert A and B, get X, then insert C.",
      "a": [
        "X returns Optional.empty().",
        "A is still the least recent and is evicted. B and C remain."
      ]
    },
    {
      "level": "Medium",
      "q": "How would TTL change the model?",
      "a": [
        "Store the expiry alongside each value. Check it before returning a hit.",
        "Inject a Clock or monotonic ticker in tests. Account for expired entries during admission or use a managed cache."
      ]
    }
  ],
  "recap": [
    "A hash table locates a key and a linked ordering tracks eviction. Java's access-order LinkedHashMap supplies both. A successful get changes the order, so reads need the same lock as writes.",
    "A → B",
    "B → A"
  ]
});
})();
