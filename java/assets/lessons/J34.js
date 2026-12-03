/* J34 · A newer service reads yesterday’s order file */
(function () {
  "use strict";
  var H = window.JAVA;
  H.registerLesson({
    "code": "J34",
    "summary": "Round-trip a validated order DTO, read two JSON schema versions, and distinguish JSON, native Java serialization and binary schemas.",
    "slides": [
      {
        "title": "A newer service reads yesterday’s order file",
        "text": "The original feed stored orders in INR. The producer now writes a currency field and an optional note. Define how the new reader interprets missing and unfamiliar fields.",
        "m": "flowchart TD\n  A[\"Version 1: orderId + totalCents\"]:::s0 --> R[\"Read known fields\"]\n  B[\"Version 2: adds currency + note\"]:::s1 --> R\n  R --> V[\"Validate ID and total; default legacy currency\"]:::s2\n  V --> D[\"Typed Order DTO\"]"
      },
      {
        "title": "The wire contract governs compatibility",
        "text": "Serialization encodes state as bytes. Deserialization reconstructs a value under a declared contract. A record constructor can validate values after a parser has mapped the fields.",
        "table": [
          [
            "Field change",
            "Reader behavior in this lab"
          ],
          [
            "currency absent or null",
            "Defaults to INR because the legacy contract guarantees INR"
          ],
          [
            "Unknown note",
            "Ignored by this DTO; keep it in the contract when downstream needs it"
          ],
          [
            "totalCents missing",
            "Rejected; Long preserves the absent state before validation"
          ],
          [
            "Existing cents become a formatted string",
            "Treat as an incompatible contract change and add a separately versioned field. Jackson coercion settings also matter."
          ]
        ]
      },
      {
        "title": "Runnable lab: compare both formats",
        "text": "Save as OrderJson.java. Put matching jackson-annotations, jackson-core and jackson-databind 2.19.4 JARs from Maven Central in a local lib directory. Run java -cp \"lib/*\" OrderJson.java with Java 17+.",
        "lang": "java",
        "code": "import com.fasterxml.jackson.annotation.JsonIgnoreProperties;\nimport com.fasterxml.jackson.databind.DeserializationFeature;\nimport com.fasterxml.jackson.databind.ObjectMapper;\n\nclass OrderJson {\n    @JsonIgnoreProperties(ignoreUnknown = true)\n    record Order(String orderId, Long totalCents, String currency) {\n        Order {\n            if (orderId == null || orderId.isBlank()\n                    || totalCents == null || totalCents <= 0) {\n                throw new IllegalArgumentException(\"order ID and positive total required\");\n            }\n            currency = currency == null ? \"INR\" : currency; // version 1 used INR only\n            if (!currency.equals(\"INR\") && !currency.equals(\"USD\")) {\n                throw new IllegalArgumentException(\"unsupported currency\");\n            }\n        }\n    }\n\n    public static void main(String[] args) throws Exception {\n        var mapper = new ObjectMapper()\n                .enable(DeserializationFeature.FAIL_ON_TRAILING_TOKENS);\n        String v1 = \"{\\\"orderId\\\":\\\"A1\\\",\\\"totalCents\\\":1500}\";\n        String v2 = \"{\\\"orderId\\\":\\\"A1\\\",\\\"totalCents\\\":1500,\\\"currency\\\":\\\"INR\\\",\\\"note\\\":\\\"gift\\\"}\";\n\n        Order old = mapper.readValue(v1, Order.class);\n        Order current = mapper.readValue(v2, Order.class);\n        System.out.println(\"equivalent: \" + old.equals(current));\n        String saved = mapper.writeValueAsString(current);\n        System.out.println(\"round trip: \" + current.equals(mapper.readValue(saved, Order.class)));\n        try {\n            mapper.readValue(\"{\\\"orderId\\\":\\\"A1\\\"}\", Order.class);\n            throw new AssertionError(\"missing total should fail\");\n        } catch (com.fasterxml.jackson.databind.JsonMappingException ex) {\n            System.out.println(\"missing total: rejected\");\n        }\n    }\n}",
        "points": [
          "Expected: equivalent: true; round trip: true; missing total: rejected.",
          "Change currency in v2 to USD. Both payloads can still parse, but they no longer mean the same order value.",
          "Test exact wire-type requirements separately. A generic object mapper can coerce values and accepting JSON still requires input and domain validation."
        ]
      },
      {
        "title": "Native Java object streams",
        "text": "ObjectOutputStream records a Serializable object graph. ObjectInputStream rebuilds it, potentially running class-defined deserialization hooks. serialVersionUID provides a compatibility check for ordinary Serializable classes, and transient fields are excluded from default serialization.",
        "points": [
          "Avoid native deserialization for untrusted input. A filter can restrict classes and graph resources for trusted legacy formats, while migration to a defined data contract reduces exposure.",
          "Custom readObject and writeObject alter the serialization contract. readResolve can substitute a canonical instance. Enums have special serialization behavior by constant name.",
          "For polymorphic JSON, allowlist explicit subtypes with logical type names. Avoid treating untrusted type metadata as arbitrary Java class names."
        ]
      },
      {
        "title": "When a schema-first binary format pays off",
        "text": "Protobuf and Avro provide compact, machine-readable data contracts. Keep Protobuf field numbers stable and reserve removed numbers. With Avro, check writer/reader schema compatibility and define defaults for added fields that old writers omit.",
        "table": [
          [
            "Format",
            "Useful when"
          ],
          [
            "JSON + DTO validation",
            "Humans inspect messages and multiple clients use the wire shape"
          ],
          [
            "Protobuf or Avro",
            "Typed contracts, efficient transfers and independently deployed readers/writers"
          ],
          [
            "Native Java object stream",
            "An existing trusted Java-only storage format needs compatibility during migration"
          ]
        ]
      },
      {
        "title": "Changed requirement: disallow unknown fields",
        "text": "A public API may need to reject misspellings, while an event consumer might tolerate additive changes. Apply the policy at the contract boundary. Test both directions before rolling out a producer change.",
        "points": [
          "Remove @JsonIgnoreProperties from the lab DTO and rerun. The unknown note now raises an error under the default mapper policy.",
          "Add one fixture where price is valid but currency is unknown. Check that it fails validation before storing data.",
          "The old reader’s behavior depends on its own configuration. This lab proves that the new reader accepts representative old and new inputs."
        ]
      }
    ],
    "widget": {
      "heading": "Interactive: compare versions at the decoder",
      "caption": "Step through the worked fixture and compare the state after each operation.",
      "render": H.widgets.stepper({
    "steps": [
      {
        "label": "Read v1",
        "text": "Currency is absent. Apply the documented legacy INR default.",
        "state": {
          "Order": "A1, 1500, INR"
        }
      },
      {
        "label": "Read v2",
        "text": "Currency is present. Ignore the note according to this DTO’s policy.",
        "state": {
          "Order": "A1, 1500, INR"
        },
        "log": [
          "equivalent: true"
        ]
      },
      {
        "label": "Round trip",
        "text": "Encode the current order, then decode and compare.",
        "state": {
          "DTO": "equal after write and read"
        },
        "log": [
          "round trip: true"
        ]
      },
      {
        "label": "Reject invalid",
        "text": "Required total is absent, so constructor validation fails.",
        "state": {
          "Order": "unavailable"
        },
        "log": [
          "missing total: rejected"
        ]
      }
    ]
  })
    },
    "examples": [
      [
        "Order events",
        "Validate amount units and explicit defaults in a DTO consumed by several services."
      ],
      [
        "Cache schema migration",
        "Keep old and new decode fixtures while rolling out a new representation."
      ],
      [
        "Internal RPC",
        "Use schema evolution rules when independently deployed clients share a binary contract."
      ]
    ],
    "pitfalls": [
      "Assuming parsed JSON is valid domain data.",
      "Changing a numeric field’s unit in place.",
      "Using native deserialization for untrusted bytes.",
      "Representing polymorphic types with arbitrary class names."
    ],
    "quiz": [
      [
        "An old message has no currency. When is an INR default safe?",
        [
          "When the contract already guaranteed all old amounts were INR",
          "When the compiler requires a default",
          "When the consumer ignores all failures"
        ],
        0,
        "A fallback must preserve the meaning of existing records."
      ],
      [
        "Which addition can break an old reader even if it looks harmless?",
        [
          "A comment in the source DTO",
          "An extra JSON field when the old reader rejects unknown properties",
          "An extra regression test"
        ],
        1,
        "Forward compatibility depends on the old reader’s unknown-field policy."
      ],
      [
        "What does serialVersionUID enforce?",
        [
          "Authorization to deserialize",
          "The entire semantic compatibility of an object graph",
          "A native stream version check for ordinary Serializable classes"
        ],
        2,
        "It helps detect version differences, but cannot prove safety or semantic compatibility."
      ],
      [
        "A Protobuf field is removed. What should happen to its field number?",
        [
          "Reuse it for a different feature immediately",
          "Reserve it",
          "Change the field to another wire type without a migration"
        ],
        1,
        "Old bytes carry the original field number, so reusing it can misinterpret data."
      ]
    ],
    "cheatsheet": {
      "table": [
        [
          "Need",
          "Decision"
        ],
        [
          "Validate compatibility",
          "Read versioned fixtures with old and new readers"
        ],
        [
          "Tolerate a field addition",
          "Set an explicit unknown-field policy"
        ],
        [
          "Serialize untrusted input formats",
          "Use defined DTOs, validation and input limits"
        ],
        [
          "Binary schema evolution",
          "Preserve field identity and test reader/writer compatibility"
        ]
      ]
    },
    "practice": [
      {
        "level": "Easy",
        "q": "Why use a boxed totalCents in the JSON DTO?",
        "a": [
          "A missing value can remain null until validation. This makes an absent total distinct from a legitimate value or a primitive default."
        ]
      },
      {
        "level": "Medium",
        "q": "Try the v1, v2, missing-total and unknown-currency fixtures. Which are accepted?",
        "a": [
          "V1 and V2 read as equivalent DTOs when the currency remains INR. Missing total and unsupported currency fail at construction.",
          "Run an independently deployed consumer against both versions to establish rollout compatibility."
        ]
      },
      {
        "level": "Hard",
        "q": "An existing service accepts Java native object streams from other services. How would you migrate it?",
        "a": [
          "Define an explicit JSON or binary contract. Add versioned fixtures, measure producer/consumer coverage and transition producers before disabling the old reader.",
          "Treat legacy native data as a trust-boundary and resource-control problem throughout the transition."
        ]
      }
    ],
    "recap": [
      "Choose the wire contract before the DTO.",
      "Define behavior for missing, unknown and changed fields.",
      "Run serialization and deserialization tests with fixtures.",
      "Separate native object serialization from a public wire format."
    ]
  });
})();
