# Project Digital Literacy — Capstone MVP Specification

## Product purpose
Project Digital Literacy (PDL) is a digital-literacy learning experience designed to help adults recognize common scam warning signs, slow down high-pressure interactions, verify claims through an independent channel, and make safer decisions without shame or fear-based messaging.

The capstone MVP is intentionally narrow: teach one excellent scam-recognition lesson, let the learner practice the skill in an engaging game, and evaluate whether the experience improves recognition and explanation of warning signs.

## Core learning model: Stop → Check → Verify

### 1. Stop
Interrupt urgency before acting. Do not click, pay, share credentials, install software, or continue a pressured interaction simply because the sender demands immediate action.

### 2. Check
Inspect the situation for warning signs. Examples include unexpected contact, urgency or threats, impersonation, unusual payment requests, requests for credentials or codes, remote-access requests, suspicious links or sender details, and claims that discourage independent verification.

### 3. Verify
Leave the original communication channel and independently contact the claimed person or organization using contact information the learner already trusts or finds independently.

This model is a decision aid, not a promise that every scam can be identified from superficial clues.

## MVP user journey
1. Learner arrives at a simple home screen.
2. Learner can immediately adjust accessibility/display preferences.
3. Learner completes the scam-recognition lesson.
4. Learner answers short review questions with explanations, not just right/wrong feedback.
5. Learner enters a game-show-style practice experience.
6. Learner chooses concealed-value questions/scenarios from categories.
7. Learner identifies warning signs or chooses a safer next action.
8. System gives an explanation tied back to Stop → Check → Verify.
9. Learner completes a short post-learning scenario check.
10. Prototype presents completion/results without claiming that a score proves the learner is scam-proof.

## Required MVP features

### Lesson
- One complete evidence-based scam-recognition lesson.
- Short sections suitable for low cognitive load.
- Practical examples of warning signs.
- Stop → Check → Verify repeated throughout.
- Review questions with explanatory feedback.
- Source/review metadata for factual scam guidance.

### Practice game
- Game-show-style board with categories and concealed point values.
- Small verified question/scenario bank.
- Questions include both recognition and action selection.
- Score is motivational feedback, not a risk assessment.
- Explanations appear after answers.

### Accessibility and preferences
- Adjustable text size with support for substantial enlargement.
- Keyboard-operable navigation and controls.
- Visible focus states.
- Reduced-motion option.
- Sound control; learning must not depend on audio.
- Clear Focus visual theme.
- Night Mode theme.
- Touch targets appropriate for users with reduced dexterity.
- Preferences persist across prototype screens where technically reasonable.

### Evaluation
- Short pre/post scenario-based recognition check.
- Functional test checklist.
- Accessibility test checklist.
- Usability observation plan for adults 55+.
- Capture task completion, confusion points, errors, explanations, and accessibility barriers rather than relying only on self-reported confidence.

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
- what to do when the learner is uncertain.

## Explicit non-goals for the capstone MVP
These are intentionally excluded from the core acceptance criteria:
- determining with certainty whether arbitrary real-world messages are scams;
- connecting to personal bank accounts;
- collecting financial credentials;
- production-grade fraud detection;
- replacing banks, law enforcement, consumer-protection agencies, or cybersecurity professionals;
- a large curriculum spanning every digital-literacy topic;
- mandatory accounts or cloud profiles;
- an LLM screenshot analyzer.

A screenshot-analysis feature may be explored later only after the core educational prototype works and privacy, security, uncertainty communication, and evaluation requirements are defined.

## Privacy and safety constraints
- Prefer static/local prototype data where possible.
- Do not request real financial credentials or authentication codes.
- Use fictional or synthetic scam examples for testing and demonstrations unless a safely redacted public example is deliberately selected.
- Collect the minimum usability data necessary.
- Do not present heuristic warning signs or model outputs as certainty.
- Avoid shame, ageist framing, and messaging that implies victims are foolish.
- Explain why an answer is safer so the learner develops transferable judgment rather than memorizing answers.

## MVP success measures
The prototype is successful for capstone purposes when:
1. A learner can reach and complete the lesson without assistance in the intended test flow.
2. A learner can reach and use the practice game.
3. Core navigation, scoring, answer feedback, settings, and preference persistence work reliably.
4. Required accessibility checks pass or failures are documented and prioritized for revision.
5. Pre/post scenario results allow comparison of warning-sign recognition and safer-action selection.
6. Usability observation produces actionable findings and at least the highest-impact issues are addressed in a revision cycle.
7. Every substantive scam rule/explanation used in the learning content has a recorded source and review date.

## Capstone traceability
This specification converts the existing project plan into implementation-level acceptance criteria. It corresponds to the planned work for requirements/success measures, information architecture, lesson content, game design, core navigation/settings, lesson interaction, question bank, accessibility themes, integration, testing, usability evaluation, revision, and final documentation.

## Class-view repository artifacts
When preparing the repository view used for the capstone course, the implementation described in assignments should be supported by corresponding artifacts. Expected items include:
- `README.md` — project overview, setup, scope, and demonstration path.
- `docs/requirements/` — functional/non-functional requirements and SRS material.
- `docs/design/` — architecture, module design, information architecture, and user flow.
- `docs/content/` — lesson source register, content rules, and scenario/question documentation.
- `docs/testing/` — functional/accessibility test plans and results.
- `docs/evaluation/` — usability protocol, anonymized results, analysis, and revision priorities.
- application source directories — actual implementation corresponding to the architecture described in the coursework.
- automated tests/configuration where used — evidence for claims made in testing and implementation reports.

The class-view repository should contain the artifacts relevant to what the coursework describes; the full private development repository may contain broader process material and future-product exploration.
