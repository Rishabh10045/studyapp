# Study App HLD audit

Reviewed the 45 HLD topics on the Study App account-update candidate tree `79fb05a8e3371b9f0f3960ba823dfe4719be04df`. The learning app registered 27 fundamentals and 18 design cases, with 449 slides and 352 quiz questions. Every lesson had a widget and a practice section. The audit inspected the lesson outlines, main explanations, worked cases and selected quiz explanations for technical and teaching gaps. Widgets were inventoried. Their behavior was not exercised in every lesson.

Rendered all 445 Mermaid slide diagrams using the app’s pinned Mermaid 11.4.1 in Chromium. 0 render exceptions. This checks rendering rather than readability of every diagram or lesson effectiveness with learners.

## Findings by lesson

| Lesson | Slides | Slides with visual or table | Quiz | Actionable finding |
|---|---:|---:|---:|---|
| F01 · Scalability: vertical vs horizontal | 10 | 10 | 8 | Clarify that stateless instances are an easy default for horizontal scaling, while affinity or partitioned state are alternatives. Show the first metric that triggers each architecture change. |
| F02 · Latency, throughput & availability | 11 | 9 | 8 | Define time-based and request-based availability separately. State independence for the series and fan-out probability examples. Name queue wait versus total response time in the M/M/1 formula. |
| F03 · Back-of-the-envelope estimation | 11 | 11 | 8 | Fix 100,000 seconds/day rounding direction (about 13.6% below QPS using 86,400). Size RAM using distinct cached objects, entry size and overhead; raw read traffic cannot determine cache capacity. Correct the example, quiz, model answer, recap and F07/P01 cross-references. |
| F04 · CAP theorem & PACELC | 10 | 10 | 8 | Describe guarantees per operation during partition. Remove DynamoDB eventually-consistent read mode as evidence that DynamoDB implements the AP write behavior described. |
| F05 · Consistency models | 10 | 10 | 7 | Replace 'always available' with a conditional trade-off. Clarify a linearizable read sees the latest write in legal real-time order, including intervening writes. Qualify sticky replicas under failover and rerouting. |
| F06 · Load balancing | 10 | 10 | 7 | Explain that consistent hashing minimizes remapping across membership changes rather than preserving every assignment. Add a drain/failover task that uses a persistent connection. |
| F07 · Caching & CDN | 11 | 11 | 8 | Bound stale time carefully: cache-aside delete-on-write can race with fills; expiry is relative to the fill and configured stale-on-error behavior. Replace size-from-read-volume reference and include a condition/version example. |
| F08 · Proxies & API gateways | 10 | 10 | 7 | Illustrate one request through the gateway and business service with a sequence that also traces identity and deadline across hops. Distinguish overlapping product capabilities from component roles. |
| F09 · SQL vs NoSQL | 13 | 12 | 7 | Consolidate newer worked comparison with older ACID/BASE summary. Graph/document/key-value engines can support transactions, and a relational engine may already serve catalog and reporting. Add a single concrete query under each candidate model. |
| F10 · Indexing | 10 | 10 | 8 | Qualify the composite-prefix rule and B-tree LIKE behavior by engine and collation. Index scans are a planner decision; add a real or labelled illustrative EXPLAIN to teach verification. |
| F11 · Replication | 10 | 10 | 7 | Replace ambiguous 'semi-sync' PostgreSQL example with the expected acknowledgment mode and persistence/apply boundary. Show one acknowledged write when a replica is behind or failover discards it. |
| F12 · Sharding / partitioning | 10 | 10 | 7 | Explain why balanced key counts don’t imply balanced load for a skewed workload. Add a worked migration verification checkpoint before cutting over. |
| F13 · Consistent hashing | 10 | 10 | 7 | Use consistent N notation: joining N nodes moves about K/(N+1), leaving N about K/N under uniform hashing; with vnodes many physical owners can give up ranges. |
| F14 · Storage: block, file, object (blob) | 10 | 10 | 7 | Mention range reads for objects and keep full replacement separate from read behavior. Teach separate IAM/expiry checks for presigned read access. |
| F15 · Search & indexing basics | 9 | 9 | 8 | Qualify index-time/query-time analysis: often similar, sometimes intentionally different for synonyms or autocomplete. Add sample postings plus ranked results with a freshness timestamp. |
| F16 · Message queues & pub/sub | 10 | 10 | 8 | Clarify visibility timeout is the SQS mechanism, while RabbitMQ redelivers according to acknowledgment/channel behavior. Distinguish ephemeral Redis Pub/Sub from durable messaging and state broker durability assumptions. |
| F17 · API design: REST, gRPC, GraphQL | 10 | 10 | 8 | Cursor pagination needs stable unique tie-breaker and access-pattern-aligned index; ongoing mutations can still affect results without snapshot guarantees. |
| F18 · Real-time: WebSockets, long polling, SSE | 9 | 9 | 8 | Qualify how SSE works through proxies (buffering, idle timeouts, auth). WebSocket Upgrade 101 is HTTP/1.1-specific; add reconnect/cursor worked example. |
| F19 · Rate limiting | 10 | 10 | 8 | Make per-key check/refill/update/expiry one atomic action; a Redis pipeline alone cannot protect a race. Explain valid queue-vs-reject policies with deadline and bounded waiting. |
| F20 · Monolith vs microservices | 10 | 10 | 8 | Clarify where independent deploys fail with shared data/schema ownership. Add a trigger and measurable rollback point for modular-monolith extraction. |
| F21 · Observability | 9 | 9 | 8 | Clarify counters can reset on restart and logs, metrics and traces differ in sampling/retention. Add one SLO-burn worked calculation. |
| F22 · Security basics: auth, OAuth, TLS | 10 | 10 | 8 | State 403 may be returned without authenticated identity, depending on policy. Add explicit token-use and session-lifecycle checks to avoid confusing access and ID tokens. |
| F23 · Consensus & leader election | 10 | 10 | 8 | Correct Raft current-term commit rule: a leader advances commit index based on a majority-replicated entry from its own term, thereby indirectly committing preceding entries. A minority may accept into its log but cannot acknowledge a commit. |
| F24 · Idempotency & retries | 9 | 9 | 8 | Show idempotency scope (user/tenant, endpoint, key), recovery for abandoned in-progress entries, and limits of one local transaction across external side effects. |
| F25 · Distributed unique IDs | 9 | 9 | 8 | Explain sequence wrap and process restart state, worker IDs and clock rollback in one failure exercise. Numeric Base62 encoding is reversible and does not by itself make IDs unguessable. |
| F26 · Bloom filters & probabilistic structures | 8 | 8 | 8 | Condition 'no false negatives' on no deletion/corruption and querying the correctly maintained filter. For dedupe with required correctness, use positives as 'check backing store', not 'skip'. |
| F27 · Distributed transactions & locking | 9 | 9 | 8 | Separate a random lock owner token from a monotonically increasing fencing token enforced by the protected resource. Show how successful compensation can fail and be retried. |
| P01 · URL shortener (TinyURL) | 10 | 10 | 8 | Replace cache memory based on read volume with measured distinct hot keys times entry footprint. Negative cache invalidation and redirect caching can contradict read-your-writes or immediate disabling; make policy explicit. |
| P02 · Pastebin | 10 | 10 | 8 | Protected cache/read URLs must stay valid only while the paste remains visible; bound signed URL lifetime by remaining paste lifetime and model delete/purge visibility. Reconcile orphan objects on retried metadata writes. |
| P03 · Rate limiter | 10 | 10 | 8 | Do Redis INCR and initial EXPIRE in a script/atomic transaction. A crash between separate calls can leave a permanent counter; contrast this design with the user's bounded queue requirement. |
| P04 · Notification system | 10 | 10 | 8 | Clarify no lost transactional notifications after a durable outbox handoff and conditional third-party delivery guarantees. Secondary vendor fallback needs duplicate-delivery protection. |
| P05 · Search autocomplete (typeahead) | 10 | 10 | 8 | Add a concrete test where input language or personalization changes the relevant shared-cache key. Show a stale local suggestion arriving after newer results. |
| P06 · Web crawler | 10 | 10 | 8 | Only strip/reorder known tracking parameters when they do not change page semantics. If full coverage is a requirement, Bloom positives need a definitive URL lookup. |
| P07 · Distributed cache | 10 | 10 | 8 | Separate Redis Cluster failover, Sentinel-managed replication and Memcached semantics. Eviction and expiry do not always preserve correctness; show cold cluster load on DB. |
| P08 · News feed | 10 | 10 | 8 | Provide a staged problem—start with a small feed, then add a celebrity—so the hybrid mechanism is learned rather than listed. Include a late fan-out affecting a cursor. |
| P09 · Instagram | 10 | 10 | 8 | Make like counting derive from successful idempotent state transitions or a replayable event stream; blindly incrementing a cache can count duplicate likes and lose increments on failure. |
| P10 · Twitter / X | 10 | 10 | 8 | Reduce repetition with P08/P09 by emphasizing a worked search and trending trade-off. Explain Snowflake clock skew and approximate ordering. |
| P11 · Proximity service (Maps / Yelp nearby) | 10 | 10 | 8 | Use all cells that intersect the radius; a center plus eight neighbors is valid only under appropriate precision/coverage conditions. Explain how poles, density and date-line crossings change the candidate search. |
| P12 · Key-value store (Dynamo-style) | 10 | 10 | 8 | Replace 'always writable' with an explicit availability target and failure assumptions. At small replica counts, R/W quorum and sloppy placement do not guarantee linearizability. |
| P13 · Chat app (WhatsApp) | 10 | 10 | 8 | Define whether delivered/read are recipient-level or per-device. Trace lost ack and delivery after reconnect with reconciliation and dedupe. |
| P14 · YouTube / Netflix | 10 | 10 | 8 | Scope title and example: creator uploads apply to a YouTube-style service; a Netflix-style ingest pipeline has different actors and workflows. Keep the mechanics shared after establishing the distinction. |
| P15 · Ride hailing (Uber) | 10 | 10 | 8 | Make the driver reservation and state transition precedence explicit before offering the ride; release or expire it after decline or timeout. Add a concurrent rider example. |
| P16 · Google Drive / Dropbox | 10 | 10 | 8 | Specify dedupe trust scope and prove entitlement for reused blocks; cross-user presence answers can leak whether content exists. Add a worked concurrent edit and conflict example. |
| P17 · Ticket booking (BookMyShow) | 10 | 10 | 8 | Confirm seat ownership and unexpired hold atomically on payment callback; add a race timeline for sweeper versus payment success and a visible refund state. |
| P18 · Payment system | 11 | 11 | 8 | Do not route an already attempted payment to a second provider on an ambiguous timeout. Confirm the prior attempt failed or reconcile it first. Add currency to ledger balance invariants and align payout scope with the promised pay-in case. |

## Presentation

Progressive slides with diagrams, worked cases, interactive models and quizzes give most lessons a stronger starting structure than a long article. Each design case follows the same numbered pattern. The feed, Instagram and Twitter cases repeat much of the same fan-out setup. A worked changed scenario early in each lesson and a brief, specific trade-off check would make that sequence easier to retain. Keep diagrams with distinct states and action labels, introduce acronyms on first use, and summarize similar cases by what changes.

## Desktop and mobile checks

Loaded the first slide of all 45 lessons in Chromium at 1280 × 900 and 390 × 844. Every first slide displayed an SVG diagram at both widths. The desktop pages stayed within the viewport. At 390 px, F14, F22, F23, P04 and P10 had document widths of 503, 631, 444, 497 and 397 px respectively. F09’s first slide title was about 1,612 px from the top on mobile, after the navigation, lesson list and overview. The mobile layout needs a compact lesson picker above the content, a shrinkable main grid cell and bounded scrolling within wide diagrams or comparison tables. The range of viewports tested is limited to these two sizes and the first slide.

## Release status

The HLD candidate is structurally complete at the lesson level. Substantive correctness issues remain in at least estimation, cache sizing, Raft, rate limiting and payment failover. This is a QA finding, not a release sign-off.
