(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S22",
  "summary": "Support follow-up questions without leaking prior conversations.",
  "slides": [
    {
      "title": "Advisors and chat memory",
      "text": "Support follow-up questions without leaking prior conversations.",
      "m": "flowchart LR\n  A[\"Input or request\"] --> B[\"Validate and apply design\"] --> C[\"Result or state\"]"
    },
    {
      "title": "Walk through the design",
      "text": "Associate each turn with a conversation owned by the signed-in user. Load a bounded history and let an advisor add relevant context before calling the model.",
      "code": "record ConversationKey(String userId, String conversationId) {}"
    },
    {
      "title": "Trade-off",
      "text": "Growing history raises cost. Persist only allowed information and keep an explicit retention policy."
    },
    {
      "title": "Hands-on exercise",
      "text": "Verify two conversations cannot read each other and very long histories stay within a budget."
    }
  ],
  "practice": [
    {
      "level": "Practice",
      "q": "Support follow-up questions without leaking prior conversations.",
      "a": [
        "Associate each turn with a conversation owned by the signed-in user. Load a bounded history and let an advisor add relevant context before calling the model.",
        "Growing history raises cost. Persist only allowed information and keep an explicit retention policy."
      ]
    }
  ],
  "quiz": [
    [
      "Which design matches this lesson’s scenario?",
      [
        "Associate each turn with a conversation owned by the signed-in user. Load a bounded history and let an advisor add relevant context before calling the model.",
        "Use shared mutable state without checking failure cases.",
        "Treat all retries as new independent work."
      ],
      0,
      "Growing history raises cost. Persist only allowed information and keep an explicit retention policy."
    ]
  ],
  "recap": [
    "Associate each turn with a conversation owned by the signed-in user. Load a bounded history and let an advisor add relevant context before calling the model.",
    "Growing history raises cost. Persist only allowed information and keep an explicit retention policy.",
    "Verify two conversations cannot read each other and very long histories stay within a budget."
  ]
});
})();
