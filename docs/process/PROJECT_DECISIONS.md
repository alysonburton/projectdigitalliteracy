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

**Decision:** Text enlargement, keyboard operation, visible focus, reduced motion, sound controls, touch-target considerations, and accessible themes are MVP requirements.

**Consequence:** Components and state management must support preferences from the beginning.

## DR-004 — Prefer learning evidence over confidence alone
**Status:** Accepted

**Context:** A learner can feel more confident without becoming better at recognizing scams, and increased confidence can itself be harmful if it becomes overconfidence.

**Decision:** Capstone evaluation will prioritize scenario-based recognition/action measures and observed usability behavior. Confidence may be collected as supplementary information but is not the primary success measure.

## DR-005 — Keep screenshot/LLM scam analysis outside the core MVP
**Status:** Accepted as stretch/future work

**Context:** Screenshot analysis is appealing but creates additional privacy, security, reliability, uncertainty, and evaluation requirements.

**Decision:** Build and evaluate the educational core first. Do not make screenshot analysis a dependency for capstone success.

**Revisit when:** The core prototype works and there is a concrete threat model, safe data-handling design, uncertainty UX, and evaluation plan.

## DR-006 — Maintain assignment-to-implementation traceability
**Status:** Accepted

**Context:** Capstone written work will describe requirements, architecture, implementation, testing, and evaluation. Repository evidence should remain consistent with those claims.

**Decision:** For each capstone deliverable, identify the corresponding project artifacts (documents, source modules, tests, evaluation material, diagrams, configuration, etc.).

**Why:** This keeps the academic documentation technically grounded and makes the same material useful for a future engineering portfolio.

## Next decisions to resolve
- Final implementation stack after evaluating simplicity, accessibility support, testing ergonomics, and deployment needs.
- Exact information architecture and screen flow.
- Initial question/scenario taxonomy and content-source register format.
- Evaluation sample and protocol details.
