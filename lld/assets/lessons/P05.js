(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P05",
  "summary": "Lend the last physical copy of a book to at most one eligible borrower and return it idempotently.",
  "slides": [
    {
      "title": "Library Management",
      "text": "Lend the last physical copy of a book to at most one eligible borrower and return it idempotently.",
      "points": [
        "Catalog title and physical copy are distinct records.",
        "An eligible member borrows one free copy. Due date is 14 calendar days after checkout.",
        "The sample charges 50 cents per overdue day, once per loan."
      ],
      "m": "classDiagram\n    Title \"1\" --> \"*\" Copy : printed as\n    Copy \"1\" --> \"*\" Loan : history\n    Member \"1\" --> \"*\" Loan : borrows\n    Library --> Loan : opens and closes"
    },
    {
      "title": "Model and invariants",
      "text": "Keep active loan per copy separate from loan history. Choose a free copy and register its loan under the same lock. Return by loan ID so later retries cannot close a different borrower’s active loan."
    },
    {
      "title": "Executable Java example",
      "text": "Save this as `Case05.java` and run `java Case05.java` on Java 17 or later. The checks run without enabling Java assertions.",
      "code": "import java.time.LocalDate;\nimport java.time.temporal.ChronoUnit;\nimport java.util.*;\n\npublic class Case05 {\n    record Copy(String id, String title) {}\n    record Loan(long id, String copy, String member, LocalDate due) {}\n\n    static final class Library {\n        private final List<Copy> copies;\n        private final Set<String> members;\n        private final Map<String, Long> activeByCopy = new HashMap<>();\n        private final Map<Long, Loan> loans = new HashMap<>();\n        private final Map<Long, Long> returnedFees = new HashMap<>();\n        private long nextLoan;\n\n        Library(List<Copy> copies, Set<String> eligibleMembers) {\n            this.copies = List.copyOf(copies);\n            this.members = Set.copyOf(eligibleMembers);\n            if (this.copies.stream().map(Copy::id).distinct().count() != this.copies.size()) {\n                throw new IllegalArgumentException(\"duplicate copy id\");\n            }\n        }\n\n        synchronized Optional<Loan> borrow(String member, String title, LocalDate date) {\n            if (!members.contains(member)) throw new IllegalArgumentException(\"ineligible member\");\n            for (Copy copy : copies) {\n                if (copy.title().equals(title) && !activeByCopy.containsKey(copy.id())) {\n                    var loan = new Loan(++nextLoan, copy.id(), member, date.plusDays(14));\n                    loans.put(loan.id(), loan);\n                    activeByCopy.put(copy.id(), loan.id());\n                    return Optional.of(loan);\n                }\n            }\n            return Optional.empty();\n        }\n\n        synchronized long returnBook(long id, LocalDate date) {\n            Loan loan = Objects.requireNonNull(loans.get(id), \"unknown loan\");\n            Long previousFee = returnedFees.get(id);\n            if (previousFee != null) return previousFee;\n            long daysLate = Math.max(0, ChronoUnit.DAYS.between(loan.due(), date));\n            long fee = daysLate * 50;\n            returnedFees.put(id, fee);\n            activeByCopy.remove(loan.copy());\n            return fee;\n        }\n    }\n\n    public static void main(String[] args) {\n        var library = new Library(List.of(new Copy(\"C1\", \"Clean Code\")), Set.of(\"A\", \"B\"));\n        var day = LocalDate.of(2026, 1, 1);\n        Loan first = library.borrow(\"A\", \"Clean Code\", day).orElseThrow();\n        if (library.borrow(\"B\", \"Clean Code\", day).isPresent()) throw new AssertionError(\"double loan\");\n        if (library.returnBook(first.id(), day.plusDays(16)) != 100) throw new AssertionError(\"late fee\");\n        Loan second = library.borrow(\"B\", \"Clean Code\", day.plusDays(16)).orElseThrow();\n        if (library.returnBook(first.id(), day.plusDays(17)) != 100) throw new AssertionError(\"retry\");\n        if (library.borrow(\"A\", \"Clean Code\", day.plusDays(17)).isPresent()) throw new AssertionError(\"retry freed later loan\");\n        if (library.returnBook(second.id(), day.plusDays(18)) != 0) throw new AssertionError(\"on time\");\n        System.out.println(\"Last copy, overdue fees and duplicate return verified\");\n    }\n}"
    },
    {
      "title": "Trace the result",
      "table": [
        [
          "Event",
          "State"
        ],
        [
          "A borrows the only copy on 1 Jan",
          "C1 is linked to A’s active loan, due 15 Jan."
        ],
        [
          "B requests the same title",
          "No copy is free. B receives no loan."
        ],
        [
          "A returns on 17 Jan",
          "Two days overdue costs 100 cents. The copy is released."
        ],
        [
          "B borrows, then A’s return is retried",
          "The retry returns the previous fee. B’s active loan stays open."
        ]
      ]
    },
    {
      "title": "Practice and review",
      "text": "Add a two-thread acceptance test for the last copy.",
      "points": [
        "Start each borrow call on a separate thread and release them via a latch.",
        "Exactly one call returns a Loan. The other returns empty."
      ]
    }
  ],
  "examples": [
    [
      "A borrows the only copy on 1 Jan",
      "C1 is linked to A’s active loan, due 15 Jan."
    ],
    [
      "B requests the same title",
      "No copy is free. B receives no loan."
    ],
    [
      "A returns on 17 Jan",
      "Two days overdue costs 100 cents. The copy is released."
    ],
    [
      "B borrows, then A’s return is retried",
      "The retry returns the previous fee. B’s active loan stays open."
    ]
  ],
  "pitfalls": [
    "A title with three physical copies can have three different simultaneous loans.",
    "Update the copy claim and loan together. Multiple JVMs need a shared transactional constraint or equivalent atomic operation.",
    "Returning by copy ID would allow an old retry to interfere with a newer loan."
  ],
  "quiz": [
    [
      "What key should a retried return include?",
      [
        "Title",
        "Loan ID",
        "Copy ID alone"
      ],
      1,
      "The loan distinguishes two successive borrowers of the same copy."
    ],
    [
      "Where is last-copy contention decided?",
      [
        "Inside the membership check",
        "In the UI",
        "In the atomic loan-opening step"
      ],
      2,
      "Membership can be checked independently. Availability and claim cannot."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Add a two-thread acceptance test for the last copy.",
      "a": [
        "Start each borrow call on a separate thread and release them via a latch.",
        "Exactly one call returns a Loan. The other returns empty."
      ]
    },
    {
      "level": "Medium",
      "q": "What changes for a real database?",
      "a": [
        "Store an active-loan marker with a unique constraint on copy ID or use a conditional copy update.",
        "Commit the loan and claim together. Preserve return results under a stable loan ID."
      ]
    }
  ],
  "recap": [
    "Keep active loan per copy separate from loan history. Choose a free copy and register its loan under the same lock. Return by loan ID so later retries cannot close a different borrower’s active loan.",
    "C1 is linked to A’s active loan, due 15 Jan.",
    "No copy is free. B receives no loan."
  ]
});
})();
