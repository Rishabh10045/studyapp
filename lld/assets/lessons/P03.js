(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P03",
  "summary": "Evict the least recently used entry at capacity.",
  "slides": [
    {
      "title": "LRU Cache",
      "text": "Evict the least recently used entry at capacity.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Use a map and doubly linked list, or Java LinkedHashMap in access order. A get refreshes recency; update and eviction must protect shared state together.",
      "code": "new java.util.LinkedHashMap<String, String>(16, 0.75f, true);"
    },
    {
      "title": "Trade-off",
      "text": "One lock preserves ordering but can limit throughput. Segmenting changes global LRU semantics."
    },
    {
      "title": "Hands-on exercise",
      "text": "Test capacity one, updates, misses and recency after get."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Evict the least recently used entry at capacity.",
      "a": [
        "Use a map and doubly linked list, or Java LinkedHashMap in access order. A get refreshes recency; update and eviction must protect shared state together.",
        "One lock preserves ordering but can limit throughput. Segmenting changes global LRU semantics."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Use a map and doubly linked list, or Java LinkedHashMap in access order. A get refreshes recency; update and eviction must protect shared state together.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "One lock preserves ordering but can limit throughput. Segmenting changes global LRU semantics."
    ]
  ],
  "recap": [
    "Use a map and doubly linked list, or Java LinkedHashMap in access order. A get refreshes recency; update and eviction must protect shared state together.",
    "One lock preserves ordering but can limit throughput. Segmenting changes global LRU semantics.",
    "Test capacity one, updates, misses and recency after get."
  ]
});
})();
