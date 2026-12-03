(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P14",
  "summary": "Implement ordinary move validation for kings, rooks, queens and pawns, including queen promotion.",
  "slides": [
    {
      "title": "Chess Move Validation",
      "text": "Implement ordinary move validation for kings, rooks, queens and pawns, including queen promotion.",
      "points": [
        "The exercise starts from small explicit positions. It omits castling, en passant, pawn double-steps, checkmate and draw rules.",
        "Validate movement geometry, blockers, friendly occupancy and turn.",
        "Reject any tentative move that leaves the moving side’s king attacked. Promote a pawn reaching its final rank to a queen."
      ],
      "m": "flowchart TD\n    R[\"Receive from-square and to-square\"] --> M[\"Validate turn and movement geometry\"]\n    M --> C[\"Apply on a copied position\"]\n    C --> K{\"Own king attacked?\"}\n    K -->|Yes| X[\"Reject and retain prior board\"]\n    K -->|No| A[\"Commit copied position and change turn\"]"
    },
    {
      "title": "Model and invariants",
      "text": "Position owns pieces and the side to move. Movement geometry alone cannot establish legality, because moving a pinned piece may expose its king. Evaluate opponent attack patterns on the tentative board before committing."
    },
    {
      "title": "Executable Java example",
      "text": "Save this as `Case14.java` and run `java Case14.java` on Java 17 or later. The checks run without enabling Java assertions.",
      "code": "import java.util.*;\n\npublic class Case14 {\n    enum Kind { KING, ROOK, PAWN, QUEEN }\n    record Piece(Kind kind, boolean white) {}\n\n    static final class Position {\n        private Map<Integer, Piece> pieces;\n        private boolean white = true;\n\n        Position(Map<Integer, Piece> initial) {\n            pieces = new HashMap<>(initial);\n        }\n\n        boolean move(int from, int to) {\n            if (from < 0 || from >= 64 || to < 0 || to >= 64 || from == to) return false;\n            Piece piece = pieces.get(from), captured = pieces.get(to);\n            if (piece == null || piece.white() != white) return false;\n            if (captured != null && (captured.white() == white || captured.kind() == Kind.KING)) return false;\n            if (!attacksOrMoves(pieces, piece, from, to, captured != null)) return false;\n\n            var next = new HashMap<>(pieces);\n            next.remove(from);\n            boolean promotion = piece.kind() == Kind.PAWN && to / 8 == (white ? 7 : 0);\n            next.put(to, promotion ? new Piece(Kind.QUEEN, white) : piece);\n            int king = next.entrySet().stream()\n                    .filter(e -> e.getValue().equals(new Piece(Kind.KING, white)))\n                    .mapToInt(Map.Entry::getKey).findFirst().orElseThrow();\n            for (var other : next.entrySet()) {\n                if (other.getValue().white() != white\n                        && attacksOrMoves(next, other.getValue(), other.getKey(), king, true)) return false;\n            }\n            pieces = next;\n            white = !white;\n            return true;\n        }\n\n        private boolean attacksOrMoves(Map<Integer, Piece> board, Piece piece, int from, int to, boolean targetOccupied) {\n            int dr = to / 8 - from / 8, dc = to % 8 - from % 8;\n            return switch (piece.kind()) {\n                case KING -> Math.max(Math.abs(dr), Math.abs(dc)) == 1;\n                case PAWN -> dr == (piece.white() ? 1 : -1)\n                        && (targetOccupied ? Math.abs(dc) == 1 : dc == 0);\n                case ROOK -> (dr == 0 || dc == 0) && clear(board, from, to, dr, dc);\n                case QUEEN -> (dr == 0 || dc == 0 || Math.abs(dr) == Math.abs(dc))\n                        && clear(board, from, to, dr, dc);\n            };\n        }\n\n        private boolean clear(Map<Integer, Piece> board, int from, int to, int dr, int dc) {\n            int step = Integer.signum(dr) * 8 + Integer.signum(dc);\n            for (int square = from + step; square != to; square += step) {\n                if (board.containsKey(square)) return false;\n            }\n            return true;\n        }\n    }\n\n    static int square(char file, int rank) { return (rank - 1) * 8 + file - 'a'; }\n\n    public static void main(String[] args) {\n        Piece whiteKing = new Piece(Kind.KING, true), blackKing = new Piece(Kind.KING, false);\n        var pinned = new Position(Map.of(\n                square('e',1), whiteKing, square('e',2), new Piece(Kind.ROOK,true),\n                square('e',8), new Piece(Kind.ROOK,false), square('h',8), blackKing));\n        if (pinned.move(square('e',2), square('d',2))) throw new AssertionError(\"exposed king\");\n        if (!pinned.move(square('e',2), square('e',3))) throw new AssertionError(\"still shields king\");\n\n        var promotion = new Position(Map.of(square('e',1), whiteKing, square('h',8), blackKing,\n                square('a',7), new Piece(Kind.PAWN,true)));\n        if (!promotion.move(square('a',7), square('a',8))) throw new AssertionError(\"expected promotion\");\n        if (!promotion.pieces.get(square('a',8)).equals(new Piece(Kind.QUEEN,true))) throw new AssertionError(\"queen\");\n        System.out.println(\"Pinned rook and queen promotion verified\");\n    }\n}"
    },
    {
      "title": "Trace the result",
      "table": [
        [
          "Move",
          "Decision"
        ],
        [
          "White K e1, white R e2, black R e8. White moves R e2→d2.",
          "Rook geometry is valid. White king becomes attacked on file e, so reject."
        ],
        [
          "White moves R e2→e3 instead",
          "The rook still blocks the attack. Commit."
        ],
        [
          "White pawn a7→a8 on an empty file",
          "Promote to queen if the tentative move leaves its king safe."
        ]
      ]
    },
    {
      "title": "Practice and review",
      "text": "Add a test for a rook trying to jump a friendly pawn.",
      "points": [
        "Place a white rook on a1 and a white pawn on a2 with both kings in safe squares.",
        "Rook a1→a3 must return false, keeping the original board."
      ]
    }
  ],
  "examples": [
    [
      "White K e1, white R e2, black R e8. White moves R e2→d2.",
      "Rook geometry is valid. White king becomes attacked on file e, so reject."
    ],
    [
      "White moves R e2→e3 instead",
      "The rook still blocks the attack. Commit."
    ],
    [
      "White pawn a7→a8 on an empty file",
      "Promote to queen if the tentative move leaves its king safe."
    ]
  ],
  "pitfalls": [
    "Accepting geometric moves alone permits a player to expose their king.",
    "A pawn advances forward but attacks diagonally. Attack detection must use the correct target semantics.",
    "The sample omits special rules. Castling needs path-through-check validation in addition to checking the final position."
  ],
  "quiz": [
    [
      "Why reject e2→d2 in the first example?",
      [
        "Rooks cannot move left",
        "It exposes the moving side’s king",
        "The square d2 is outside the board"
      ],
      1,
      "The rook's individual move is valid, but the resulting position is illegal."
    ],
    [
      "When do we switch the side to move?",
      [
        "After a tentative board passes king-safety checks",
        "Before checking the source square",
        "When a pawn attempts any diagonal move"
      ],
      0,
      "A rejected move preserves board and turn."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Add a test for a rook trying to jump a friendly pawn.",
      "a": [
        "Place a white rook on a1 and a white pawn on a2 with both kings in safe squares.",
        "Rook a1→a3 must return false, keeping the original board."
      ]
    },
    {
      "level": "Medium",
      "q": "How would you extend the design to checkmate?",
      "a": [
        "Generate candidate moves for the side to play and run them through the same king-safety check.",
        "Checkmate means that side is in check and has no legal move. No legal move without check is stalemate."
      ]
    }
  ],
  "recap": [
    "Position owns pieces and the side to move. Movement geometry alone cannot establish legality, because moving a pinned piece may expose its king. Evaluate opponent attack patterns on the tentative board before committing.",
    "Rook geometry is valid. White king becomes attacked on file e, so reject.",
    "The rook still blocks the attack. Commit."
  ]
});
})();
