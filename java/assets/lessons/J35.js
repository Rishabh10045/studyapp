/* J35 · Publish a batch job configuration */
(function () {
  "use strict";
  var H = window.JAVA;
  H.registerLesson({
    "code": "J35",
    "summary": "Build an immutable batch configuration with nested defensive copies, a named factory, a validating builder and a composed retry strategy.",
    "slides": [
      {
        "title": "Publish a batch job configuration",
        "text": "After a job starts, the caller mutates its region set and adds an endpoint to the builder. The running job should keep the configuration it received at build time.",
        "m": "flowchart TD\n  C[\"Caller’s mutable region set\"]:::s0 -->|Set.copyOf| E[\"Immutable Endpoint\"]:::s2\n  B[\"Mutable Builder list\"]:::s1 -->|List.copyOf at build| O[\"Published BatchOptions\"]:::s2\n  E --> O\n  O --> J[\"Running job uses a stable snapshot\"]"
      },
      {
        "title": "Separate container copies from element copies",
        "text": "List.copyOf gives an unmodifiable list of references. If the elements are mutable, code can still mutate their state. The fixture uses an Endpoint record that snapshots its own region set, and a list of those immutable endpoints.",
        "table": [
          [
            "Input",
            "Boundary"
          ],
          [
            "Mutable caller set",
            "Endpoint captures Set.copyOf"
          ],
          [
            "Mutable builder list",
            "BatchOptions captures List.copyOf"
          ],
          [
            "URI, Duration and String",
            "Already immutable"
          ],
          [
            "Enum retry choice",
            "Stable strategy identity; keep enum state immutable"
          ]
        ]
      },
      {
        "title": "Runnable lab: build and mutate the inputs",
        "text": "Save as BatchOptionsDemo.java and run java BatchOptionsDemo.java with Java 17+. Observe what changes when the caller modifies the set and the builder after building.",
        "code": "import java.net.URI;\nimport java.time.Duration;\nimport java.util.ArrayList;\nimport java.util.HashSet;\nimport java.util.List;\nimport java.util.Objects;\nimport java.util.Set;\n\nclass BatchOptionsDemo {\n    interface RetryPolicy { boolean canRetry(int attempts); }\n    enum Retry implements RetryPolicy {\n        NONE(0), TWICE(2);\n\n        private final int retryLimit;\n        Retry(int retryLimit) { this.retryLimit = retryLimit; }\n        @Override public boolean canRetry(int attempts) { return attempts < retryLimit; }\n    }\n\n    record Endpoint(URI uri, Set<String> regions) {\n        Endpoint {\n            if (!\"https\".equals(Objects.requireNonNull(uri).getScheme())) {\n                throw new IllegalArgumentException(\"HTTPS endpoint required\");\n            }\n            regions = Set.copyOf(regions);\n        }\n    }\n\n    record BatchOptions(List<Endpoint> endpoints, Duration timeout, Retry retry) {\n        BatchOptions {\n            endpoints = List.copyOf(endpoints);\n            if (endpoints.isEmpty() || timeout.isNegative() || timeout.isZero()) {\n                throw new IllegalArgumentException(\"endpoint and positive timeout required\");\n            }\n            Objects.requireNonNull(retry);\n        }\n\n        static BatchOptions of(Endpoint endpoint) {\n            return new Builder(endpoint).build();\n        }\n\n        static final class Builder {\n            private final List<Endpoint> endpoints = new ArrayList<>();\n            private Duration timeout = Duration.ofSeconds(2);\n            private Retry retry = Retry.NONE;\n\n            Builder(Endpoint first) { endpoints.add(first); }\n            Builder add(Endpoint endpoint) { endpoints.add(endpoint); return this; }\n            Builder timeout(Duration value) { timeout = value; return this; }\n            Builder retry(Retry value) { retry = value; return this; }\n            BatchOptions build() { return new BatchOptions(endpoints, timeout, retry); }\n        }\n    }\n\n    public static void main(String[] args) {\n        Set<String> callerRegions = new HashSet<>(Set.of(\"in\"));\n        Endpoint first = new Endpoint(URI.create(\"https://example.test/first\"), callerRegions);\n        var builder = new BatchOptions.Builder(first).retry(Retry.TWICE);\n        BatchOptions built = builder.build();\n\n        callerRegions.add(\"eu\");\n        builder.add(new Endpoint(URI.create(\"https://example.test/second\"), Set.of(\"eu\")));\n        System.out.println(\"published endpoints: \" + built.endpoints().size());\n        System.out.println(\"published regions: \" + built.endpoints().get(0).regions());\n        System.out.println(\"default timeout: \" + BatchOptions.of(first).timeout().toSeconds());\n        System.out.println(\"retry available: \" + built.retry().canRetry(1));\n    }\n}",
        "lang": "java",
        "points": [
          "Expected: published endpoints: 1; published regions: [in]; default timeout: 2; retry available: true.",
          "Replace Duration in the builder with Duration.ZERO before build. Expect IllegalArgumentException.",
          "The constructor centralizes validation. Factory and builder both end there, so they honor the same invariants."
        ]
      },
      {
        "title": "Pick construction by intent",
        "text": "Use a constructor with a short, obvious required parameter list. A named factory communicates intent. A builder can express many optional fields and check the final combination when build runs.",
        "table": [
          [
            "Call shape",
            "Meaning"
          ],
          [
            "new Endpoint(uri, regions)",
            "One direct, validated construction path"
          ],
          [
            "BatchOptions.of(endpoint)",
            "A small valid configuration with conventional defaults"
          ],
          [
            "from(source)",
            "Usually signals conversion from another representation"
          ],
          [
            "valueOf(value)",
            "Common name for a value or an existing canonical instance; inspect the API"
          ],
          [
            "new Builder(endpoint).timeout(...).build()",
            "Collect optional choices, then take a validated snapshot"
          ]
        ]
      },
      {
        "title": "Compose behavior and keep lifetimes explicit",
        "text": "RetryPolicy describes a behavior. The Retry enum supplies a small fixed strategy set. Services can accept an interface when they need pluggable behavior, without extending the configuration class.",
        "points": [
          "Enum constants can represent fixed strategies, including a single INSTANCE when one object per class loader is appropriate.",
          "A configuration can describe an output path. The job that opens the writer owns closing it, usually with try-with-resources.",
          "Keep idempotency and attempt semantics separate from the Retry choice. In the fixture canRetry counts prior retries."
        ]
      },
      {
        "title": "Changed requirement: input element becomes mutable",
        "text": "If Endpoint starts holding a mutable credentials or headers object, the list copy alone no longer isolates the job. Prefer an immutable value object or snapshot the mutable data at its boundary.",
        "points": [
          "Add a regression check that mutating the caller’s collection after a build leaves output unchanged.",
          "Add tests that a failed build does not replace an already-published valid configuration."
        ]
      }
    ],
    "widget": {
      "heading": "Interactive: trace mutable inputs across the snapshot boundary",
      "caption": "Step through the worked fixture and compare the state after each operation.",
      "render": H.widgets.stepper({
    "steps": [
      {
        "label": "Build",
        "text": "The first configuration captures one endpoint and its region set.",
        "state": {
          "Builder list": "[first]",
          "Published list": "[first]",
          "Region snapshot": "[in]"
        }
      },
      {
        "label": "Mutate caller",
        "text": "The caller adds eu to its set. Endpoint already copied the set.",
        "state": {
          "Caller regions": "[in, eu]",
          "Published regions": "[in]"
        }
      },
      {
        "label": "Reuse builder",
        "text": "The builder gets a second endpoint. The published list stays unchanged.",
        "state": {
          "Builder list": "[first, second]",
          "Published list": "[first]"
        },
        "log": [
          "published endpoints: 1",
          "published regions: [in]"
        ]
      }
    ]
  })
    },
    "examples": [
      [
        "Worker configuration",
        "Snapshot input to preserve stable choices across independent jobs."
      ],
      [
        "API clients",
        "Use a named factory for defaults and a builder for explicit timeouts and endpoints."
      ],
      [
        "Storage abstraction",
        "Compose a service with a storage interface to test behavior with a fake."
      ]
    ],
    "pitfalls": [
      "Keeping a mutable input array or collection by reference.",
      "Validating only one construction path.",
      "Making a builder itself shared mutable state.",
      "Opening resources in a config object that has no owner for cleanup."
    ],
    "quiz": [
      [
        "What does List.copyOf guarantee about mutable elements?",
        [
          "It creates a deep copy of every element",
          "It snapshots list membership; element state depends on the element type",
          "It freezes future writes to the caller’s original list"
        ],
        1,
        "Copy nested mutable members where they enter the value object."
      ],
      [
        "Where should the mandatory timeout invariant live?",
        [
          "Only in the factory of",
          "Only in a caller’s UI validation",
          "In shared construction validation reached by all paths"
        ],
        2,
        "Both the factory and builder eventually construct the same validated value."
      ],
      [
        "When is a builder most useful?",
        [
          "When optional options and combinations make construction hard to read",
          "When one fixed parameter always suffices",
          "When post-construction mutation is the goal"
        ],
        0,
        "A builder can collect choices and publish a validated snapshot."
      ],
      [
        "Who should close a file resource described in configuration?",
        [
          "The job that opens it",
          "The enum that controls retries",
          "The record’s generated equals method"
        ],
        0,
        "Keep the resource lifetime where acquisition and use happen."
      ]
    ],
    "cheatsheet": {
      "table": [
        [
          "Need",
          "Pattern"
        ],
        [
          "Stable value",
          "Validated construction + defensive copies"
        ],
        [
          "Convenient default",
          "Named static factory"
        ],
        [
          "Many options",
          "Builder that snapshots at build"
        ],
        [
          "Replaceable behavior",
          "Interface and composition"
        ],
        [
          "Bounded resource lifetime",
          "try-with-resources"
        ]
      ]
    },
    "practice": [
      {
        "level": "Easy",
        "q": "Why does committing a builder’s list by reference break immutability?",
        "a": [
          "The next add mutates the same list the published object holds. Make a snapshot inside the constructed value."
        ]
      },
      {
        "level": "Medium",
        "q": "Modify the fixture to reuse the builder after building. Check that the first configuration has one endpoint, and the second has two.",
        "a": [
          "Call build again after add. List.copyOf in each call separates the published membership. The endpoints themselves remain immutable."
        ]
      },
      {
        "level": "Hard",
        "q": "A team wants two strategies that need network clients configured at runtime. Should they stay enum constants?",
        "a": [
          "Keep RetryPolicy as the interface. Inject configured implementations into the service and manage their resources at the application lifecycle boundary. Enum constants fit a small static set, while injection supports per-instance dependencies."
        ]
      }
    ],
    "recap": [
      "Final references are shallow; copy mutable inputs and design immutable elements.",
      "Choose factory or builder by caller needs.",
      "Share validation at construction.",
      "Compose behavior using an interface with a clear owner."
    ]
  });
})();
