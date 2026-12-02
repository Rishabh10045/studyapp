(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S19",
  "summary": "Find passages about refunds even when the query says returns.",
  "slides": [
    {
      "title": "Embeddings and vector stores",
      "text": "Find passages about refunds even when the query says returns.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Split documents into passages, embed them, and store vectors with source IDs and metadata. Embed the query with the same model and rank nearby vectors.",
      "code": "record Passage(String sourceId, String text, Map<String, Object> metadata) {}"
    },
    {
      "title": "Trade-off",
      "text": "Similarity is approximate and domain dependent. Tune chunk size and measure recall before switching index or embedding model."
    },
    {
      "title": "Hands-on exercise",
      "text": "Compare lexical and semantic results for ten labeled queries."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Find passages about refunds even when the query says returns.",
      "a": [
        "Split documents into passages, embed them, and store vectors with source IDs and metadata. Embed the query with the same model and rank nearby vectors.",
        "Similarity is approximate and domain dependent. Tune chunk size and measure recall before switching index or embedding model."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Split documents into passages, embed them, and store vectors with source IDs and metadata. Embed the query with the same model and rank nearby vectors.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Similarity is approximate and domain dependent. Tune chunk size and measure recall before switching index or embedding model."
    ]
  ],
  "recap": [
    "Split documents into passages, embed them, and store vectors with source IDs and metadata. Embed the query with the same model and rank nearby vectors.",
    "Similarity is approximate and domain dependent. Tune chunk size and measure recall before switching index or embedding model.",
    "Compare lexical and semantic results for ten labeled queries."
  ]
});
})();
