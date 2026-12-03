# GPT course QA audit

**Release verdict: QA found issues that block sign-off.** This report reviews the Study App learner-account candidate at commit `f38c4040018e448e86b0af9f5c6578ccf9cff665`.

GitHub Pages publishes the root of `main`. On 2 December 2026, the live Daily Plan matched the original fixed-date HTML byte for byte, returned 404 for the Firebase configuration file, and used the Java lesson manifest through S13. The candidate is in [a draft pull request](https://github.com/Rishabh10045/studyapp/pull/1).

## Audit coverage

| Area | Coverage | Report |
| --- | --- | --- |
| Daily Plan | 30 days, 156 blocks and 168 internal link occurrences | [Day-by-day QA](daily-plan.md) |
| HLD | 45 lessons, 449 slides and lesson-specific teaching/accuracy findings | [HLD QA](hld.md) |
| LLD | 47 lessons and machine-coding topics | [LLD QA](lld.md) |
| Java / Spring | 60 lessons, including all Spring AI entries | [Java and Spring QA](java-spring.md) |
| Presentation | All 10 public pages checked at four viewport/theme combinations. 749 static Mermaid sources parsed. Selected pages were visually inspected. | [Visual and accessibility QA](visual.md) |
| Account and rollout | Live deployment comparison, browser flow with a simulated provider and owner-only rules checks in the Firestore emulator | See below |

All 10 static HTML pages had resolvable local script and navigation paths. The Java and LLD interview banks had 441 and 114 entries respectively, each with an answer. The audit checked their structure, lesson references and UI. It found no dedicated Java bank questions for J32–J36 or S14–S24, and found two duplicate Java question texts. A technical review of every interview answer and execution of every lesson snippet remain open.

## Release priorities

1. Correct documented errors in HLD estimation, payment failover and consensus, Java collections/concurrency, and LLD implementation examples. Regression-check quiz answers and exercises that teach those claims.
2. Expand all 31 starter lessons. Each needs a concept-specific diagram, one complete worked example, a changed scenario and an exercise with an expected outcome. Add runnable labs for Java/Spring and machine-coding cases.
3. Repair the rolling calendar. Preserve the Day 1 anchor and make the study-load category, weekday labels and time settings agree. Fix Day 16's Singleton link and stale date-specific text. Link practice tasks and supply starter projects.
4. Fix mobile overflow, unreadably small diagram labels, hidden section headings and keyboard focus loss. Check contrast and give question-card controls separate keyboard targets.
5. Configure Firebase in the target project and verify the actual provider and rules deployment. Test Google and email/password sign-in, account changes, first start near India midnight and progress on a second device.

## Account QA

The API rules passed emulator requests for an authenticated learner creating a plan using a server timestamp, reading it and updating its own completion flags. The emulator denied unauthenticated reads, a second learner's reads and writes, collection listing, a client-supplied start date, later start-date changes and unexpected top-level profile fields. A learner can still write malformed entries inside its own `checks` map under the current rules.

The calendar converts the saved timestamp to India time. The draft captures the date of the server write, so a request that crosses midnight between click and commit can land on the new day. Existing lesson player completion flags remain browser-local. Email/password and Google are the draft sign-in choices. A separate username field has not been implemented.

Real Google sign-in and cross-device progress require a configured project. Firebase configuration is empty in the draft. The emulator and simulated provider checks establish application behavior under those test conditions.

## Presentation sign-off

The established lessons often use topic-specific diagrams, recorded interactions, quizzes and examples. The new starter lessons reuse a generic graphic and thin quizzes. Representative desktop screens were readable. Several phone layouts require horizontal scrolling or scale labels below a comfortable reading size. Learner engagement still needs hands-on feedback. The per-track reports identify which lessons to improve and what to verify.
