(function () {
  "use strict";
  window.LLD.registerLesson({
    code: "P08",
    summary: "Reserve funds and notes, then settle a withdrawal exactly once after reconciling the cash dispenser.",
    slides: [
      {
        title: "Trace a withdrawal through two owners",
        text: "The bank account owns available funds. The ATM cassette owns physical notes. A withdrawal ID ties the fund hold to the dispense attempt.",
        m: `sequenceDiagram
          participant ATM
          participant Account
          participant Cassette
          ATM->>Account: Hold funds by withdrawal ID
          ATM->>Cassette: Dispense reserved notes
          alt Confirmed dispensed
            Cassette-->>ATM: Cash delivered
            ATM->>Account: Capture hold
          else Confirmed no cash
            Cassette-->>ATM: Nothing dispensed
            ATM->>Account: Release hold
          else Unknown
            Cassette-->>ATM: Result unavailable
            Note over ATM,Account: Keep hold pending reconciliation
          end`,
        points: ["Preserve the withdrawal ID and reservation before invoking hardware.", "Use the hardware journal or other trusted evidence to settle a missing or ambiguous result."]
      },
      {
        title: "Select notes with inventory in mind",
        text: "With only 20 and 10 unit notes, try the largest feasible count of 20s first. Use 10s for any remainder. This policy works for these divisible denominations. A larger, non-divisible set with bounded inventory can require searching alternate combinations.",
        table: [
          ["Cash request", "ATM notes", "Selection"],
          ["30 units", "2 × 20 and 1 × 10", "1 × 20 and 1 × 10"],
          ["30 units", "2 × 20 and 0 × 10", "Unavailable, no account hold"],
          ["30 units, result missing", "1 × 20 and 1 × 10 reserved", "Keep hold, retry status lookup"]
        ]
      },
      {
        title: "Runnable Java withdrawal lifecycle",
        text: "Save as AtmDemo.java and run `java AtmDemo.java`. One in-memory controller owns this account and cassette. The dispense result is simulated. It assumes all notes are delivered or none are delivered. A real ATM also reconciles partial dispenses.",
        code: `import java.util.*;

class AtmDemo {
    enum Result { DELIVERED, NO_CASH, UNKNOWN }
    enum Status { HELD, REVIEW, SETTLED, RELEASED }
    static final class Account {
        int available;
        Account(int available) {
            if (available < 0) throw new IllegalArgumentException("negative funds");
            this.available = available;
        }
    }
    static final class Cassette {
        int twenties, tens;
        Cassette(int twenties, int tens) {
            if (twenties < 0 || tens < 0) throw new IllegalArgumentException("negative note count");
            this.twenties = twenties;
            this.tens = tens;
        }
    }
    record Notes(int twenties, int tens) {}
    record Withdrawal(int amount, Notes notes, Status status) {}

    static final class Atm {
        final Account account;
        final Cassette cassette;
        private final Map<String, Withdrawal> journal = new HashMap<>();

        Atm(Account account, Cassette cassette) {
            this.account = account;
            this.cassette = cassette;
        }

        synchronized Status begin(String id, int amount) {
            if (id == null || id.isBlank() || amount <= 0 || amount % 10 != 0) {
                throw new IllegalArgumentException("invalid request");
            }
            Withdrawal old = journal.get(id);
            if (old != null) {
                if (old.amount() != amount) throw new IllegalArgumentException("ID reused");
                return old.status();
            }
            int twenties = Math.min(cassette.twenties, amount / 20);
            int tens = (amount - 20 * twenties) / 10;
            if (amount > account.available || tens > cassette.tens) {
                throw new IllegalStateException("funds or notes unavailable");
            }
            account.available -= amount;
            cassette.twenties -= twenties;
            cassette.tens -= tens;
            journal.put(id, new Withdrawal(amount, new Notes(twenties, tens), Status.HELD));
            return Status.HELD;
        }

        synchronized Status finish(String id, Result result) {
            Objects.requireNonNull(result);
            Withdrawal active = Objects.requireNonNull(journal.get(id), "unknown withdrawal");
            if (active.status() == Status.SETTLED || active.status() == Status.RELEASED) {
                return active.status();
            }
            Status status = switch (result) {
                case DELIVERED -> Status.SETTLED;
                case NO_CASH -> {
                    account.available += active.amount();
                    cassette.twenties += active.notes().twenties();
                    cassette.tens += active.notes().tens();
                    yield Status.RELEASED;
                }
                case UNKNOWN -> Status.REVIEW;
            };
            journal.put(id, new Withdrawal(active.amount(), active.notes(), status));
            return status;
        }
    }

    public static void main(String[] args) {
        Atm atm = new Atm(new Account(100), new Cassette(2, 1));
        atm.begin("withdraw-1", 30);
        atm.finish("withdraw-1", Result.UNKNOWN);
        if (atm.begin("withdraw-1", 30) != Status.REVIEW || atm.account.available != 70) {
            throw new AssertionError("reuse existing hold");
        }
        atm.finish("withdraw-1", Result.NO_CASH);
        atm.finish("withdraw-1", Result.NO_CASH);
        if (atm.account.available != 100 || atm.cassette.tens != 1 || atm.cassette.twenties != 2) {
            throw new AssertionError("release exactly once");
        }
        atm.begin("withdraw-2", 30);
        if (atm.finish("withdraw-2", Result.DELIVERED) != Status.SETTLED
                || atm.account.available != 70 || atm.cassette.tens != 0) {
            throw new AssertionError("settle delivered notes");
        }
        System.out.println("Unknown reviewed, hold released once, next withdrawal settled");
    }
}`
      },
      {
        title: "Turn a timeout into status lookup",
        text: "If the client times out, a retry of the same ID returns its recorded status. It never sends a second hardware command purely because the response was lost. In production, resume from persistent attempt records and work with device-level command identifiers."
      }
    ],
    examples: [
      ["Insufficient denominations", "A cassette with only 20s cannot dispense 30 even when the account has enough funds."],
      ["Hardware uncertainty", "A dispenser timeout keeps the hold in Review. Confirmed non-delivery releases it once."],
      ["Different service boundaries", "A real bank hold and physical cash dispense need explicit reconciliation because they cannot share one local transaction."]
    ],
    pitfalls: [
      "An UNKNOWN result is not evidence that no cash left the machine.",
      "Never retry a physical dispense blindly after an uncertain outcome.",
      "Do not accept the same withdrawal ID with a different amount."
    ],
    quiz: [
      ["The ATM lost its response after trying to dispense. What should a same-ID retry do?", ["Issue a new dispense command", "Look up status and reconcile existing attempt", "Release the hold immediately"], 1, "A timeout does not establish whether the dispenser delivered cash."],
      ["The cassette has only 20 unit notes. What does a request for 30 do?", ["Withdraw 40 and refund 10", "Hold funds until the next restock", "Reject before changing account funds"], 2, "Check exact denominations before reserving funds and notes."]
    ],
    practice: [
      { level: "Medium", q: "Write an acceptance test for no available 10 unit notes.",
        a: ["Initialize a cassette with two 20s and zero 10s. Attempt 30. begin throws and the available account balance and note counts are unchanged."] },
      { level: "Hard", q: "Add a confirmed partial dispense event.",
        a: ["Use note counts in the outcome, verify that counts are at most the reserved quantities, and settle exactly the delivered amount.", "Return the undispensed notes to available inventory after confirmed device reconciliation. Treat rejected or retracted notes according to cassette policy."] }
    ],
    recap: ["Reserve notes and funds together in the model.", "Track one attempt with a stable ID.", "Known outcomes settle or release. Unknown keeps the hold."]
  });
})();
