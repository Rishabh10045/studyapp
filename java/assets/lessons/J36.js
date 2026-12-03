/* J36 · Checkout saves only after stock reservation */
(function () {
  "use strict";
  var H = window.JAVA;
  H.registerLesson({
    "code": "J36",
    "summary": "Write checkout tests with JUnit 5, Mockito, AssertJ and a fixed clock. Decide which guarantees need integration or contract tests.",
    "slides": [
      {
        "title": "Checkout saves only after stock reservation",
        "text": "A user requests two items. If stock refuses the reservation, the order store must receive no write. A unit test can check both the returned value and the attempted side effect.",
        "m": "flowchart TD\n  R[\"Checkout: SHOE-8 × 2\"] --> S{\"Stock mock reserves?\"}:::s0\n  S -->|yes| O[\"Clock supplies fixed time\"]:::s2\n  O --> P[\"Store mock captures one Order\"]:::s2\n  S -->|no| E[\"Out-of-stock exception; no store call\"]:::bad"
      },
      {
        "title": "Create the test project",
        "text": "Use Java 17+ and Maven. Put this pom.xml in an empty directory and the test file on the next slide at src/test/java/OrderServiceTest.java. This teaching fixture keeps the small service next to its tests.",
        "lang": "xml",
        "code": "<project xmlns=\"http://maven.apache.org/POM/4.0.0\">\n  <modelVersion>4.0.0</modelVersion>\n  <groupId>study</groupId>\n  <artifactId>checkout-lab</artifactId>\n  <version>1.0-SNAPSHOT</version>\n  <properties>\n    <maven.compiler.release>17</maven.compiler.release>\n    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>\n  </properties>\n  <dependencies>\n    <dependency>\n      <groupId>org.junit.jupiter</groupId>\n      <artifactId>junit-jupiter</artifactId>\n      <version>5.13.4</version>\n      <scope>test</scope>\n    </dependency>\n    <dependency>\n      <groupId>org.mockito</groupId>\n      <artifactId>mockito-core</artifactId>\n      <version>5.20.0</version>\n      <scope>test</scope>\n    </dependency>\n    <dependency>\n      <groupId>org.assertj</groupId>\n      <artifactId>assertj-core</artifactId>\n      <version>3.27.6</version>\n      <scope>test</scope>\n    </dependency>\n  </dependencies>\n  <build>\n    <plugins>\n      <plugin>\n        <groupId>org.apache.maven.plugins</groupId>\n        <artifactId>maven-compiler-plugin</artifactId>\n        <version>3.13.0</version>\n      </plugin>\n      <plugin>\n        <groupId>org.apache.maven.plugins</groupId>\n        <artifactId>maven-surefire-plugin</artifactId>\n        <version>3.5.4</version>\n      </plugin>\n    </plugins>\n  </build>\n</project>",
        "points": [
          "Run mvn test from the project directory. The success fixture, stock rejection and two invalid quantities produce four passing test cases."
        ]
      },
      {
        "title": "Runnable lab: arrange, act and assert",
        "text": "Arrange the stock decision and inject a fixed clock. Invoke checkout. Assert what the caller receives, and verify the store interaction that protects the behavior you care about.",
        "lang": "java",
        "code": "import java.time.Clock;\nimport java.time.Instant;\nimport java.time.ZoneOffset;\nimport org.junit.jupiter.api.BeforeEach;\nimport org.junit.jupiter.api.Nested;\nimport org.junit.jupiter.api.Test;\nimport org.junit.jupiter.params.ParameterizedTest;\nimport org.junit.jupiter.params.provider.ValueSource;\nimport org.mockito.ArgumentCaptor;\nimport static org.assertj.core.api.Assertions.assertThat;\nimport static org.junit.jupiter.api.Assertions.assertThrows;\nimport static org.mockito.Mockito.*;\n\nclass OrderServiceTest {\n    interface Stock { boolean reserve(String item, int quantity); }\n    interface OrderStore { void save(Order order); }\n    record Order(String item, int quantity, Instant createdAt) {}\n\n    record OrderService(Stock stock, OrderStore orders, Clock clock) {\n        Order checkout(String item, int quantity) {\n            if (quantity <= 0) throw new IllegalArgumentException(\"quantity must be positive\");\n            if (!stock.reserve(item, quantity)) throw new IllegalStateException(\"out of stock\");\n            Order order = new Order(item, quantity, clock.instant());\n            orders.save(order);\n            return order;\n        }\n    }\n\n    private final Instant time = Instant.parse(\"2026-12-02T06:00:00Z\");\n    private Stock stock;\n    private OrderStore orders;\n    private OrderService service;\n\n    @BeforeEach\n    void setUp() {\n        stock = mock(Stock.class);\n        orders = mock(OrderStore.class);\n        service = new OrderService(stock, orders, Clock.fixed(time, ZoneOffset.UTC));\n    }\n\n    @Nested\n    class Checkout {\n        @Test\n        void savesOneOrderAfterReservation() {\n            when(stock.reserve(\"SHOE-8\", 2)).thenReturn(true);\n\n            Order order = service.checkout(\"SHOE-8\", 2);\n\n            assertThat(order).isEqualTo(new Order(\"SHOE-8\", 2, time));\n            var saved = ArgumentCaptor.forClass(Order.class);\n            verify(orders).save(saved.capture()); // default verification count is one\n            assertThat(saved.getValue()).isEqualTo(order);\n        }\n\n        @Test\n        void doesNotSaveWhenStockCannotBeReserved() {\n            when(stock.reserve(\"SHOE-8\", 2)).thenReturn(false);\n\n            assertThrows(IllegalStateException.class, () -> service.checkout(\"SHOE-8\", 2));\n            verifyNoInteractions(orders);\n        }\n\n        @ParameterizedTest\n        @ValueSource(ints = {0, -1})\n        void rejectsInvalidQuantityBeforeCallingCollaborators(int quantity) {\n            assertThrows(IllegalArgumentException.class, () -> service.checkout(\"SHOE-8\", quantity));\n            verifyNoInteractions(stock, orders);\n        }\n    }\n}",
        "points": [
          "@BeforeEach prepares fresh collaborators. @Nested names the behavior group. @ParameterizedTest reuses one assertion for zero and negative inputs.",
          "when(...).thenReturn(...) stubs collaborators. verify asserts an interaction. ArgumentCaptor inspects the order sent to the store.",
          "The mock can record a call. This test does not demonstrate a database commit or atomic stock update."
        ]
      },
      {
        "title": "Choose a test double by what you want to observe",
        "text": "Inject dependencies so the behavior can be exercised with deterministic inputs. Fake time or randomness when the result depends on it.",
        "table": [
          [
            "Choice",
            "Example"
          ],
          [
            "Stub",
            "An implementation or mocked method returns a controlled response"
          ],
          [
            "Mock",
            "Verify save was called once for a successful checkout"
          ],
          [
            "Fake",
            "Use an in-memory store when its behavior matters to the test"
          ],
          [
            "Spy",
            "Calls real methods by default; use carefully around side effects"
          ],
          [
            "Deterministic inputs",
            "Clock.fixed or a test-controlled random source"
          ]
        ]
      },
      {
        "title": "Add the smallest test that proves each guarantee",
        "text": "Unit tests cover decision paths. Integration tests exercise real adapters and transaction behavior. Contract tests check producer/consumer expectations at a boundary. End-to-end tests verify a small set of user flows.",
        "m": "flowchart TD\n  A[\"Checkout behavior\"] --> U[\"Unit · reject invalid quantity\"]:::s0\n  A --> I[\"Integration · atomically reserve the last item\"]:::s1\n  A --> C[\"Contract · order response schema\"]:::s2\n  A --> E[\"End-to-end · buy through the public API\"]",
        "points": [
          "For concurrency, synchronize competitors with a barrier or latch and put a deadline on the test. Avoid hoping a sleep orders execution.",
          "If a retry must not duplicate a committed order, verify the actual persistence constraints in an integration test."
        ]
      },
      {
        "title": "Changed requirement: the write fails after reservation",
        "text": "The fixture has separate in-memory collaborators. Its test can report ordering and failure propagation, but it cannot establish rollback. Decide how this state should recover before claiming that checkout is atomic.",
        "points": [
          "Unit exercise: make the store throw and assert the service reports failure. Verify the stored order arguments before the throw if needed.",
          "Integration exercise: if both writes share one database transaction, inject a failure after the stock update. Verify stock is unchanged after rollback.",
          "If inventory is remote, define reservation release or reconciliation and test that workflow separately."
        ]
      }
    ],
    "widget": {
      "heading": "Interactive: walk through a checkout unit test",
      "caption": "Step through the worked fixture and compare the state after each operation.",
      "render": H.widgets.stepper({
    "steps": [
      {
        "label": "Arrange",
        "text": "Set stock to approve and fix the clock.",
        "state": {
          "Stock rule": "reserve SHOE-8 × 2 returns true",
          "Store writes": "0"
        }
      },
      {
        "label": "Act",
        "text": "Invoke checkout with quantity 2.",
        "state": {
          "Returned result": "Order(SHOE-8, 2, fixed time)",
          "Store writes": "1"
        }
      },
      {
        "label": "Assert",
        "text": "Compare the value, then verify and capture the write.",
        "state": {
          "Value assertion": "passes",
          "Store verification": "one matching save"
        }
      },
      {
        "label": "Reject",
        "text": "Run the alternate fixture with stock denial.",
        "state": {
          "Result": "out-of-stock exception",
          "Store writes": "0"
        }
      }
    ]
  })
    },
    "examples": [
      [
        "Checkout rejection",
        "A controlled inventory response tests the failure path without a remote environment."
      ],
      [
        "Reservation concurrency",
        "Use a real data store and coordinated threads to test the last-item invariant."
      ],
      [
        "Order contract",
        "Verify required fields and error semantics against consumers’ expectations."
      ]
    ],
    "pitfalls": [
      "Mocking the unit under test.",
      "Using a mutable clock or random fixture that makes expected output change.",
      "Verifying every call instead of the relevant behavior.",
      "Assuming mocked calls prove external state changes."
    ],
    "quiz": [
      [
        "What proves that checkout really changed stock and order in one database transaction?",
        [
          "verify(orders).save(...) on a mock",
          "One green web-controller unit test",
          "An integration test with the real persistence boundary and a forced rollback"
        ],
        2,
        "Mocks verify attempted interactions, while the integration test observes committed state."
      ],
      [
        "How do you make createdAt deterministic?",
        [
          "Inject a fixed Clock",
          "Compare with the current machine time to the millisecond",
          "Sleep the same duration before each test"
        ],
        0,
        "A fixed clock provides repeatable input without waiting."
      ],
      [
        "When does verify(orders).save(order) fail?",
        [
          "Whenever the method returns void",
          "When matching save calls are zero or more than one by default",
          "Only when the store throws"
        ],
        1,
        "Mockito’s default verify count is one."
      ],
      [
        "Which test belongs in the fixture before any remote call?",
        [
          "A timeout smoke test",
          "A database migration test",
          "Quantity validation with verifyNoInteractions"
        ],
        2,
        "Validation can fail before calling either dependency."
      ]
    ],
    "cheatsheet": {
      "table": [
        [
          "Need",
          "Start with"
        ],
        [
          "Decision paths",
          "Unit test and controlled inputs"
        ],
        [
          "Database constraint/rollback",
          "Integration test against real storage"
        ],
        [
          "Consumer expectations",
          "Contract test"
        ],
        [
          "Whole user operation",
          "A small end-to-end suite"
        ]
      ]
    },
    "practice": [
      {
        "level": "Easy",
        "q": "What are arrange, act and assert in the successful test?",
        "a": [
          "Arrange a stock approval and fixed clock. Act with a two-item checkout. Assert the returned Order and capture and verify the store write."
        ]
      },
      {
        "level": "Medium",
        "q": "Change the service to save the same order twice. What fails?",
        "a": [
          "The returned value assertion still passes. verify(orders).save(...) fails because two calls match, illustrating why the test verifies the boundary interaction."
        ]
      },
      {
        "level": "Hard",
        "q": "Two customers compete for one item. Which tests establish one winner?",
        "a": [
          "Use controlled timing and a real database for the inventory invariant. Start both requests with a coordination primitive, bound their completion, and assert exactly one successful order and nonnegative stock.",
          "A unit test can still cover decision paths with programmed responses."
        ]
      }
    ],
    "recap": [
      "Arrange clear input, invoke behavior and assert the outcome.",
      "Inject time and dependencies for deterministic tests.",
      "Verify important side effects without assuming a mock proves persistence.",
      "Use the smallest test level that can observe the guarantee."
    ]
  });
})();
