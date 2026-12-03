(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P01",
  "summary": "Model a two-player 3×3 game. Validate a move, place the mark, and check whether the game ends.",
  "slides": [
    {
      "title": "Tic-Tac-Toe",
      "text": "Model a two-player 3×3 game. Validate a move, place the mark, and check whether the game ends.",
      "points": [
        "X moves first. Players alternate after valid, nonterminal moves.",
        "An occupied square, invalid coordinate or completed game rejects the next move.",
        "Three matching squares form a win. A full board without a winner is a draw."
      ],
      "m": "flowchart TD\n    M[\"Player chooses row and column\"] --> G[\"Game checks turn and outcome\"]\n    G --> B[\"Board places the current mark\"]\n    B --> L{\"Completed row, column or diagonal?\"}\n    L -->|Yes| W[\"Record winner\"]\n    L -->|No| F{\"Board full?\"}\n    F -->|Yes| D[\"Record draw\"]\n    F -->|No| T[\"Switch player\"]"
    },
    {
      "title": "Model and invariants",
      "text": "Game owns the board, next mark and outcome. Validate everything before touching the board. Check only the lines through the latest move, since that move is the only square that changed."
    },
    {
      "title": "Executable Java example",
      "text": "Save this as `Case01.java` and run `java Case01.java` on Java 17 or later. The checks run without enabling Java assertions.",
      "code": "import java.util.Arrays;\n\npublic class Case01 {\n    static final class Game {\n        private final char[][] board = new char[3][3];\n        private char turn = 'X';\n        private String outcome = \"PLAYING\";\n        private int moves;\n\n        Game() {\n            for (char[] row : board) Arrays.fill(row, '.');\n        }\n\n        String play(int row, int col) {\n            if (!outcome.equals(\"PLAYING\")) throw new IllegalStateException(\"game over\");\n            if (row < 0 || row >= 3 || col < 0 || col >= 3 || board[row][col] != '.') {\n                throw new IllegalArgumentException(\"invalid square\");\n            }\n            board[row][col] = turn;\n            moves++;\n            if (Arrays.equals(board[row], new char[]{turn, turn, turn})\n                    || matches(board[0][col], board[1][col], board[2][col])\n                    || (row == col && matches(board[0][0], board[1][1], board[2][2]))\n                    || (row + col == 2 && matches(board[0][2], board[1][1], board[2][0]))) {\n                outcome = turn + \" WINS\";\n            } else if (moves == 9) {\n                outcome = \"DRAW\";\n            } else {\n                turn = turn == 'X' ? 'O' : 'X';\n            }\n            return outcome;\n        }\n\n        private boolean matches(char a, char b, char c) {\n            return a == turn && b == turn && c == turn;\n        }\n    }\n\n    public static void main(String[] args) {\n        Game game = new Game();\n        game.play(0, 0);\n        try {\n            game.play(0, 0);\n            throw new AssertionError(\"occupied square accepted\");\n        } catch (IllegalArgumentException expected) { }\n        game.play(1, 0);\n        game.play(1, 1);\n        game.play(2, 0);\n        if (!game.play(2, 2).equals(\"X WINS\")) throw new AssertionError(\"diagonal\");\n        try {\n            game.play(0, 1);\n            throw new AssertionError(\"move accepted after win\");\n        } catch (IllegalStateException expected) { }\n        Game drawn = new Game();\n        int[][] sequence = {{0,0},{0,1},{0,2},{1,1},{1,0},{1,2},{2,1},{2,0},{2,2}};\n        String outcome = \"\";\n        for (int[] move : sequence) outcome = drawn.play(move[0], move[1]);\n        if (!outcome.equals(\"DRAW\")) throw new AssertionError(\"draw\");\n        System.out.println(\"Diagonal, invalid move, terminal move and draw verified\");\n    }\n}"
    },
    {
      "title": "Trace the result",
      "table": [
        [
          "Move",
          "What changes"
        ],
        [
          "X at (0,0), O at (1,0)",
          "Neither completes a line. X moves next."
        ],
        [
          "X at (1,1), O at (2,0)",
          "The main diagonal contains two X marks."
        ],
        [
          "X at (2,2)",
          "X wins on the diagonal. Future moves fail."
        ]
      ]
    },
    {
      "title": "Practice and review",
      "text": "Add an anti-diagonal test where X wins at (2,0).",
      "points": [
        "Try X(0,2), O(0,0), X(1,1), O(1,0), X(2,0).",
        "The first four moves return PLAYING. The final move returns X WINS."
      ]
    }
  ],
  "examples": [
    [
      "X at (0,0), O at (1,0)",
      "Neither completes a line. X moves next."
    ],
    [
      "X at (1,1), O at (2,0)",
      "The main diagonal contains two X marks."
    ],
    [
      "X at (2,2)",
      "X wins on the diagonal. Future moves fail."
    ]
  ],
  "pitfalls": [
    "Switching the turn before validating a square lets an invalid attempt consume a turn.",
    "A ninth move can still be a win. Check winning lines before checking for a draw."
  ],
  "quiz": [
    [
      "Which rule is checked first after placing the ninth mark?",
      [
        "Whether the game tied",
        "Whether the latest move won",
        "Whether the opposing mark can move"
      ],
      1,
      "A full board can also contain a newly completed line."
    ],
    [
      "An occupied square is chosen during O’s turn. Who moves next?",
      [
        "O",
        "X",
        "It depends on the move count"
      ],
      0,
      "A rejected request leaves the game unchanged."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Add an anti-diagonal test where X wins at (2,0).",
      "a": [
        "Try X(0,2), O(0,0), X(1,1), O(1,0), X(2,0).",
        "The first four moves return PLAYING. The final move returns X WINS."
      ]
    },
    {
      "level": "Medium",
      "q": "What changes for a K-in-a-row variation?",
      "a": [
        "Make board size and required run length explicit.",
        "Count contiguous matching marks in both directions on each line through the move. Full-row equality would miss shorter runs."
      ]
    }
  ],
  "recap": [
    "Game owns the board, next mark and outcome. Validate everything before touching the board. Check only the lines through the latest move, since that move is the only square that changed.",
    "Neither completes a line. X moves next.",
    "The main diagonal contains two X marks."
  ]
});
})();
