(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S14",
  "summary": "Orders works, but the inventory service stalls. A customer should see 'stock unknown' within the page deadline.",
  "slides": [
    {
      "title": "Spring Cloud and service resilience",
      "text": "Orders works, but the inventory service stalls. A customer should see 'stock unknown' within the page deadline.",
      "m": "flowchart LR\n  U[Browser] --> G[Spring Cloud Gateway]\n  G --> O[Orders API]\n  O --> B{Inventory circuit}\n  B --> I[Inventory lookup]\n  B --> F[Stock unknown]\n  C[Config and discovery] -.-> O"
    },
    {
      "title": "Trace the workflow",
      "text": "Give the inventory client its own timeout. The circuit breaker counts configured failures, opens when the threshold is crossed and rejects later calls quickly. Half-open admits a small probe set. A bulkhead limits concurrent work while calls are still hanging. Route names and deadlines are centrally configured for this exercise. A service registry resolves targets when they change."
    },
    {
      "title": "Worked implementation",
      "text": "The first slow lookup returns UNKNOWN after the configured client limit.",
      "code": "InventoryStatus status = breaker.run(\n    () -> inventoryClient.find(sku),\n    failure -> InventoryStatus.UNKNOWN\n);",
      "lang": "java"
    },
    {
      "title": "Change the constraints",
      "text": "Retry only when the operation permits repeat execution and the total fits the caller deadline. A read fallback can show 'stock unknown'; a checkout should pause until real stock can be checked."
    },
    {
      "title": "Verify the behavior",
      "text": "Create an inventory fixture with a 2-second delay and configure a client timeout of 200 ms. Send enough requests to reach the configured minimum call count. Observe timeout then open behavior, turn the fixture healthy and verify half-open probes. Preserve UNKNOWN separately from OUT_OF_STOCK."
    }
  ],
  "examples": [
    [
      "Timeout",
      "The first slow lookup returns UNKNOWN after the configured client limit."
    ],
    [
      "Open circuit",
      "Another lookup returns UNKNOWN without the outgoing HTTP call."
    ]
  ],
  "pitfalls": [
    "Returning out-of-stock when the inventory service is unreachable.",
    "Retrying writes without idempotency or retrying after the caller deadline."
  ],
  "quiz": [
    [
      "What protects the app while multiple slow calls are already in flight?",
      [
        "Longer timeout",
        "A concurrency bulkhead",
        "Config Server"
      ],
      1,
      "A bulkhead bounds simultaneous client work. The circuit reacts to observed failures."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Create an inventory fixture with a 2-second delay and configure a client timeout of 200 ms. Send enough requests to reach the configured minimum call count. Observe timeout then open behavior, turn the fixture healthy and verify half-open probes. Preserve UNKNOWN separately from OUT_OF_STOCK.",
      "a": [
        "The first slow lookup returns UNKNOWN after the configured client limit.",
        "Another lookup returns UNKNOWN without the outgoing HTTP call.",
        "Retry only when the operation permits repeat execution and the total fits the caller deadline. A read fallback can show 'stock unknown'; a checkout should pause until real stock can be checked."
      ]
    }
  ],
  "recap": [
    "A bulkhead bounds simultaneous client work. The circuit reacts to observed failures.",
    "Retry only when the operation permits repeat execution and the total fits the caller deadline. A read fallback can show 'stock unknown'; a checkout should pause until real stock can be checked."
  ]
});
})();
