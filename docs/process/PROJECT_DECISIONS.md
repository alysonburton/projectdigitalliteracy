# Project Digital Literacy — Decision Record

This file preserves meaningful product and engineering reasoning so the project history captures *why* decisions were made, not only the finished output.

## DR-001 — Narrow the capstone MVP to scam recognition and practice
**Status:** Accepted

**Context:** Digital literacy is much larger than an eight-week capstone. A broad curriculum would dilute implementation, evaluation, and accessibility work.

**Decision:** The capstone MVP will center on one evidence-based scam-recognition lesson plus a game-show-style practice experience and evaluation cycle.

**Why:** This creates a complete teach → practice → evaluate loop that can be implemented and tested deeply rather than a shallow collection of unrelated lessons.

**Consequence:** Other digital-literacy subjects remain future PDL modules rather than capstone requirements.

## DR-002 — Use Stop → Check → Verify as the primary learner mental model
**Status:** Accepted

**Context:** Long lists of scam indicators are difficult to recall during a stressful interaction. Learners need a compact action model as well as examples.

**Decision:** Organize the learning experience around three actions: Stop, Check, Verify.

**Why:** The sequence first interrupts pressure, then prompts inspection, then moves the learner away from the potentially compromised channel for independent verification.

**Guardrail:** Individual warning signs are clues, not proof. The product must not teach learners that a familiar number, polished grammar, HTTPS, caller ID, or any other superficial signal establishes legitimacy.

## DR-003 — Treat accessibility as architecture, not polish
**Status:** Accepted

**Context:** The intended audience includes older adults and users with varied visual, motor, sensory, and cognitive needs. Retrofitting accessibility after implementation risks structural failures.

**Decision:** Text enlargement, keyboard operation, visible focus, reduced motion, sound controls, touch-target considerations, accessible themes, cognitive-load management, and adaptive support are product requirements.

**Consequence:** Components and state management must support preferences and cognitive accessibility from the beginning.

## DR-004 — Prefer learning evidence over confidence alone
**Status:** Accepted

**Context:** A learner can feel more confident without becoming better at recognizing scams, and increased confidence can itself be harmful if it becomes overconfidence.

**Decision:** Capstone evaluation will prioritize scenario-based reasoning/action measures and observed usability behavior. Confidence may be collected as supplementary information but is not the primary success measure.

## DR-005 — Keep screenshot/LLM scam analysis outside the core MVP
**Status:** Accepted as stretch/future work, then picked up in DR-013

**Context:** Screenshot analysis is appealing but creates additional privacy, security, reliability, uncertainty, and evaluation requirements.

**Decision:** Build and evaluate the educational core first. Do not make screenshot analysis a dependency for capstone success. Future scam analysis should primarily coach reasoning rather than become an unquestioned black-box verdict.

**Revisit when:** The core prototype works and there is a concrete threat model, safe data-handling design, uncertainty UX, licensing/provider strategy, and evaluation plan.

## DR-006 — Maintain assignment-to-implementation traceability
**Status:** Accepted

**Context:** Capstone written work will describe requirements, architecture, implementation, testing, and evaluation. Repository evidence should remain consistent with those claims.

**Decision:** For each capstone deliverable, identify the corresponding project artifacts (documents, source modules, tests, evaluation material, diagrams, configuration, etc.).

**Why:** This keeps the academic documentation technically grounded and makes the same material useful for a future engineering portfolio.

## DR-007 — Make independent problem-solving the product goal
**Status:** Accepted

**Context:** A learner can memorize scam indicators or rely on an authority to supply answers without developing the ability to reason through an unfamiliar digital problem.

**Decision:** PDL will teach transferable critical-thinking and problem-solving behaviors. Scam resistance is the first use case, not the full definition of the product.

**North star:** **The LMS that teaches itself out of the job.**

**Why:** The desired transfer is from system-supported reasoning to learner-owned reasoning. Future modules such as misinformation, search, privacy, cybersecurity, troubleshooting, and AI literacy should build the same underlying ability to encounter uncertainty, evaluate evidence, verify independently, and make a defensible decision.

**Guardrail:** PDL itself must not become the new unquestioned authority. Explanations and guided reasoning are preferred to unsupported verdicts.

## DR-008 — Treat independence as an adaptive trajectory, not a requirement
**Status:** Accepted

**Context:** The target population is heterogeneous and may include people with mild cognitive impairment, dementia, Alzheimer's disease, or other persistent or fluctuating limitations. Some learners may never safely perform every target behavior without assistance.

