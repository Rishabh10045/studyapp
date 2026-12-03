(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S17",
  "summary": "Our product extractor accepts a public product description and requests a price. Practice how the app talks to a model without needing an API key.",
  "slides": [
    {
      "title": "ChatClient with a deterministic provider fixture",
      "text": "Our product extractor accepts a public product description and requests a price. Practice how the app talks to a model without needing an API key.",
      "m": "sequenceDiagram\n  participant C as Caller\n  participant P as PriceExtractor\n  participant M as ChatModel fixture\n  C->>P: Product description\n  P->>M: System instruction + source\n  M-->>P: Fixed JSON response\n  P-->>C: Verified price or review"
    },
    {
      "title": "Trace the workflow",
      "text": "Use java/labs/spring-ai. The Maven POM pins Spring Boot and imports the Spring AI BOM. LabApplication builds a ChatClient from the injected Builder. With the default profile, ChatModel is a local fixture. The live profile makes a provider call and reads credentials from the process environment. Put behavior in the system message and source content in a separate user message."
    },
    {
      "title": "Worked implementation",
      "text": "This test returns a known JSON proposal even for a different input. Validation catches the mismatch in the next lesson.",
      "code": "ChatClient client = builder.build();\nvar response = client.prompt()\n        .system(\"Answer with source evidence.\")\n        .user(sourceText)\n        .call().chatResponse();\nvar usage = response.getMetadata().getUsage();",
      "lang": "java"
    },
    {
      "title": "Change the constraints",
      "text": "The fixture is repeatable and free of model calls. A real provider introduces variable response time, cost and output. Set HTTP timeouts before doing a live experiment. Keep source text and secrets out of routine logs."
    },
    {
      "title": "Verify the behavior",
      "text": "Run mvn test in java/labs/spring-ai and then run the app. Send 'Price: 1299 cents' and compare the result with the fixture response. Use the live profile only with a configured provider and synthetic input. Record model name, latency and usage when the provider supplies it."
    }
  ],
  "examples": [
    [
      "Fixture profile",
      "This test returns a known JSON proposal even for a different input. Validation catches the mismatch in the next lesson."
    ],
    [
      "Live experiment",
      "Set a small output budget and record the latency distribution rather than relying on one response."
    ]
  ],
  "pitfalls": [
    "Treating system instructions as authorization.",
    "Logging raw prompts or parsing output before handling provider timeouts."
  ],
  "quiz": [
    [
      "What does a fixed ChatModel fixture let you test?",
      [
        "Production model accuracy",
        "Application parsing and validation deterministically",
        "The provider's actual token price"
      ],
      1,
      "The fixture substitutes a known model response so app behavior is repeatable."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Run mvn test in java/labs/spring-ai and then run the app. Send 'Price: 1299 cents' and compare the result with the fixture response. Use the live profile only with a configured provider and synthetic input. Record model name, latency and usage when the provider supplies it.",
      "a": [
        "This test returns a known JSON proposal even for a different input. Validation catches the mismatch in the next lesson.",
        "Set a small output budget and record the latency distribution rather than relying on one response.",
        "The fixture is repeatable and free of model calls. A real provider introduces variable response time, cost and output. Set HTTP timeouts before doing a live experiment. Keep source text and secrets out of routine logs."
      ]
    }
  ],
  "recap": [
    "The fixture substitutes a known model response so app behavior is repeatable.",
    "The fixture is repeatable and free of model calls. A real provider introduces variable response time, cost and output. Set HTTP timeouts before doing a live experiment. Keep source text and secrets out of routine logs."
  ]
});
})();
