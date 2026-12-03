(function () {
  "use strict";
  window.LLD.registerLesson({
    code: "P09",
    summary: "Implement a token bucket with deterministic refill, race-safe spending and an explicit rejection policy.",
    slides: [
      {
        title: "Separate capacity from refill rate",
        text: "For one account, allow two tokens of burst capacity and earn one token every 500 ms. One request costs one token. An empty bucket rejects immediately in this exercise.",
        m: `flowchart TD
          R["Request at time t"] --> F["Refill from elapsed time"]:::s0
          F --> C{"One full token?"}
          C -->|Yes| A["Spend one token · allow"]:::s2
          C -->|No| D["Reject"]:::bad
          A --> S["Keep remaining credit"]
          D --> S`,
        points: ["Use elapsed monotonic time for an in-process bucket.", "A distributed implementation must coordinate both refill and spend for the same key."]
      },
      {
        title: "Follow the balance without sleeping",
        table: [
          ["Elapsed time", "Input", "Outcome", "Tokens after"],
          ["0 ms", "Two requests", "Allow both", "0"],
          ["250 ms", "One request", "Reject", "0.5"],
          ["500 ms", "Two requests", "Allow one, reject one", "0"],
          ["3000 ms", "One request", "Clamp refill to 2, then allow", "1"]
        ],
        text: "Retain fractional credit on rejection. Integer elapsed-time credit avoids rounding away each half token."
      },
      {
        title: "Runnable Java token bucket",
        text: "Save as BucketDemo.java and run `java BucketDemo.java`. For one bucket, one lock covers the clock read, refill and spend. Each token costs 500,000,000 nanoseconds of accumulated credit.",
        code: `import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;
import java.util.function.LongSupplier;

class BucketDemo {
    static final class Bucket {
        private final LongSupplier now;
        private final long nanosPerToken;
        private final long maxCredit;
        private long credit;
        private long last;

        Bucket(int capacity, long nanosPerToken, LongSupplier now) {
            if (capacity <= 0 || nanosPerToken <= 0) throw new IllegalArgumentException();
            this.now = now;
            this.nanosPerToken = nanosPerToken;
            maxCredit = Math.multiplyExact(capacity, nanosPerToken);
            credit = maxCredit;
            last = now.getAsLong();
        }

        synchronized boolean tryAcquire() {
            long current = now.getAsLong();
            long elapsed = current - last;
            if (elapsed < 0) throw new IllegalStateException("clock moved backward");
            credit += Math.min(elapsed, maxCredit - credit);
            last = current;
            if (credit < nanosPerToken) return false;
            credit -= nanosPerToken;
            return true;
        }
    }

    public static void main(String[] args) throws Exception {
        var time = new AtomicLong();
        Bucket bucket = new Bucket(2, 500_000_000, time::get);
        if (!bucket.tryAcquire() || !bucket.tryAcquire() || bucket.tryAcquire()) {
            throw new AssertionError("burst");
        }
        time.set(250_000_000);
        if (bucket.tryAcquire()) throw new AssertionError("half token");
        time.set(500_000_000);
        ExecutorService callers = Executors.newFixedThreadPool(2);
        try {
            var begin = new CountDownLatch(1);
            Callable<Boolean> request = () -> {
                begin.await();
                return bucket.tryAcquire();
            };
            var first = callers.submit(request);
            var second = callers.submit(request);
            begin.countDown();
            if (first.get().equals(second.get())) throw new AssertionError("single token race");
        } finally {
            callers.shutdownNow();
        }
        time.set(3_000_000_000L);
        if (!bucket.tryAcquire() || !bucket.tryAcquire() || bucket.tryAcquire()) {
            throw new AssertionError("capacity clamp");
        }
        System.out.println("Burst, fractional refill, race and capacity checks passed");
    }
}`
      },
      {
        title: "Add distributed state or waiting only when needed",
        text: "For an account spread across JVMs, read the time and update that account's last refill and credit in one atomic server-side operation. A central clock can still move backward. Clamp the effective time to the last recorded time and document the clock-jump behavior.",
        points: ["Optional wait queues need a strict length bound and deadlines. Admit or reject before enqueueing at capacity, and expire waiters before granting a token.", "An immediate rejection policy is easier to bound. Choose fail-open or fail-closed behavior when the shared limiter is unavailable."]
      }
    ],
    examples: [
      ["API quota", "An account can use two idle tokens in a burst. It then earns one token every 500 ms."],
      ["Last-token race", "Two callers at exactly 500 ms observe one available token through the lock. One succeeds."],
      ["Capacity protection", "A long idle period never grows the available credit beyond the configured burst size."]
    ],
    pitfalls: [
      "A thread-safe map does not make the mutable token balance safe.",
      "Discarding a partial refill on each attempt can starve a caller that retries frequently.",
      "Unbounded waiting turns load shedding into a queue growth problem."
    ],
    quiz: [
      ["After a full burst, when can the next request pass?", ["250 ms", "500 ms", "Only at the next wall-clock second"], 1, "One token takes 500 ms of elapsed time to earn."],
      ["What must be atomic for a distributed bucket?", ["Lookup of the account ID alone", "Counter update alone", "Refill calculation, eligibility and spend together"], 2, "All three use the same prior balance and timestamp."]
    ],
    practice: [
      { level: "Medium", q: "Add an acceptance test for a long idle period followed by three simultaneous requests.",
        a: ["Set the fake clock several seconds ahead. Exactly two requests pass and the third fails.", "Repeat immediately to confirm no more credit is minted at the same timestamp."] },
      { level: "Hard", q: "Model a queue with capacity 10 and a 300 ms deadline. A requester has 400 ms until the next token. Should it wait?",
        a: ["Reject it immediately because its deadline arrives before admission is possible.", "Expire canceled or overdue items without consuming a token, and verify the queue bound under concurrent arrivals."] }
    ],
    recap: ["Capacity sets burst size. Refill sets steady rate.", "Keep fractions and cap accumulated credit.", "One atomic update per bucket protects the last token."]
  });
})();
