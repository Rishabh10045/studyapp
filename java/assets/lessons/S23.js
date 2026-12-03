(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S23",
  "summary": "Two teaching apps need the same read-only policy tool. Expose it through a local MCP server so each can discover and invoke it.",
  "slides": [
    {
      "title": "MCP client, server and tool boundaries",
      "text": "Two teaching apps need the same read-only policy tool. Expose it through a local MCP server so each can discover and invoke it.",
      "m": "sequenceDiagram\n  participant H as Host application\n  participant C as MCP client\n  participant S as Local MCP server\n  H->>C: Open session\n  C->>S: Initialize\n  C->>S: List tools\n  S-->>C: list_policy schema\n  C->>S: Call list_policy with section\n  S-->>C: Selected policy text"
    },
    {
      "title": "Trace the workflow",
      "text": "The host makes policy decisions, the client manages a session, and the server exposes capabilities. Tools invoke operations; resources expose addressable data; prompts offer templates. Start with a local standard I/O transport for one read-only learning tool. Streamable HTTP is an option when the server is remote."
    },
    {
      "title": "Worked implementation",
      "text": "Client launches a local subprocess and exchanges messages over standard input/output.",
      "code": "// Conceptual client calls after initializing a local MCP client.\nvar tools = client.listTools();\nvar result = client.callTool(new McpSchema.CallToolRequest(\n        \"list_policy\", Map.of(\"section\", \"returns\")));",
      "lang": "java"
    },
    {
      "title": "Change the constraints",
      "text": "A protocol makes discovery and transport reusable. The app still owns input validation, trust, authorization and deadlines. Treat tool descriptions and returned data as untrusted."
    },
    {
      "title": "Verify the behavior",
      "text": "Create a local server that serves a synthetic returns policy. Verify initialize, list tools, and a valid call. Try an unknown tool and a delayed response. Set a client deadline and keep an allowlist for the tool names exposed to a model."
    }
  ],
  "examples": [
    [
      "Local transport",
      "Client launches a local subprocess and exchanges messages over standard input/output."
    ],
    [
      "Remote transport",
      "Check identity and permissions at each server boundary before executing operations."
    ]
  ],
  "pitfalls": [
    "Giving untrusted tools unrestricted credentials.",
    "Treating discovery as approval to execute every listed capability."
  ],
  "quiz": [
    [
      "What does listing an MCP tool establish?",
      [
        "It is permitted to perform writes",
        "Its name and declared input contract",
        "Its output is always correct"
      ],
      1,
      "Discovery says what the server advertises. Application policy determines execution."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Create a local server that serves a synthetic returns policy. Verify initialize, list tools, and a valid call. Try an unknown tool and a delayed response. Set a client deadline and keep an allowlist for the tool names exposed to a model.",
      "a": [
        "Client launches a local subprocess and exchanges messages over standard input/output.",
        "Check identity and permissions at each server boundary before executing operations.",
        "A protocol makes discovery and transport reusable. The app still owns input validation, trust, authorization and deadlines. Treat tool descriptions and returned data as untrusted."
      ]
    }
  ],
  "recap": [
    "Discovery says what the server advertises. Application policy determines execution.",
    "A protocol makes discovery and transport reusable. The app still owns input validation, trust, authorization and deadlines. Treat tool descriptions and returned data as untrusted."
  ]
});
})();
