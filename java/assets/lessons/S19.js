(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S19",
  "summary": "A customer asks how to send shoes back. The policy uses the word 'returns'. Retrieve the useful policy passage.",
  "slides": [
    {
      "title": "Embeddings, metadata and semantic search",
      "text": "A customer asks how to send shoes back. The policy uses the word 'returns'. Retrieve the useful policy passage.",
      "m": "flowchart LR\n  D[Policy passages with IDs] --> E[Embedding model]\n  E --> V[Vector index]\n  Q[Question] --> E2[Same embedding model]\n  E2 --> V\n  V --> R[Ranked authorized passages]"
    },
    {
      "title": "Trace the workflow",
      "text": "Start with three short fixture passages: returns within 30 days, order tracking, and store hours. Split larger policies by section with stable source IDs, embed each chunk and store vectors with metadata. Embed each query with the same model and search the allowed catalog. Compare semantic results with a literal keyword baseline."
    },
    {
      "title": "Worked implementation",
      "text": "An exact product code can be easier to find with lexical search.",
      "code": "vectorStore.add(List.of(\n    new Document(\"Returns accepted within 30 days.\", Map.of(\"section\", \"returns\")),\n    new Document(\"Track an order in your account.\", Map.of(\"section\", \"tracking\"))\n));\nvar matches = vectorStore.similaritySearch(\n    SearchRequest.builder().query(\"Can I send these shoes back?\")\n        .topK(2).filterExpression(\"section == 'returns'\").build());",
      "lang": "java"
    },
    {
      "title": "Change the constraints",
      "text": "Smaller chunks give precise matches but can separate a rule from its exception. Measure retrieval recall with labels before tuning chunk size. Changing embedding models requires re-embedding compatible vectors."
    },
    {
      "title": "Verify the behavior",
      "text": "Choose an EmbeddingModel and a local SimpleVectorStore for the fixture corpus. Run an exact-word query and a paraphrase. Record whether the returns passage appears in the top two. An unrelated query should not be treated as an answer just because the store returns a nearest item."
    }
  ],
  "examples": [
    [
      "Keyword wins",
      "An exact product code can be easier to find with lexical search."
    ],
    [
      "Semantic wins",
      "A paraphrase can retrieve a passage without sharing its keywords."
    ]
  ],
  "pitfalls": [
    "Mixing vectors from different models in the same index.",
    "Treating nearest neighbor rank as factual confidence."
  ],
  "quiz": [
    [
      "You change the embedding model used for queries. What should you verify or rebuild?",
      [
        "The stored document vectors",
        "The product database's order IDs",
        "The Java source line endings"
      ],
      0,
      "Query and stored vectors must live in compatible embedding spaces."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Choose an EmbeddingModel and a local SimpleVectorStore for the fixture corpus. Run an exact-word query and a paraphrase. Record whether the returns passage appears in the top two. An unrelated query should not be treated as an answer just because the store returns a nearest item.",
      "a": [
        "An exact product code can be easier to find with lexical search.",
        "A paraphrase can retrieve a passage without sharing its keywords.",
        "Smaller chunks give precise matches but can separate a rule from its exception. Measure retrieval recall with labels before tuning chunk size. Changing embedding models requires re-embedding compatible vectors."
      ]
    }
  ],
  "recap": [
    "Query and stored vectors must live in compatible embedding spaces.",
    "Smaller chunks give precise matches but can separate a rule from its exception. Measure retrieval recall with labels before tuning chunk size. Changing embedding models requires re-embedding compatible vectors."
  ]
});
})();
