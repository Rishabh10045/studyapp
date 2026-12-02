(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S16",
  "summary": "Ship a Spring Boot service as a repeatable build.",
  "slides": [
    {
      "title": "Docker and deployment",
      "text": "Ship a Spring Boot service as a repeatable build.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Build an image from a pinned base, run as a non-root user, inject secrets at runtime, and define a readiness probe. Set memory limits and check graceful shutdown.",
      "code": "docker run --rm -p 8080:8080 study-service"
    },
    {
      "title": "Trade-off",
      "text": "A healthy process can still be unable to serve requests. Readiness should reflect critical dependencies without making short incidents restart the process."
    },
    {
      "title": "Hands-on exercise",
      "text": "Run the image locally, check readiness, and test a rolling upgrade under traffic."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Ship a Spring Boot service as a repeatable build.",
      "a": [
        "Build an image from a pinned base, run as a non-root user, inject secrets at runtime, and define a readiness probe. Set memory limits and check graceful shutdown.",
        "A healthy process can still be unable to serve requests. Readiness should reflect critical dependencies without making short incidents restart the process."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Build an image from a pinned base, run as a non-root user, inject secrets at runtime, and define a readiness probe. Set memory limits and check graceful shutdown.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "A healthy process can still be unable to serve requests. Readiness should reflect critical dependencies without making short incidents restart the process."
    ]
  ],
  "recap": [
    "Build an image from a pinned base, run as a non-root user, inject secrets at runtime, and define a readiness probe. Set memory limits and check graceful shutdown.",
    "A healthy process can still be unable to serve requests. Readiness should reflect critical dependencies without making short incidents restart the process.",
    "Run the image locally, check readiness, and test a rolling upgrade under traffic."
  ]
});
})();
