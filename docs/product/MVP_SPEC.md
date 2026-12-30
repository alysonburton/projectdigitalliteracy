# Project Digital Literacy — Capstone MVP Specification

## Product purpose
Project Digital Literacy (PDL) is a digital-literacy learning experience designed to help adults build independent digital judgment: slow down high-pressure interactions, reason about unfamiliar situations, verify claims through independent evidence, and make safer decisions without shame or fear-based messaging.

The capstone MVP is intentionally narrow: teach one excellent scam-resistance lesson, let the learner practice the reasoning process in an engaging game, and evaluate whether the experience improves safe reasoning, transfer, and appropriate independence.

PDL's north star is **the LMS that teaches itself out of the job**. The ideal outcome is a learner who eventually performs the skill without PDL. For learners who need persistent cognitive support, safe supported problem-solving is also a successful outcome. See `LEARNING_PHILOSOPHY.md` for the governing pedagogical principles.

## Core learning model: Stop → Check → Verify

### 1. Stop
Interrupt urgency before acting. Do not click, pay, share credentials, install software, or continue a pressured interaction simply because the sender demands immediate action. STOP also creates cognitive and emotional space: the learner does not have to solve the whole situation immediately.

### 2. Check
Reason about the situation. What claim is being made? What is the learner being asked to do? What evidence is present or missing? What assumptions are being made? What emotional pressure is encouraging immediate action? Warning signs such as unexpected contact, urgency or threats, impersonation, unusual payment requests, requests for credentials or codes, remote-access requests, suspicious links or sender details, and discouraging independent verification are supporting clues rather than a rote checklist.

### 3. Verify
Leave the original communication channel and independently contact or check the claimed person or organization using a source the learner already trusts or finds independently.

This model is a transferable problem-solving procedure, not a promise that every scam can be identified from superficial clues. A key objective is: **I don't know what to do yet, and I know what to do when I don't know.**

## Pedagogical requirements
- Teach transferable reasoning behaviors rather than memorization of current scam patterns.
- Assess reasoning, safe action, transfer, and degree of assistance required rather than relying only on correct scam/not-scam classification.
- Use adaptive scaffolding: model the process, solve together, provide hints, and fade assistance only when demonstrated capability supports doing so.
- Increase support again when the learner appears overloaded or requests help; scaffolding is dynamic rather than a one-way level progression.
- Treat technology anxiety, frustration, and scam-induced urgency/fear as relevant to effective reasoning and interaction design.
- Keep the learner involved in decisions even at high support levels; do not replace one authority dependency with an AI authority dependency.
- Allow learners to request more or less help (for example: Walk me through it / Give me a hint / Let me try).
- Recognize persistent support as a valid accessibility outcome for learners who need it, including some people with cognitive impairment or dementia.
- Do not diagnose dementia, infer IQ, or make global judgments of cognitive competence from learning behavior.
- Prefer observable/deterministic performance measures before probabilistic AI judgments where feasible.
- Provide specific, truthful, process-focused praise that identifies what the learner successfully did and why it mattered.
- Celebrate safe help-seeking, self-correction, independent verification, transfer, and reduced scaffold dependence as meaningful successes.
- Ground major pedagogical behaviors in evidence: **science-backed or refactor**.

## MVP user journey
1. Learner arrives at a simple home screen.
2. Learner can immediately adjust accessibility/display preferences.
3. Learner completes the scam-resistance lesson using Stop → Check → Verify.
4. Learner practices identifying the claim/request and choosing a safe next step with explanatory, process-focused feedback.
5. Learner enters a game-show-style trivia board that's mostly fun nostalgia categories plus one scam awareness category.
6. Learner chooses concealed-value squares, and some fun squares turn into a surprise scam text.
7. Learner reasons through warning signs, uncertainty, and/or a safer next action.
8. System gives an explanation tied back to Stop → Check → Verify and celebrates demonstrated successful behaviors.
9. Scaffolding is reduced or increased based on demonstrated task performance and learner requests where technically feasible within MVP scope.
10. Learner completes a short post-learning scenario check emphasizing transfer to unfamiliar examples.
11. Prototype presents completion/results without claiming that a score proves the learner is scam-proof.

