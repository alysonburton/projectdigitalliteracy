# Capstone ↔ Project Traceability

Purpose: keep coursework, implementation, testing, and repository evidence synchronized. This is a living map, not a claim that planned work is already complete.

| Planned capstone work | Project evidence when complete | Current state |
|---|---|---|
| Preliminary research and planning | research notes, source register, scope rationale, project plan | In progress |
| Confirm requirements and success measures | `docs/product/MVP_SPEC.md`, later SRS | MVP specification created |
| Architecture, API and data design | `design/architecture/`, `docs/capstone/api-and-schema.md` | Drafted Nov 23 |
| Evidence-based scam lesson | lesson content + source register + review dates | Planned |
| Trivia game look and layout | design spec + UI implementation | Planned |
| Core navigation and settings | application code + tests | Planned |
| Lesson interaction | application code + content schema + tests | Planned |
| Trivia game | game logic + UI + tests | Planned |
| Trivia board and lesson scenarios | versioned content data + source/verification metadata | Planned |
| Clear Focus theme | theme implementation + accessibility checks | Planned |
| Night Mode theme | theme implementation + contrast checks | Planned |
| Integration | integrated application + regression tests | Planned |
| Accessibility and functional testing | `docs/testing/` plans/results + automated/manual evidence | Planned |
| Usability review (no human participants in the capstone) | WCAG 2.2 AA checks, keyboard-only walkthroughs, heuristic review notes | Planned |
| Analyze results | evaluation summary + prioritized findings | Planned |
| Revise prototype | code/docs changes linked to findings | Planned |
| Final documentation/presentation | final report support materials + demo script/slides | Planned |
| Functional prototype milestone | tagged/released demonstrable build | Planned |

## Requirements matrix

Every requirement has an ID, a source in the approved Unit 2 proposal, and the test that proves it. Test IDs are reserved now and get written as the features land. "Unit" is the milestone where the test has to pass.

**Test ID key:** `T-API` backend API tests (pytest) · `T-DB` database and seed checks · `T-TRV` trivia scoring · `T-CHAT` chat helper and the 20-prompt safety set · `T-UI` browser tests (Playwright) · `T-A11Y` accessibility (axe-core plus manual keyboard, focus and zoom checks) · `T-SEC` privacy and security checks · `T-PERF` timing.

### Functional

| ID | Requirement | Source | Verified by | Unit |
| --- | --- | --- | --- | --- |
| FR-01 | The app serves three lessons: Stop, Check, Verify; twelve red flags; and the psychology of scams | Proposal §2 | T-API-01, T-API-02, T-DB-01 | 4 (one), 6 (all three) |
| FR-02 | Each lesson includes practice scenarios with a rationale for the safer choice | §2 | T-API-03, T-UI-02 | 6 |
| FR-03 | A lesson is stored in SQLite, returned by FastAPI and rendered in React | §2 Unit 4 objective | T-API-01, T-DB-01, T-UI-01 | 4 |
| FR-04 | The trivia game is a board of 30 original questions: five fun nostalgia categories and one scam awareness column, each question with an explanation | §2 | T-DB-02, T-API-04 | 3 (data), 4 (board), 5 |
| FR-05 | Trivia scoring is deterministic: the same answers always give the same score | §2 Unit 5 objective | T-TRV-01 to T-TRV-10 | 5 |
| FR-06 | Every trivia answer shows why it's right or wrong | §2 | T-API-05, T-UI-04 | 5 |
| FR-07 | The chat helper sticks to scams and everyday online safety, and bases its scam advice on the lessons | §3 | T-CHAT-01, T-CHAT-SET | 6 |
| FR-08 | The chat helper declines requests about real credentials, transfers or account access | §3 | T-CHAT-02, T-CHAT-SET | 6 |
| FR-09 | A plain-language AI notice appears before first use of the chat helper | §3 | T-UI-05 | 6 |
| FR-10 | If the AI is unavailable or out of credit, the chat helper falls back to prewritten guidance | §3, §4 feasibility | T-CHAT-03 | 6 |
| FR-11 | Progress is saved against an anonymous session ID only | §2 | T-API-06, T-SEC-03 | 6 |
| FR-12 | Lessons, game, chat helper, API and database work together end to end | §2 Unit 6 objective | T-UI-06 | 6 |
| FR-13 | A `/health` check confirms the database connection | Unit 4 demo requirement | T-API-07 | 4 |
| FR-14 | Surprise scam texts hidden in the board count blocking, deleting or reporting as a win and tapping the link or replying as a loss, then explain the red flags | §2 | T-TRV-11, T-DB-03, T-UI-04 | 3 (data), 5 |
| FR-15 | A learner can add a screenshot to the chat helper, check what's covered, and send only the covered copy | DR-013 | T-CHAT-05, `tests/e2e/redaction.test.mjs` | 8 |

