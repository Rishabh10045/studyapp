(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P02",
  "summary": "Advance a player using an injected die and resolve jumps on a small board. Each roll consumes exactly one turn.",
  "slides": [
    {
      "title": "Snake & Ladder",
      "text": "Advance a player using an injected die and resolve jumps on a small board. Each roll consumes exactly one turn.",
      "points": [
        "Players start at 0 on a board ending at 30.",
        "The player must reach exactly 30. An overshoot uses the turn and leaves their position unchanged.",
        "Snakes and ladders can chain. Reject a board with jump cycles."
      ],
      "m": "flowchart LR\n    A[\"Roll 1–6\"] --> B{\"Position plus roll exceeds 30?\"}\n    B -->|Yes| C[\"Stay and pass turn\"]\n    B -->|No| D[\"Land on target square\"]\n    D --> E{\"Snake or ladder?\"}\n    E -->|Yes| F[\"Jump to destination\"]\n    F --> E\n    E -->|No| G{\"Final square?\"}\n    G -->|Yes| W[\"Winner\"]\n    G -->|No| T[\"Next player\"]"
    },
    {
      "title": "Model and invariants",
      "text": "Board owns immutable jump rules. Game owns positions, turn and outcome. Inject dice to replay a sequence in tests. Validate the entire jump map before a player takes their first turn."
    },
    {
      "title": "Executable Java example",
      "text": "Save this as `Case02.java` and run `java Case02.java` on Java 17 or later. The checks run without enabling Java assertions.",
      "code": "import java.util.*;\nimport java.util.function.IntSupplier;\n\npublic class Case02 {\n    static final class Board {\n        final int end;\n        private final Map<Integer, Integer> jumps;\n\n        Board(int end, Map<Integer, Integer> jumps) {\n            if (end < 2) throw new IllegalArgumentException(\"board size\");\n            this.end = end;\n            this.jumps = Map.copyOf(jumps);\n            for (var jump : this.jumps.entrySet()) {\n                if (jump.getKey() <= 0 || jump.getKey() >= end\n                        || jump.getValue() <= 0 || jump.getValue() > end) {\n                    throw new IllegalArgumentException(\"jump outside board\");\n                }\n                land(jump.getKey());\n            }\n        }\n\n        int land(int square) {\n            Set<Integer> visited = new HashSet<>();\n            while (jumps.containsKey(square)) {\n                if (!visited.add(square)) throw new IllegalArgumentException(\"jump cycle\");\n                square = jumps.get(square);\n            }\n            return square;\n        }\n    }\n\n    static final class Game {\n        private final Board board;\n        private final IntSupplier die;\n        private final int[] positions = new int[2];\n        private int player;\n        private boolean finished;\n\n        Game(Board board, IntSupplier die) {\n            this.board = board;\n            this.die = die;\n        }\n\n        int turn() {\n            if (finished) throw new IllegalStateException(\"game over\");\n            int roll = die.getAsInt();\n            if (roll < 1 || roll > 6) throw new IllegalArgumentException(\"die roll\");\n            int current = positions[player];\n            int next = roll > board.end - current ? current : board.land(current + roll);\n            positions[player] = next;\n            finished = next == board.end;\n            if (!finished) player = 1 - player;\n            return next;\n        }\n    }\n\n    public static void main(String[] args) {\n        Board board = new Board(30, Map.of(4, 20, 20, 28, 7, 2));\n        var dice = List.of(4, 6, 5, 1, 2).iterator();\n        Game game = new Game(board, dice::next);\n        for (int expected : new int[]{28, 6, 28, 2, 30}) {\n            if (game.turn() != expected) throw new AssertionError(\"expected \" + expected);\n        }\n        try {\n            new Board(30, Map.of(4, 20, 20, 4));\n            throw new AssertionError(\"cycle accepted\");\n        } catch (IllegalArgumentException expected) { }\n        System.out.println(\"Chain, snake, overshoot, exact finish and cycle rejection verified\");\n    }\n}"
    },
    {
      "title": "Trace the result",
      "table": [
        [
          "Turn",
          "Updated position"
        ],
        [
          "A rolls 4",
          "A goes 0 → 4 → 20 → 28."
        ],
        [
          "B rolls 6",
          "B lands on 6."
        ],
        [
          "A rolls 5",
          "A stays at 28 after overshooting."
        ],
        [
          "B rolls 1, then A rolls 2",
          "B hits the snake 7 → 2. A finishes at 30."
        ]
      ]
    },
    {
      "title": "Practice and review",
      "text": "Add a ladder ending directly on square 30.",
      "points": [
        "Configure 4 → 30, inject a roll of 4 and expect turn() to return 30.",
        "A second turn throws game over."
      ]
    }
  ],
  "examples": [
    [
      "A rolls 4",
      "A goes 0 → 4 → 20 → 28."
    ],
    [
      "B rolls 6",
      "B lands on 6."
    ],
    [
      "A rolls 5",
      "A stays at 28 after overshooting."
    ],
    [
      "B rolls 1, then A rolls 2",
      "B hits the snake 7 → 2. A finishes at 30."
    ]
  ],
  "pitfalls": [
    "Checking for a winner before resolving jumps misses a ladder that ends exactly on the finish.",
    "A chained-jump loop needs cycle validation, even if each individual jump is inside the board."
  ],
  "quiz": [
    [
      "A is on 28 and rolls 5. What happens with this policy?",
      [
        "Bounce to 27",
        "Win at 30",
        "Stay at 28 and pass the turn"
      ],
      2,
      "The board requires an exact finish."
    ],
    [
      "Which component owns each player’s position?",
      [
        "Game",
        "Board",
        "Die"
      ],
      0,
      "The same Board can be reused by independent games."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Add a ladder ending directly on square 30.",
      "a": [
        "Configure 4 → 30, inject a roll of 4 and expect turn() to return 30.",
        "A second turn throws game over."
      ]
    },
    {
      "level": "Medium",
      "q": "How would a roll of six grant a bonus turn?",
      "a": [
        "Make that a rule at the end of a nonterminal turn.",
        "Write a test for rolling six while overshooting. Decide whether the bonus still applies."
      ]
    }
  ],
  "recap": [
    "Board owns immutable jump rules. Game owns positions, turn and outcome. Inject dice to replay a sequence in tests. Validate the entire jump map before a player takes their first turn.",
    "A goes 0 → 4 → 20 → 28.",
    "B lands on 6."
  ]
});
})();
