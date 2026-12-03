(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S21",
  "summary": "Allow a model to look up a customer's order status. The caller's identity comes from the server session.",
  "slides": [
    {
      "title": "Tool calling with application-side authorization",
      "text": "Allow a model to look up a customer's order status. The caller's identity comes from the server session.",
      "m": "sequenceDiagram\n  participant M as Chat model\n  participant A as Application tool handler\n  participant S as Order service\n  M->>A: orderStatus(orderId)\n  A->>A: Load trusted caller\n  A->>S: Read visible order\n  S-->>A: Status or denied\n  A-->>M: Bounded result"
    },
    {
      "title": "Trace the workflow",
      "text": "Register a narrow tool on the ChatClient. The model supplies an order ID. The application supplies the authenticated viewer and performs authorization inside the tool. Return a small status value and keep sensitive fields out of the model context."
    },
    {
      "title": "Worked implementation",
      "text": "The model chooses O1 and the tool returns SHIPPED.",
      "code": "class OrderTools {\n    private final OrderService orders;\n    private final Viewer viewer;\n    OrderTools(OrderService orders, Viewer viewer) {\n        this.orders = orders;\n        this.viewer = viewer;\n    }\n    @Tool(description = \"Read the current status of a visible order\")\n    String orderStatus(String orderId) {\n        return orders.findVisibleStatus(viewer, orderId).orElse(\"UNAVAILABLE\");\n    }\n}\nString answer = client.prompt().user(question)\n        .tools(new OrderTools(orders, authenticatedViewer)).call().content();",
      "lang": "java"
    },
    {
      "title": "Change the constraints",
      "text": "Tool calling is useful when a model needs current application data. A tool with side effects requires a stronger workflow with explicit approval when appropriate, idempotency and audit."
    },
    {
      "title": "Verify the behavior",
      "text": "Use synthetic order O1 owned by Alice and O2 owned by Bob. Call OrderTools directly as Alice. Assert O1 returns a status and O2 returns UNAVAILABLE. Add a slow fixture and bound the call before exercising the model path."
    }
  ],
  "examples": [
    [
      "Allowed order",
      "The model chooses O1 and the tool returns SHIPPED."
    ],
    [
      "Other owner's order",
      "The tool returns a neutral denial as it would for a missing order."
    ]
  ],
  "pitfalls": [
    "Accepting a user ID from tool arguments as proof of identity.",
    "Making a model call the only place where authorization is checked."
  ],
  "quiz": [
    [
      "Which value identifies who may see an order?",
      [
        "The viewer argument guessed by the model",
        "The order description's user name",
        "The authenticated viewer supplied by the server"
      ],
      2,
      "Tool arguments are model-generated input and must pass normal application checks."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Use synthetic order O1 owned by Alice and O2 owned by Bob. Call OrderTools directly as Alice. Assert O1 returns a status and O2 returns UNAVAILABLE. Add a slow fixture and bound the call before exercising the model path.",
      "a": [
        "The model chooses O1 and the tool returns SHIPPED.",
        "The tool returns a neutral denial as it would for a missing order.",
        "Tool calling is useful when a model needs current application data. A tool with side effects requires a stronger workflow with explicit approval when appropriate, idempotency and audit."
      ]
    }
  ],
  "recap": [
    "Tool arguments are model-generated input and must pass normal application checks.",
    "Tool calling is useful when a model needs current application data. A tool with side effects requires a stronger workflow with explicit approval when appropriate, idempotency and audit."
  ]
});
})();
