(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S22",
  "summary": "A user follows up with 'what about the first one?' The app needs the earlier turn from this conversation.",
  "slides": [
    {
      "title": "Chat memory with bounded conversations",
      "text": "A user follows up with 'what about the first one?' The app needs the earlier turn from this conversation.",
      "m": "flowchart LR\n  S[Authenticated user and conversation] --> V[Verify ownership]\n  V --> M[Bounded conversation history]\n  M --> A[Memory advisor]\n  P[New question] --> A\n  A --> L[Chat model]"
    },
    {
      "title": "Trace the workflow",
      "text": "Keep the identifier and conversation owner in trusted application state. Load a limited window of messages for that conversation. The memory advisor supplies this window to the model and updates it with the new turn. Storage retention and prompt history size are separate choices."
    },
    {
      "title": "Worked implementation",
      "text": "The conversation window lets the model resolve 'first one'.",
      "code": "ChatMemory memory = MessageWindowChatMemory.builder().maxMessages(8).build();\nvar advisor = MessageChatMemoryAdvisor.builder(memory).build();\nString answer = client.prompt().advisors(advisor)\n        .advisors(spec -> spec.param(ChatMemory.CONVERSATION_ID, authorizedConversationId))\n        .user(question).call().content();",
      "lang": "java"
    },
    {
      "title": "Change the constraints",
      "text": "More history helps reference resolution but consumes context and can preserve private material. The production app needs an access rule and retention policy. Do not rely on a client-supplied conversation ID without checking ownership."
    },
    {
      "title": "Verify the behavior",
      "text": "Run two conversations with different names and capture the outbound fixture prompts. Verify each prompt sees its own previous turn. Add ten short turns and assert older messages leave the prompt window. The builder's default store is process memory; exercise a persistent repository separately if required."
    }
  ],
  "examples": [
    [
      "Follow-up",
      "The conversation window lets the model resolve 'first one'."
    ],
    [
      "Two accounts",
      "Each user sees only the prompt context for their authorized conversation."
    ]
  ],
  "pitfalls": [
    "Using the default conversation ID for all users.",
    "Confusing the prompt window with deleting the entire conversation history."
  ],
  "quiz": [
    [
      "When should a conversation identifier be trusted?",
      [
        "After the server checks ownership",
        "Whenever the browser sends it",
        "Only if it has at least ten characters"
      ],
      0,
      "An opaque identifier separates records but does not prove authorization."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Run two conversations with different names and capture the outbound fixture prompts. Verify each prompt sees its own previous turn. Add ten short turns and assert older messages leave the prompt window. The builder's default store is process memory; exercise a persistent repository separately if required.",
      "a": [
        "The conversation window lets the model resolve 'first one'.",
        "Each user sees only the prompt context for their authorized conversation.",
        "More history helps reference resolution but consumes context and can preserve private material. The production app needs an access rule and retention policy. Do not rely on a client-supplied conversation ID without checking ownership."
      ]
    }
  ],
  "recap": [
    "An opaque identifier separates records but does not prove authorization.",
    "More history helps reference resolution but consumes context and can preserve private material. The production app needs an access rule and retention policy. Do not rely on a client-supplied conversation ID without checking ownership."
  ]
});
})();
