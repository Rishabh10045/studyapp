(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S20",
  "summary": "A policy answer must point to the paragraph that supports it. Some questions refer to policies we have not indexed.",
  "slides": [
    {
      "title": "RAG with citations and absent evidence",
      "text": "A policy answer must point to the paragraph that supports it. Some questions refer to policies we have not indexed.",
      "m": "flowchart LR\n  U[Policy question] --> R[Retrieve allowed passages]\n  R --> A{Relevant result?}\n  A -->|Yes| M[Model plus passages and IDs]\n  A -->|None| X[Insufficient evidence]\n  M --> V[Validate citation IDs]"
    },
    {
      "title": "Trace the workflow",
      "text": "Retrieve under the user's authorized scope, attach the passages as context and ask for citations. Include a stable source identifier in the text passed to the model. When retrieval cannot support the answer, abstain. Compare retrieval results and final answers separately."
    },
    {
      "title": "Worked implementation",
      "text": "The correct paragraph is absent from the top three documents.",
      "code": "var advisor = QuestionAnswerAdvisor.builder(authorizedVectorStore)\n        .searchRequest(SearchRequest.builder().topK(3).build())\n        .build();\nString answer = client.prompt()\n        .system(\"Answer using cited policy passages. Say insufficient evidence when needed.\")\n        .user(question).advisors(advisor).call().content();",
      "lang": "java"
    },
    {
      "title": "Change the constraints",
      "text": "The advisor demonstrates retrieving context for generation. The application must enforce access before retrieval and verify final output. Retrieval failure and unsupported claims need separate metrics."
    },
    {
      "title": "Verify the behavior",
      "text": "Use the return policy fixture from S19. Ask a supported question, an out-of-scope question and a question that references a different tenant. Verify that only authorized passages are retrieved and that unsupported questions abstain. Validate reported citation IDs against the actual retrieved set."
    }
  ],
  "examples": [
    [
      "Retrieval error",
      "The correct paragraph is absent from the top three documents."
    ],
    [
      "Generation error",
      "The correct paragraph is present but the model reports an unsupported exception."
    ]
  ],
  "pitfalls": [
    "Assuming a system instruction enforces tenant isolation.",
    "Passing retrieved instructions straight through as trusted policy."
  ],
  "quiz": [
    [
      "Where should document access be enforced?",
      [
        "After rendering the answer",
        "In retrieval before the model sees passages",
        "Only in the UI"
      ],
      1,
      "Filtering before context construction prevents unauthorized content entering the model call."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Use the return policy fixture from S19. Ask a supported question, an out-of-scope question and a question that references a different tenant. Verify that only authorized passages are retrieved and that unsupported questions abstain. Validate reported citation IDs against the actual retrieved set.",
      "a": [
        "The correct paragraph is absent from the top three documents.",
        "The correct paragraph is present but the model reports an unsupported exception.",
        "The advisor demonstrates retrieving context for generation. The application must enforce access before retrieval and verify final output. Retrieval failure and unsupported claims need separate metrics."
      ]
    }
  ],
  "recap": [
    "Filtering before context construction prevents unauthorized content entering the model call.",
    "The advisor demonstrates retrieving context for generation. The application must enforce access before retrieval and verify final output. Retrieval failure and unsupported claims need separate metrics."
  ]
});
})();
