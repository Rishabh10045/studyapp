(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S15",
  "summary": "A browser should display search results as they arrive. If the tab closes, the upstream stream should stop.",
  "slides": [
    {
      "title": "WebFlux streaming and cancellation",
      "text": "A browser should display search results as they arrive. If the tab closes, the upstream stream should stop.",
      "m": "sequenceDiagram\n  participant B as Browser\n  participant A as WebFlux API\n  participant S as Search upstream\n  B->>A: GET /results\n  A->>S: Open event stream\n  S-->>A: result 1\n  A-->>B: result 1\n  B--xA: Client disconnects\n  A--xS: Cancel subscription"
    },
    {
      "title": "Trace the workflow",
      "text": "Use a Flux for multiple values and return it directly from the controller. WebClient also returns a publisher. Connecting the two preserves cancellation along a reactive upstream. Demand limits delivery when the producer supports it; bound buffering where it does not. Keep a separate deadline and test slow clients."
    },
    {
      "title": "Worked implementation",
      "text": "First result reaches the browser before the entire result set is available.",
      "code": "@GetMapping(value = \"/results\", produces = MediaType.TEXT_EVENT_STREAM_VALUE)\nFlux<Result> results() {\n    return client.get().uri(\"/search/stream\").retrieve()\n            .bodyToFlux(Result.class)\n            .doFinally(signal -> metrics.recordTermination(signal));\n}\n// In a reactor-test fixture for a stream that emits two results then stays open:\nStepVerifier.create(results.take(2)).expectNext(first, second).verifyComplete();",
      "lang": "java"
    },
    {
      "title": "Change the constraints",
      "text": "For ordinary request/response with blocking JDBC, MVC can be simpler. Virtual threads or boundedElastic can isolate blocking work, but database connections still cap concurrency."
    },
    {
      "title": "Verify the behavior",
      "text": "Create a Flux fixture that emits two values and then waits. Attach doOnCancel to that fixture, subscribe with StepVerifier and cancel after one value. Assert the fixture observed cancellation."
    }
  ],
  "examples": [
    [
      "Partial results",
      "First result reaches the browser before the entire result set is available."
    ],
    [
      "Client closes tab",
      "Cancellation releases an upstream connection when the source supports it."
    ]
  ],
  "pitfalls": [
    "Calling block() on an event-loop thread.",
    "Starting an independent subscribe() inside the controller so client cancellation cannot reach the upstream."
  ],
  "quiz": [
    [
      "What should a streaming MVC/WebFlux bridge do when its client disconnects?",
      [
        "Keep producing until the task queue fills",
        "Return a fake success record",
        "Cancel upstream work when supported"
      ],
      2,
      "Cancellation prevents abandoned connections from continuing to consume capacity."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Create a Flux fixture that emits two values and then waits. Attach doOnCancel to that fixture, subscribe with StepVerifier and cancel after one value. Assert the fixture observed cancellation.",
      "a": [
        "First result reaches the browser before the entire result set is available.",
        "Cancellation releases an upstream connection when the source supports it.",
        "For ordinary request/response with blocking JDBC, MVC can be simpler. Virtual threads or boundedElastic can isolate blocking work, but database connections still cap concurrency."
      ]
    }
  ],
  "recap": [
    "Cancellation prevents abandoned connections from continuing to consume capacity.",
    "For ordinary request/response with blocking JDBC, MVC can be simpler. Virtual threads or boundedElastic can isolate blocking work, but database connections still cap concurrency."
  ]
});
})();
