# Study App visual and accessibility QA

## Outcome

The draft provides a coherent desktop shell. The day list has clear time blocks, colored categories and progress indicators. Existing HLD lessons such as Database Selection use topic-specific diagrams, slide controls, review questions and a recap. The draft needs work before it meets the presentation standard across the course.

## Coverage

- **40 browser loads** of all 10 public HTML routes at desktop 1440 px, mobile 390 px, narrow 320 px and dark mobile 390 px. All returned HTTP 200. No uncaught browser errors occurred in those runs. These checks used the draft checkout at tree `79fb05a8e3371b9f0f3960ba823dfe4719be04df`, served locally.
- **749 static Mermaid sources** from all 152 registered lessons parsed using the app's pinned Mermaid 11.4.1. No syntax failures were detected. The subset of diagrams present on the routes and selected slides rendered as SVG. Dynamic diagrams from widgets were outside this parse count.
- **Axe 4.10.3** checks ran on all 10 routes in desktop and mobile light mode. Automated checks covered WCAG A/AA tags and selected best practices.
- Captured desktop, mobile and dark-mobile screenshots for the plan, HLD roadmap, Java interview bank, HLD F09, Java S17 and LLD P06. Manually inspected the desktop and dark-mobile plan and HLD F09, desktop and dark-mobile Java S17, and dark-mobile LLD P06. These are representative visual samples.
- Verified mobile behavior separately with an opened calendar day and a real click on the HLD lesson's Slides link. Login was unconfigured. No live-provider or full assistive-technology audit was performed.

## Findings

| Priority | Finding | Evidence | Change to verify |
| --- | --- | --- | --- |
| High | The Java and LLD lesson players expand beyond the viewport on their initial lessons. | At 390 px, document widths were 604 px for Java and 689 px for LLD. At 320 px, the same layouts persisted. The lesson content grid column expands to fit intrinsic code or table widths. | Give the mobile grid track and content child a zero minimum size, keep code and tables individually scrollable, and verify document width at 320/390 px with long snippets and tables. |
| High | Sticky mobile navigation covers clicked section headings. | At 320/390 px the header bottom was at 131 px. Following the lesson's Slides link put its heading at 72 px, behind the header. Desktop behavior was clear at 1440 px. | Make anchor offsets reflect the mobile header, or use a smaller/non-sticky mobile header. Verify with pointer and keyboard navigation. |
| High | All 31 new lesson visuals repeat a generic diagram. | S17 ChatClient and P06 Parking Lot show exactly the same sequence, “Input or request → Validate and apply design → Result or state.” Each new lesson has only one generic multiple-choice question. Both sampled lessons render headings for examples and pitfalls with no content. | Use domain-specific diagrams that make a concept visible. Add a worked example, a plausible misconception and an outcome-based exercise. Hide genuinely optional sections until they have content. |
| High | Main diagram labels become small on handheld screens, and SVGs lack an informative accessible name. | HLD F09 labels measured about 8.3 px at 390 px and 6.4 px at 320 px. The inspected SVG had no title or custom accessible name. | Provide compact/vertical mobile layouts or diagram zoom, and add a short text alternative. Verify actual rendered font sizes and screen-reader descriptions. |
| High | Muted text fails contrast on the tested light layouts. | Axe found color-contrast violations on all 10 routes. The common light theme color `#7a8191` yielded 3.9:1 on white for labels such as the account status. WCAG AA requires 4.5:1 for this size. | Darken light-mode muted text and check contrast on white, subdued backgrounds and lesson pills. |
| High | Interview question cards nest focusable controls inside their expand/collapse summary. | Axe flags 441 Java and 114 LLD interview summaries as nested interactive across the rendered banks. | Move bookmark and completion buttons beside the disclosure control so each action is independently keyboard accessible. |
| Medium | Calendar blocks are cramped on small screens. | On an open day, the content table demanded 409 px with 236 px available at 320 px and 306 px at 390 px. The checkbox column has a blank table header, and the caption wraps a day header to 135 px at 320 px. | Stack the block checklist and timing on mobile, label the checkbox column for screen readers, and use a compact date/title. |
| Medium | Smaller reflow and landmark concerns remain. | At 320 px the plan, HLD/LLD roadmaps and FDE document each overflowed by 4 px. At 390 px the Java and LLD roadmaps each had an unfocusable horizontal scroll area. Several routes place the Back to top link outside landmarks. | Drop fixed grid minima at narrow widths, provide focusable named scrolling regions where needed, and move the Back to top link into a landmark. |
| Low | Calendar metadata retains a stale presenter and date range. | The visible draft page presents a generic rolling plan. The HTML description still says “Deepak's 30-day daily plan (12 Nov – 11 Dec 2026).” | Match the metadata to the public rolling plan. |

## Visual teaching priority

A lesson is more useful when each screen answers a specific question. Start with a concrete input, show the decision or state change in the visual, trace an example, and give an exercise that changes the scenario. For ChatClient, show the system instructions and product input flowing through the client to the model and a validated result. For Parking Lot, show the spot and ticket changing state for two simultaneous arrivals. Reusing page layout supports navigation. Reusing a topic-neutral diagram gives the learner no extra explanation.
