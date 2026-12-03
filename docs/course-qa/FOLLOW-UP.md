# Study App QA follow-up

## Completed in the draft

- The rolling calendar keeps lesson order and distinguishes intensive study sessions from calendar weekends. It uses India dates, links Day 16 to the Singleton question, stacks tasks on small screens and keeps keyboard focus when saving progress.
- The lesson players and roadmaps use narrower mobile layouts, readable scrollable diagrams and improved contrast. Interview cards expose separate keyboard controls for disclosure, bookmarks and completion. Changing topics replaces the old widget while retaining saved state.
- Nine HLD lessons received corrections, including distinct-key cache sizing, consistency, atomic Redis expiry, Raft and ambiguous payment outcomes.
- Java core, Spring and LLD fundamentals received corrections to the scenarios highlighted in the audit. The 31 starter lessons now include topic-specific diagrams, worked examples and practice. J32–J36 and the LLD machine-coding cases include executable Java examples.
- The Daily Plan links the Spring AI exercise to a Maven project with a credential-free fixture, validated price extraction, an evaluation test and packaging instructions.
- Firestore rules now enforce true-or-absent completion values in addition to account ownership, an immutable start timestamp and top-level data shape.

## Verification

- Calendar and focus tests at 320, 390, 768 and 1440 px, including starting near India midnight, an intensive session on a weekday, the year boundary and signed-in progress updates.
- Browser smoke across 152 lesson routes, including calendar references, guest progress and simulated switching between two accounts.
- All 94 diagrams in the nine revised HLD lessons rendered with the pinned Mermaid library. The cache exercises distinguish read volume from the number of stored items.
- Forty browser loads of the ten public pages across four viewport/theme combinations had no page errors or horizontal page overflow. The automated accessibility checks passed after a separate open-day calendar retest.
- The Spring lab passed four Maven tests on Java 21. Its packaged JAR reported readiness, returned a verified result for supported evidence and returned HTTP 422 for unsupported evidence. The Docker image built, ran as a non-root user and passed readiness and the supported-evidence request.
- All 15 LLD machine-coding examples ran under Java 21 with assertions enabled. All 752 static diagrams in the integrated curriculum parsed under the pinned Mermaid version.
- J32–J36 examples produced their documented results, including four JUnit/Mockito tests in J36.
- Firestore emulator passed owner writes, denied unauthorized reads and writes, preserved the original start timestamp and rejected malformed completion values.

## Pending release work

- Provision or connect an authorized Firebase project, enable the intended providers, deploy the rules, and test real sign-in and cross-device progress. Sign-in is unavailable in the draft with its default configuration. Individual lesson-player progress is browser-local.
- Run the optional external model and additional Spring integration exercises in their intended environments. The Spring lab verifies extraction and scoring locally. Retrieval, memory, tools and MCP are guided extensions.
- Review the remaining audit suggestions across the course, especially prerequisite bridges, direct practice links, checked-in runnable labs for older examples and learner feedback on readability and pacing. The audit reports describe the original candidate and remain useful for tracing open items.
- Review the draft before a production rollout. GitHub Pages publishes the main branch.
