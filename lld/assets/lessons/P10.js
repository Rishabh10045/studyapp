(function () {
  "use strict";
  window.LLD.registerLesson({
    code: "P10",
    summary: "Track equal splits in integer cents, settle a payment, and reverse an expense without deleting its history.",
    slides: [
      {
        title: "Split one dinner bill without losing a cent",
        text: "Alice pays 1001 cents. Alice, Bob and Chen share the cost. The base share is 333 cents each, leaving two extra cents. Assign extras in sorted participant-ID order to get 334, 334 and 333.",
        m: `flowchart TD
          E["Expense · Alice paid 1001"]:::s0 --> A["Alice · share 334"]
          E --> B["Bob · share 334"]
          E --> C["Chen · share 333"]
          A --> N["Alice net +667"]:::s2
          B --> M["Bob net -334"]:::s1
          C --> O["Chen net -333"]:::s1`,
        points: ["A positive balance means the member is owed money. A negative balance means they owe money.", "Every event sums to zero across the group."]
      },
      {
        title: "Store events so a balance has an explanation",
        table: [
          ["Event", "Alice", "Bob", "Chen"],
          ["Dinner expense", "+667", "-334", "-333"],
          ["Bob pays Alice 100", "-100", "+100", "0"],
          ["Running balances", "+567", "-234", "-333"],
          ["Reverse dinner", "-667", "+334", "+333"],
          ["After reversal", "-100", "+100", "0"]
        ],
        text: "The receipt was canceled after Bob paid 100. The reversal cancels the expense only. Alice now owes Bob 100 because their settlement still happened."
      },
      {
        title: "Runnable Java ledger",
        text: "Save as SplitDemo.java and run `java SplitDemo.java`. This is one group using one currency. The linked map preserves event order. Balance reads fold the events for clarity.",
        code: `import java.util.*;

class SplitDemo {
    enum Kind { EXPENSE, SETTLEMENT, REVERSAL }
    record Event(Kind kind, String reference, Map<String, Long> change) {}

    static final class Ledger {
        private final Map<String, Event> history = new LinkedHashMap<>();

        void addExpense(String id, String payer, long cents, List<String> participants) {
            var people = new TreeSet<>(participants);
            if (cents <= 0 || people.isEmpty() || people.size() != participants.size()) {
                throw new IllegalArgumentException("invalid participants or amount");
            }
            long base = cents / people.size();
            long extras = cents % people.size();
            Map<String, Long> change = new HashMap<>();
            int index = 0;
            for (String person : people) {
                change.put(person, -(base + (index++ < extras ? 1 : 0)));
            }
            change.merge(payer, cents, Math::addExact);
            append(id, new Event(Kind.EXPENSE, null, Map.copyOf(change)));
        }

        void settle(String id, String from, String to, long cents) {
            if (cents <= 0 || from.equals(to)) throw new IllegalArgumentException("invalid settlement");
            append(id, new Event(Kind.SETTLEMENT, null, Map.of(from, cents, to, -cents)));
        }

        void reverseExpense(String id, String originalId) {
            Event original = history.get(originalId);
            if (original == null || original.kind() != Kind.EXPENSE) {
                throw new IllegalArgumentException("unknown expense");
            }
            boolean reversed = history.values().stream().anyMatch(event ->
                    event.kind() == Kind.REVERSAL && originalId.equals(event.reference()));
            if (reversed) throw new IllegalArgumentException("already reversed");
            Map<String, Long> inverse = new HashMap<>();
            original.change().forEach((person, delta) -> inverse.put(person, -delta));
            append(id, new Event(Kind.REVERSAL, originalId, Map.copyOf(inverse)));
        }

        Map<String, Long> balances() {
            Map<String, Long> totals = new TreeMap<>();
            history.values().forEach(event -> event.change().forEach(
                    (person, delta) -> totals.merge(person, delta, Math::addExact)));
            return Map.copyOf(totals);
        }

        private void append(String id, Event event) {
            if (id == null || id.isBlank() || history.putIfAbsent(id, event) != null) {
                throw new IllegalArgumentException("invalid or duplicate event ID");
            }
        }
    }

    public static void main(String[] args) {
        Ledger ledger = new Ledger();
        ledger.addExpense("meal", "Alice", 1001, List.of("Chen", "Bob", "Alice"));
        assertBalance(ledger, Map.of("Alice", 667L, "Bob", -334L, "Chen", -333L));
        ledger.settle("payment", "Bob", "Alice", 100);
        assertBalance(ledger, Map.of("Alice", 567L, "Bob", -234L, "Chen", -333L));
        ledger.reverseExpense("canceled-meal", "meal");
        assertBalance(ledger, Map.of("Alice", -100L, "Bob", 100L, "Chen", 0L));
        System.out.println("Exact split, settlement and reversal checks passed");
    }

    static void assertBalance(Ledger ledger, Map<String, Long> expected) {
        if (!ledger.balances().equals(expected)) throw new AssertionError(ledger.balances());
    }
}`
      },
      {
        title: "Scale the ledger when reads become expensive",
        text: "The demo processes commands sequentially and reads balances by replaying the event log. A database deployment can keep a balance projection and update it in the same transaction as the event. Enforce unique event IDs and at most one reversal for each expense.",
        points: ["A payment plan may simplify balances into fewer transfers. Record actual transfers as new events so they can be audited."]
      }
    ],
    examples: [
      ["Equal shares with a remainder", "1001 cents among three becomes 334, 334 and 333. Exact cents preserve the original amount."],
      ["Expense reversed after settlement", "Bob's payment remains recorded. A compensating entry reverses only the dinner."]
    ],
    pitfalls: [
      "Fractional floating-point currency can lose or invent minor units.",
      "An unstable rounding order can assign the extra cent to a different person during replay.",
      "Deleting a settled expense erases the reason balances changed."
    ],
    quiz: [
      ["If Bob pays Alice 100 cents, what deltas should the ledger record?", ["Bob -100, Alice +100", "Bob +100, Alice -100", "Bob +100 and no change for Alice"], 1, "Bob owes less and Alice is owed less. The two deltas sum to zero."],
      ["Which event should reverse an expense?", ["One new event with the exact opposite stored deltas", "A silent deletion of the original and all subsequent events", "A new split computed from the current participant list"], 0, "Negate the recorded expense so changes to participants or rounding policy cannot alter the reversal."]
    ],
    practice: [
      { level: "Medium", q: "Add tests for a duplicate reversal and an uneven 100-cent split among three members.",
        a: ["The second reversal throws and leaves balances unchanged.", "Shares are 34, 33 and 33. Permuting input order yields the same balances because remainders follow sorted IDs."] },
      { level: "Hard", q: "A reader asks why they owe 234 cents. Which data do you show?",
        a: ["Read the member's ordered ledger deltas, including expense ID, original share and each settlement.", "Keep original events and add a linked reversal on cancellation. Never replace a source event with the latest aggregate balance."] }
    ],
    recap: ["Store money in minor units.", "Allocate remainder cents in stable order.", "A reversal is an auditable event with opposite deltas."]
  });
})();
