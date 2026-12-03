(function () {
  "use strict";
  window.LLD.registerLesson({
    code: "P07",
    summary: "Manage credit, stock and the result of hardware dispensing through explicit states.",
    slides: [
      {
        title: "Start with one purchase",
        text: "A snack costs 120 cents. The customer inserts 150. Hold one unit while the machine dispenses. Give 30 cents change if the item drops. Return all 150 if a sensor confirms that nothing dropped.",
        m: `stateDiagram-v2
          [*] --> Idle
          Idle --> Credit: insert money
          Credit --> Credit: add credit
          Credit --> Dispensing: reserve item
          Credit --> Idle: cancel and refund
          Dispensing --> Idle: item dropped, give change
          Dispensing --> Idle: confirmed jam, refund
          Dispensing --> Review: result unknown
          Review --> Idle: reconcile result`,
        points: ["Amounts use cents and assume an external cash unit can return exact amounts.", "F20 explains the State pattern. Here an enum expresses the same transitions for a small program."]
      },
      {
        title: "Two hardware outcomes to compare",
        table: [
          ["Step", "Normal purchase", "Confirmed jam"],
          ["Start (stock 2)", "Credit 150", "Credit 150"],
          ["Reserve one at 120", "Stock 1, motor running", "Stock 1, motor running"],
          ["Finish", "Item dropped, give 30", "No item dropped, refund 150"],
          ["Final state", "Idle, stock 1", "Idle, stock 2"]
        ],
        text: "A lost result is a third branch. Preserve the reservation and block another sale while a trusted sensor or operator determines the outcome."
      },
      {
        title: "Runnable state transitions in Java",
        text: "Save as VendingDemo.java and run `java VendingDemo.java`. The methods represent events delivered in order to one machine controller. Each completion carries the ID of the attempt it belongs to.",
        code: `class VendingDemo {
    enum State { IDLE, CREDIT, DISPENSING, REVIEW }
    enum Outcome { DROPPED, JAM, UNKNOWN }

    static final class Machine {
        private final int price;
        private int stock;
        private int credit;
        private long attemptId;
        private State state = State.IDLE;

        Machine(int price, int stock) {
            if (price <= 0 || stock < 0) throw new IllegalArgumentException();
            this.price = price;
            this.stock = stock;
        }

        void insert(int cents) {
            if (cents <= 0 || (state != State.IDLE && state != State.CREDIT)) {
                throw new IllegalStateException("cannot accept credit");
            }
            credit = Math.addExact(credit, cents);
            state = State.CREDIT;
        }

        int cancel() {
            if (state != State.CREDIT) throw new IllegalStateException("cannot cancel");
            return resetAndReturn(credit);
        }

        long select() {
            if (state != State.CREDIT || credit < price || stock == 0) {
                throw new IllegalStateException("cannot vend");
            }
            stock--;
            state = State.DISPENSING;
            return ++attemptId;
        }

        int finish(long id, Outcome outcome) {
            java.util.Objects.requireNonNull(outcome);
            if (id != attemptId || (state != State.DISPENSING && state != State.REVIEW)) {
                throw new IllegalStateException("stale hardware result");
            }
            return switch (outcome) {
                case DROPPED -> resetAndReturn(credit - price);
                case JAM -> {
                    stock++;
                    yield resetAndReturn(credit);
                }
                case UNKNOWN -> {
                    state = State.REVIEW;
                    yield 0;
                }
            };
        }

        private int resetAndReturn(int cents) {
            credit = 0;
            state = State.IDLE;
            return cents;
        }
    }

    public static void main(String[] args) {
        var machine = new Machine(120, 2);
        machine.insert(150);
        if (machine.finish(machine.select(), Outcome.DROPPED) != 30
                || machine.stock != 1) throw new AssertionError("purchase");

        machine.insert(150);
        long attempt = machine.select();
        if (machine.finish(attempt, Outcome.UNKNOWN) != 0 || machine.state != State.REVIEW) {
            throw new AssertionError("wait for reconciliation");
        }
        if (machine.finish(attempt, Outcome.JAM) != 150 || machine.stock != 1) {
            throw new AssertionError("restock and refund");
        }
        System.out.println("Change 30 cents, refund 150 cents after confirmed jam");
    }
}`
      },
      {
        title: "Hardware changes the guarantee",
        text: "The example reports how much money to return. A hardware integration must record the command and its outcome so a crash between dispensing and confirmation can be reconciled. The motor and coin unit often have separate outcome signals."
      }
    ],
    examples: [
      ["No stock", "Selection is refused without removing the customer's credit. They can cancel for a full refund."],
      ["Credit cancellation", "A customer can cancel while choosing, before the motor starts."],
      ["Unknown motor result", "Put the machine in review and keep the sale attempt ID for reconciliation."]
    ],
    pitfalls: [
      "Credit alone is insufficient to decide whether cancellation is safe.",
      "A timeout provides no proof that the item stayed inside.",
      "Guard duplicate and stale hardware callbacks with the attempt ID and current state."
    ],
    quiz: [
      ["Which event restores stock and refunds all credit?", ["A confirmed drop", "A lost acknowledgment", "A confirmed jam with no item dropped"], 2, "Only the confirmed jam establishes that the reserved item can return to inventory."],
      ["When can the customer cancel in this model?", ["While in Credit", "While the motor is running", "At any time before purchasing again"], 0, "Cancellation is available before hardware was asked to dispense."]
    ],
    practice: [
      { level: "Medium", q: "Add tests for insufficient credit and a duplicate hardware completion.",
        a: ["After insertion of 100 cents, selection throws. Stock remains unchanged and cancel returns 100.", "After a successful finish, repeating finish with the same ID throws. The stock stays at the post-purchase count."] },
      { level: "Hard", q: "Add a coin cassette that has no exact 30 cents change.",
        a: ["Before starting the motor, ask the bounded denomination selector for an exact change plan.", "If there is no plan, leave the machine in Credit. Allow the user to pick another product or cancel under the stated refund policy."] }
    ],
    recap: ["Reserve inventory before dispensing.", "Confirmed outcomes settle change or refund.", "Unknown outcomes require reconciliation by attempt ID."]
  });
})();