**Decision:** Fade scaffolding only when demonstrated task performance supports doing so. Maintain or increase support when needed. Long-term supported problem-solving is a valid successful outcome.

**Why:** The goal is safe autonomy and participation, not forcing independence as a measure of worth.

**Guardrail:** PDL does not diagnose cognitive conditions, infer IQ, or make global judgments about competence. It may estimate task-specific support needs from observable interaction evidence.

## DR-009 — Make scaffolding capacity-aware and reversible
**Status:** Accepted

**Context:** Technology anxiety and scam-induced fear/urgency can create acute frustration or overload. A learner may know the skill while temporarily having less capacity to use it. Repeatedly withholding help can intensify the state and undermine learning.

**Decision:** Scaffolding may move in either direction. PDL can reduce support after demonstrated mastery and increase it again during overload, confusion, or explicit help requests.

**Design implication:** STOP includes interruption of emotional pressure, not only interruption of clicking. High-support interactions should reduce the problem to one manageable next step and restore a sense of control before demanding complex reasoning.

## DR-010 — Measure task-specific scaffold dependence
**Status:** Accepted as product direction; MVP implementation should remain minimal and testable

**Context:** Accuracy alone cannot distinguish independent mastery from success achieved through substantial assistance.

**Decision:** Where feasible, track observable indicators such as safe pausing, identification of requested action, recognition of uncertainty/pressure, independent verification, hints required, self-correction, transfer, and appropriate help-seeking.

**Why:** Change in the amount of support required provides a direct way to observe whether cognitive work is transferring from PDL to the learner.

**Guardrail:** Prefer deterministic/observable measures where sufficient. AI may interpret open-ended responses or select hints, but should not generate pseudo-clinical cognitive judgments.

## DR-011 — Define and reinforce meaningful successes
**Status:** Accepted

**Context:** Learners may have low technology self-efficacy and may rarely receive evidence that they are becoming more capable. Generic praise can be empty or infantilizing.

**Decision:** PDL will use specific, truthful, process-focused reinforcement that names the successful behavior and why it mattered.

**Successes include:** stopping before acting, noticing uncertainty, identifying a clue, questioning a claim, recognizing emotional pressure, independently verifying, correcting oneself, persisting through manageable frustration, appropriately asking for help, transferring a strategy, needing less scaffolding, and safely completing a task with persistent support when appropriate.

**Why:** The product should help learners experience and recognize their own competence, not merely tell them that they are competent.

## DR-012 — Science-backed or refactor applies to pedagogy
**Status:** Accepted

**Context:** PDL's teaching behavior can materially affect safety, confidence, autonomy, frustration, and learning. Product intuition alone is insufficient.

**Decision:** Major pedagogical choices must be traceable to relevant evidence from educational psychology, HCI, cognitive science, aging/gerontology, accessibility, and cybersecurity research. If evidence contradicts an implementation, refactor it.

**Initial research agenda:** self-efficacy/mastery experiences; process-focused praise and feedback; adaptive/fading scaffolding; transfer; metacognition/critical thinking; cognitive load; technology anxiety/self-efficacy in older adults; learned helplessness/help-seeking where applicable; stress and reasoning; aging-related HCI; dementia-aware interaction design; supported decision-making/autonomy; social engineering/scam susceptibility; and measurement of task-specific scaffold dependence.

## DR-013 — Let learners show Porter a covered screenshot
**Status:** Accepted

**Context:** The privacy step from Unit 5 was always meant for Porter. The lessons, the game and Porter's chat work now, so it's time to connect them.

**Decision:** A learner can add their own screenshot in Ask Porter. It's read and covered in their browser, they check it, and only the covered copy is sent. It covers personal details and photos. Icons, links and other things it can't read stay visible, because covering them hid the message without protecting anyone. Porter still explains clues and a next step. He never says a message is safe.

**Still open:** OpenAI may train on what this project's key sends, so testing stays on made-up screenshots until that changes.

## Next decisions to resolve
- Translate the learning philosophy into a research-backed interaction/scaffolding specification.
- Define the initial observable learner-model events and the smallest responsible MVP adaptation policy.
- Define success/feedback language patterns and evidence requirements.
- Final implementation stack after evaluating simplicity, accessibility support, testing ergonomics, and deployment needs.
- Exact information architecture and screen flow.
- Initial question/scenario taxonomy and content-source register format.
- Evaluation sample and protocol details.