## Required MVP features

### Lesson
- One complete evidence-based scam-resistance lesson.
- Short sections suitable for low cognitive load.
- Practical examples of warning signs used to support reasoning rather than memorization.
- Stop → Check → Verify repeated throughout.
- Review questions with explanatory feedback.
- Process-focused praise for meaningful successes.
- Source/review metadata for factual scam and pedagogical guidance.

### Practice game
- Game-show-style board with categories and concealed point values.
- Most categories are fun, nostalgic trivia people already know (TV, stars, music, movies, everyday things). That familiarity is what keeps people playing.
- One category is scam awareness.
- A few squares in the fun categories hide a surprise scam text that appears like a real text message. Blocking, deleting or reporting it wins; tapping the link or replying loses.
- Scam questions and texts include recognition, reasoning, and action selection.
- Include novel/transfer scenarios rather than only rehearsed examples.
- Include legitimate or ambiguous situations where appropriate so learners do not learn that every PDL example is automatically a scam.
- Score is motivational feedback, not a risk or cognitive assessment.
- Explanations appear after answers and identify successful reasoning behaviors.

### Adaptive support / learner model
For the capstone MVP, implement the smallest coherent version that can be evaluated without pretending to diagnose cognitive ability.

Candidate observable measures include:
- whether the learner stops before an unsafe action;
- whether the learner identifies what is being requested;
- whether the learner recognizes uncertainty or pressure cues;
- whether the learner selects an independent verification method;
- number/strength of hints required;
- whether the learner self-corrects;
- whether the learner transfers the strategy to an unfamiliar scenario;
- whether the learner appropriately requests help.

The prototype may use these measures to vary hints/support. More sophisticated longitudinal personalization is future-product scope unless it can be implemented and evaluated responsibly within the capstone timeline.

### Accessibility and preferences
- Adjustable text size with support for substantial enlargement.
- Keyboard-operable navigation and controls.
- Visible focus states.
- Reduced-motion option.
- Sound control; learning must not depend on audio.
- Clear Focus visual theme.
- Night Mode theme.
- Touch targets appropriate for users with reduced dexterity.
- Cognitive accessibility: one manageable decision at a time when high support is needed; avoid unnecessary choices and information overload.
- User-controlled help level where feasible.
- Preferences persist across prototype screens where technically reasonable.

### Evaluation
- Short before-and-after practice scenarios inside the app, emphasizing transfer, not memorization. These are a learning feature, not a research study.
- Functional test checklist.
- Accessibility test checklist including cognitive accessibility observations.
- No human-participant testing in the capstone. Usability is checked against WCAG 2.2 AA, keyboard-only walkthroughs and heuristic review instead. Real sessions with adults 55+ come after the capstone, with proper consent.
- Design the app so it could capture task completion, confusion points, errors, explanations, help requests, hints required, signs of overload, successful self-correction, verification choices, and accessibility barriers rather than relying only on self-reported confidence.
- Evaluate whether learners can explain or demonstrate a safe reasoning process, not merely choose the correct classification.

## Content scope for the first lesson
The first lesson should cover at minimum:
- urgency and artificial deadlines;
- impersonation and authority claims;
- unexpected contact;
- suspicious links, domains, sender addresses, and phone numbers as clues rather than definitive proof;
- requests for passwords, one-time codes, financial credentials, or sensitive information;
- unusual or irreversible payment demands;
- remote-access/software-installation requests;
- pressure to keep the interaction secret or avoid independent verification;
- independent verification through a trusted channel;
- what to do when the learner is uncertain;
- recognizing emotional pressure as a reason to STOP rather than a reason to act faster;
- appropriate help-seeking as a valid problem-solving strategy.

