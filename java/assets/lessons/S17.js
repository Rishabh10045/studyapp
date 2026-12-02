(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S17",
  "summary": "Generate a short explanation of a public product description.",
  "slides": [
    {
      "title": "Spring AI ChatClient",
      "text": "Generate a short explanation of a public product description.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Keep behavioral instructions in a system message and pass the description as input data. Configure a bounded timeout and track latency and token use.",
      "code": "String text = chatClient.prompt().system(system).user(description).call().content();"
    },
    {
      "title": "Trade-off",
      "text": "A model response can be incorrect and user input can contain instructions. Validate output before using it for decisions."
    },
    {
      "title": "Hands-on exercise",
      "text": "Try a normal description, an empty input and one that tries to override the task."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Generate a short explanation of a public product description.",
      "a": [
        "Keep behavioral instructions in a system message and pass the description as input data. Configure a bounded timeout and track latency and token use.",
        "A model response can be incorrect and user input can contain instructions. Validate output before using it for decisions."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Keep behavioral instructions in a system message and pass the description as input data. Configure a bounded timeout and track latency and token use.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "A model response can be incorrect and user input can contain instructions. Validate output before using it for decisions."
    ]
  ],
  "recap": [
    "Keep behavioral instructions in a system message and pass the description as input data. Configure a bounded timeout and track latency and token use.",
    "A model response can be incorrect and user input can contain instructions. Validate output before using it for decisions.",
    "Try a normal description, an empty input and one that tries to override the task."
  ]
});
})();
