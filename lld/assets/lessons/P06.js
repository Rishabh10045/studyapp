(function () {
  "use strict";
  window.LLD.registerLesson({
    code: "P06",
    summary: "Allocate one compatible space across several floors, issue a ticket, and calculate a fee when the vehicle leaves.",
    slides: [
      {
        title: "Follow one vehicle from entry to exit",
        text: "This lot has two floors. A spot accepts one vehicle type, and the first compatible free spot in entrance order wins. The fee is 300 cents per started hour, with a one-hour minimum.",
        m: `flowchart TD
          A["Entry gate"] --> B["ParkingLot"]:::s0
          B --> C["Floor 1 · car spot"]
          B --> D["Floor 2 · bike spot"]
          B --> E["Active ticket"]:::s1
          F["Exit gate"] --> E
          F --> G["Price and free spot"]:::s2`,
        points: ["Spot IDs include a floor so A01 and B01 stay distinct.", "The lot owns spot selection and active tickets. A gate submits commands.", "Use F32 to practice scoping and ordering the implementation."]
      },
      {
        title: "Keep the available list and ticket map in sync",
        text: "Only one thread may check, claim, and issue a ticket at a time in this in-memory example. Exit calculates the price before it removes the ticket and returns the space to the lot.",
        table: [
          ["Command", "Before", "After"],
          ["Park a car", "L1-A is free", "Ticket 1 owns L1-A"],
          ["Park a second car", "Only bike spot is free", "No ticket issued"],
          ["Exit after 60m01s", "Ticket 1 owns L1-A", "Fee 600 cents, L1-A free"]
        ]
      },
      {
        title: "Runnable Java walkthrough",
        text: "Save this as ParkingDemo.java and run `java ParkingDemo.java` with Java 17 or newer. The active ticket map owns every occupied spot.",
        code: `import java.time.Duration;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.*;

class ParkingDemo {
    enum Type { CAR, BIKE }
    record Spot(String id, Type type) {}
    record Ticket(long id, Spot spot, Instant entry) {}

    static final class Lot {
        private final List<Spot> order;
        private final Set<Spot> free;
        private final Map<Long, Ticket> active = new HashMap<>();
        private long nextId = 1;

        Lot(List<Spot> spots) {
            order = List.copyOf(spots);
            if (order.stream().map(Spot::id).distinct().count() != order.size()) {
                throw new IllegalArgumentException("duplicate spot ID");
            }
            free = new HashSet<>(order);
        }

        synchronized Optional<Ticket> park(Type type, Instant now) {
            Objects.requireNonNull(type);
            Objects.requireNonNull(now);
            for (Spot spot : order) {
                if (spot.type() == type && free.contains(spot)) {
                    Ticket ticket = new Ticket(nextId++, spot, now);
                    free.remove(spot);
                    active.put(ticket.id(), ticket);
                    return Optional.of(ticket);
                }
            }
            return Optional.empty();
        }

        synchronized long exit(long ticketId, Instant now) {
            Ticket ticket = active.get(ticketId);
            if (ticket == null) throw new IllegalArgumentException("unknown ticket");
            Duration stay = Duration.between(ticket.entry(), now);
            if (stay.isNegative()) throw new IllegalArgumentException("invalid exit time");
            long seconds = stay.getSeconds();
            long hours = seconds / 3600;
            if (seconds % 3600 != 0 || stay.getNano() != 0) hours++;
            long fee = Math.multiplyExact(300L, Math.max(1, hours));
            active.remove(ticketId);
            free.add(ticket.spot());
            return fee;
        }
    }

    public static void main(String[] args) throws Exception {
        Lot lot = new Lot(List.of(new Spot("L1-A", Type.CAR),
                                  new Spot("L2-B", Type.BIKE)));
        Instant start = Instant.EPOCH;
        ExecutorService gates = Executors.newFixedThreadPool(2);
        try {
            CountDownLatch begin = new CountDownLatch(1);
            Callable<Optional<Ticket>> entry = () -> {
                begin.await();
                return lot.park(Type.CAR, start);
            };
            var a = gates.submit(entry);
            var b = gates.submit(entry);
            begin.countDown();
            var outcomes = List.of(a.get(), b.get());
            var tickets = outcomes.stream().flatMap(Optional::stream).toList();
            if (tickets.size() != 1) throw new AssertionError("two gates, one spot");
            if (lot.exit(tickets.get(0).id(), start.plusSeconds(3601)) != 600) {
                throw new AssertionError("partial hour");
            }
            if (lot.park(Type.CAR, start.plusSeconds(3602)).isEmpty()) {
                throw new AssertionError("spot not released");
            }
            System.out.println("One ticket, fee 600 cents, space reusable");
        } finally {
            gates.shutdownNow();
        }
    }
}`
      },
      {
        title: "Choose the next boundary",
        text: "A scan and one lock are easy to review. If scans dominate gate latency, keep an ordered free index per type. If gates run in separate processes, use a shared database transaction to claim the spot and insert the ticket.",
        points: ["The exercise has no payment service. If one is added, retain the ticket until payment is confirmed and make exit retries idempotent."]
      }
    ],
    examples: [
      ["Multi-floor entrance", "Assign the nearest eligible floor by ordering spots before admitting a vehicle."],
      ["Partial-hour billing", "A one-nanosecond overrun after 60 minutes starts the second billable hour."]
    ],
    pitfalls: [
      "Do not read availability and issue a ticket in separate critical sections.",
      "Rounding truncated minutes undercharges a vehicle that stays 60m01s.",
      "A JVM lock coordinates threads within one process. Use a shared consistency boundary for independent gates."
    ],
    quiz: [
      ["A car leaves after exactly 60m and 1ns. What is the fee?", ["300 cents", "600 cents", "900 cents"], 1, "The fractional second starts a second hour."],
      ["Which change preserves the one-ticket-per-spot invariant?", ["Claim and ticket insert in one database transaction", "Put every ticket in a concurrent map after reading free spots", "Synchronize exit only"], 0, "The claim and ticket both belong in the same transaction."]
    ],
    practice: [
      { level: "Medium", q: "Add tests for a second exit with the same ticket and an exit timestamp before entry.",
        a: ["Both attempts should throw IllegalArgumentException.", "The invalid timestamp must leave the ticket active and the spot occupied. A valid exit afterward should free it."] },
      { level: "Hard", q: "What changes when two entry gates no longer share a process?",
        a: ["Store spots and tickets together, then conditionally update a free spot and create its ticket in one transaction.", "Retry or select another spot if the conditional claim finds no free row. A database uniqueness constraint on the active spot ID also protects the invariant."] }
    ],
    recap: ["Lot owns admission and release.", "Two gates competing for one spot create one ticket.", "Round the full elapsed duration."]
  });
})();