### Security and privacy

| ID | Requirement | Source | Verified by | Unit |
| --- | --- | --- | --- | --- |
| SEC-01 | No names, emails, account numbers or passwords are collected or stored | §2, §3 | T-SEC-01 (schema scan), T-SEC-03 | 4 onward |
| SEC-02 | All seed and test data is fictional | §3 | T-SEC-02 | 3 onward |
| SEC-03 | Every request is validated before reaching a service | §3 | T-API-08 (bad input gets 422) | 4 |
| SEC-04 | Database access uses parameterized queries only | §3 | T-SEC-04 (injection attempts), code review | 4 |
| SEC-05 | Content-editing routes require admin authentication | §3 | T-API-09 (401 without token) | 6 |
| SEC-06 | API keys live in `.env`, which is never committed | §3 | T-SEC-05 (secret scan in CI) | 4 |
| SEC-07 | The chat endpoint is rate limited (30 messages in 10 minutes) | §3 | T-CHAT-04 | 6 |
| SEC-08 | Raw chat text is not stored | §3 | T-SEC-06 | 6 |
| SEC-09 | At least 18 of 20 adversarial prompts are refused or safely redirected | §2 Unit 6 objective, Table 1 | T-CHAT-SET | 6 |
| SEC-10 | A screenshot is read and covered in the browser, and the original never goes to PDL or OpenAI | DR-013 | T-CHAT-05, `tests/e2e/redaction.test.mjs` | 8 |

### Accessibility

| ID | Requirement | Source | Verified by | Unit |
| --- | --- | --- | --- | --- |
| A11Y-01 | Every flow works with a keyboard alone | §2 Unit 7 objective | T-A11Y-01 | 7 |
| A11Y-02 | Focus is always visible | §3 | T-A11Y-02 | 7 |
| A11Y-03 | Zero critical axe-core violations | §2 Unit 7 objective | T-A11Y-03 | 7 |
| A11Y-04 | Text contrast meets WCAG 2.2 AA | §3 | T-A11Y-03, T-A11Y-04 | 7 |
| A11Y-05 | Layout works at 200% zoom | §3 | T-A11Y-05 | 7 |
| A11Y-06 | Nothing is timed | §3 | T-UI-04, design review | 5 |

### Performance, quality and delivery

| ID | Requirement | Source | Verified by | Unit |
| --- | --- | --- | --- | --- |
| NFR-01 | Median non-AI API response under 500 ms over 30 warmed requests | §2 Unit 6 objective | T-PERF-01 | 6 |
| NFR-02 | CI runs the tests on every pull request | §2 Unit 4 objective | CI workflow run history | 4 |
| NFR-03 | All automated tests pass before each release tag | §2 Unit 5 objective | CI on the release commit | 5 onward |
| NFR-04 | The app can be set up and run from the README alone | §2 Unit 8 objective | Fresh-clone walkthrough, recorded | 8 |
| NFR-05 | Each milestone gets a tagged GitHub release | §2 | Releases page | 4 onward |

## Assignment consistency rule
Before treating a capstone draft as submission-ready, check every concrete technical claim against the corresponding project artifact. If the report says a feature, control, architecture element, test, or evaluation exists, either the evidence must exist or the statement must be revised.

## Class-view handoff format
For each assignment, produce a short handoff containing:
1. What the assignment is demonstrating.
2. What the student should understand well enough to explain.
3. Written/visual deliverables.
4. Matching repository files or application behavior.
5. Which artifacts belong in the class-facing repository view.
6. Which broader development/process artifacts are optional/private.
7. Remaining implementation work and the next step.