## Explicit non-goals for the capstone MVP
These are intentionally excluded from the core acceptance criteria:
- determining with certainty whether arbitrary real-world messages are scams;
- diagnosing dementia, Alzheimer's disease, mild cognitive impairment, anxiety, or any other medical/cognitive condition;
- assigning an IQ, global cognitive-capacity score, or medical risk score;
- connecting to personal bank accounts;
- collecting financial credentials;
- production-grade fraud detection;
- replacing banks, law enforcement, consumer-protection agencies, cybersecurity professionals, caregivers, or clinicians;
- a large curriculum spanning every digital-literacy topic;
- mandatory accounts or cloud profiles;
- an LLM that hands down a verdict on a screenshot (Porter can look at a covered one and talk through the clues, see DR-013);
- full longitudinal adaptive-personalization infrastructure unless later scope allows it.

Any scam analysis beyond that may be explored later only after the core educational prototype works and privacy, security, uncertainty communication, licensing, and evaluation requirements are defined. Its primary educational role should be behavior coaching rather than black-box classification.

## Privacy, dignity, and safety constraints
- Prefer static/local prototype data where possible.
- Do not request real financial credentials or authentication codes.
- Use fictional or synthetic scam examples for testing and demonstrations unless a safely redacted public example is deliberately selected.
- Collect the minimum learner data necessary. In the capstone that means anonymous progress only.
- Do not present heuristic warning signs or model outputs as certainty.
- Avoid shame, ageist framing, infantilization, and messaging that implies victims are foolish.
- Do not use learner difficulty to infer medical diagnoses or cognitive worth.
- Explain why an action is safer so the learner develops transferable judgment rather than memorizing answers.
- Preserve learner agency over assistance wherever safety permits.
- When a learner is overloaded, reduce cognitive demand and increase support rather than repeatedly demanding an answer.
- Use praise to provide evidence of demonstrated competence, not empty flattery.

## MVP success measures
The prototype is successful for capstone purposes when:
1. A learner can reach and complete the lesson using an appropriate level of assistance in the intended test flow.
2. A learner can reach and use the practice game.
3. Core navigation, scoring, answer feedback, settings, and preference persistence work reliably.
4. Required accessibility checks pass or failures are documented and prioritized for revision.
5. The before-and-after practice scenarios record reasoning, warning-sign recognition, safer-action selection, and transfer for the anonymous session.
6. Accessibility and heuristic review produce actionable findings, and at least the highest-impact issues are fixed in a revision cycle.
7. Every substantive scam rule/explanation used in the learning content has a recorded source and review date.
8. Feedback can identify and reinforce specific successful learner behaviors rather than only reporting right/wrong.
9. The prototype can distinguish, at least at a basic observable level, between independent success and success achieved with hints/support.
10. The design does not force reduced scaffolding on a learner who has not demonstrated safe independent performance.

## Future product direction
Beyond the capstone MVP, PDL can develop a longitudinal learner model that estimates task-specific support needs from observable performance. It may track scaffold dependence over time, detect deviations from a learner's own demonstrated baseline, personalize hints, and support users whose cognitive needs fluctuate or remain substantial.

The desired question is not "How smart is this person?" or "Does this person have dementia?" It is:

> **How much support does this learner need to safely perform this kind of task right now?**

A successful future PDL may graduate some users from needing assistance while serving as a durable cognitive scaffold for others.

## Capstone traceability
This specification converts the existing project plan into implementation-level acceptance criteria. It corresponds to the planned work for requirements/success measures, information architecture, lesson content, game design, core navigation/settings, lesson interaction, question bank, accessibility themes, integration, testing, accessibility review, revision, and final documentation.

## Class-view repository artifacts
When preparing the repository view used for the capstone course, the implementation described in assignments should be supported by corresponding artifacts. Expected items include:
- `README.md` — project overview, setup, scope, and demonstration path.
- `docs/capstone/`: requirements matrix, API and database schema, test reports and metrics.
- `docs/product/`: this spec and the learning philosophy.
- `docs/process/`: project decisions and the branching guide.
- `docs/explainers/`: one plain-English note per module.
- `design/`: architecture diagram, wireframes and prototypes.
- `curriculum/`: lesson scripts with their sources.
- `src/` and `tests/`: the actual app and the automated tests that back up what the reports claim.

The class-view repository should contain the artifacts relevant to what the coursework describes; the full private development repository may contain broader process material and future-product exploration.
