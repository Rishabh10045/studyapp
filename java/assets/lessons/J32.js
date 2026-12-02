(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "J32",
  "summary": "Copy a large CSV without loading it all.",
  "slides": [
    {
      "title": "I/O and NIO",
      "text": "Copy a large CSV without loading it all.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Open a buffered stream with try-with-resources. Stream the file in fixed-size chunks and write to a temporary file before publishing it with a move.",
      "code": "java.nio.file.Files.copy(source, target);"
    },
    {
      "title": "Trade-off",
      "text": "Use a large synthetic input to measure heap. Atomic moves depend on filesystem support."
    },
    {
      "title": "Hands-on exercise",
      "text": "Validate boundaries and report invalid line numbers without stopping valid rows."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Copy a large CSV without loading it all.",
      "a": [
        "Open a buffered stream with try-with-resources. Stream the file in fixed-size chunks and write to a temporary file before publishing it with a move.",
        "Use a large synthetic input to measure heap. Atomic moves depend on filesystem support."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Open a buffered stream with try-with-resources. Stream the file in fixed-size chunks and write to a temporary file before publishing it with a move.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Use a large synthetic input to measure heap. Atomic moves depend on filesystem support."
    ]
  ],
  "recap": [
    "Open a buffered stream with try-with-resources. Stream the file in fixed-size chunks and write to a temporary file before publishing it with a move.",
    "Use a large synthetic input to measure heap. Atomic moves depend on filesystem support.",
    "Validate boundaries and report invalid line numbers without stopping valid rows."
  ]
});
})();
