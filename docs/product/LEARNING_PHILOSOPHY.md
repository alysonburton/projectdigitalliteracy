# Project Digital Literacy — Learning Philosophy

## North star: the LMS that teaches itself out of the job

Project Digital Literacy (PDL) exists to build independent digital judgment and problem-solving, not dependence on memorized rules, authority figures, or PDL itself.

The ideal trajectory is that a learner eventually no longer needs PDL for a skill they have mastered. That is an ideal, not a universal graduation requirement. Some learners may have mild cognitive impairment, dementia, Alzheimer's disease, or other persistent or fluctuating limitations and may continue to benefit from substantial guidance. Long-term supported problem-solving is a successful outcome when it preserves safety, dignity, participation, and as much autonomy as the learner can exercise.

PDL should teach itself out of the job whenever the learner is capable of safely taking over the job.

## Science-backed or refactor

Major pedagogical behavior in PDL should have an evidence trail. Decisions about feedback, praise, scaffolding, cognitive load, transfer, self-efficacy, emotional regulation, accessibility, and assessment should be grounded in relevant educational psychology, HCI, aging/gerontology, cognitive science, and cybersecurity evidence.

When evidence contradicts an implementation or a better-supported approach emerges, refactor the implementation. Product intuition can generate hypotheses; it should not masquerade as evidence.

## Critical thinking is the product; scam resistance is the first use case

The scam MVP teaches a transferable reasoning process rather than a catalog of scams. Scam patterns change. The learner should practice what to do when encountering uncertainty, pressure, unfamiliar technology, or a claim they cannot immediately evaluate.

The core behavior is:

1. **STOP — interrupt automatic action.** Do not click, reply, call, pay, download, install, or disclose information simply because a message creates pressure.
2. **CHECK — reason about the situation.** What claim is being made? What am I being asked to do? What evidence do I actually have? What information is missing? What is creating emotional pressure? What assumptions am I making?
3. **VERIFY — seek independent evidence.** Leave the original communication and verify through a channel that does not depend on information supplied by the claimant.
4. **ACT / IGNORE / REPORT — make a defensible decision after the preceding steps.**

The warning signs taught in the scam lesson support this reasoning process; they are not a rote checklist whose memorization constitutes mastery.

## Teach problem solving, including what to do when the learner does not know

A central learning objective is not merely "I can always figure this out." It is:

> **I don't know what to do yet, and I know what to do when I don't know.**

Uncertainty should become tolerable rather than an emergency. A learner can pause, avoid irreversible action, identify the problem, gather evidence, verify, and request appropriate help without surrendering the entire decision-making process.

PDL should help learners reach answers rather than routinely providing answers before they have attempted the reasoning themselves. Direct safety guidance remains appropriate when withholding it would create unreasonable risk.

## Open with a question the learner can investigate

Across lessons, use a question-led subhead that tells learners what they’ll be able to decide. Don’t open Lesson 1 with a practice message. Give learners the reasoning, then let them inspect a believable message at a relevant checkpoint before showing feedback. Prequestioning has helped learning in some experimental settings ([Richland et al., 2009](https://pubmed.ncbi.nlm.nih.gov/19751074/)); it is a design rationale, not proof that a given PDL screen is engaging.

Writing and QA checks:

- Use the question to point toward a decision or reveal, not as decoration.
- Preserve the useful teaching when editing for tone. For Lesson 1, keep why pressure works, claim vs. request vs. evidence, independent verification, and what to do after clicking or replying.
- Keep guided lesson practice separate from trivia surprises. In trivia, some ordinary squares reveal an incoming message instead of a question. The learner uses the message's own controls: tap the link, reply, block, delete, or report it. These controls are simulated and do not navigate, send, or modify anything on the device. Show one result after one action, then return to the board. Never show a fake screenshot next to a separate quiz or ask the player to open the surprise manually.
- Separate clues from confirmation. Recognize a sensible observation even if it does not independently verify a claim. For a scored question, specify what the action must accomplish, and don't write an equally defensible answer as a trap.
- Give specific feedback about what each strategy would accomplish. Default to adult-to-adult, practical language. Don't assume the learner is scared or tell them to slow down. In the future AI chat, respond briefly to distress when they actually express it, then help them check one thing.

## Adaptive scaffolding

PDL should progressively transfer cognitive work to the learner when demonstrated performance supports doing so. A useful conceptual progression is:

**Model it → solve it together → learner solves with hints → learner solves independently → PDL becomes unnecessary for that skill.**

Scaffolding must not fade on a rigid lesson schedule. The learner earns reduced support through demonstrated capability, and PDL earns the right to withdraw support by observing that the learner can perform safely.

Possible support states include:

- **High support:** walk through the situation one step at a time, reduce choices and cognitive demand, identify relevant information, and help select a safe next action.
- **Moderate support:** ask one question at a time and provide targeted hints when needed.
- **Light support:** use broad prompts such as "What do you notice?" or "How could you verify that?"
- **Independent:** allow the learner to perform the process without prompting and provide feedback afterward.

These are interaction states, not fixed labels for people. A learner may move between them.

## Assess task-specific support needs, not cognitive worth or diagnosis

PDL may maintain a learner model to estimate:

> **How much support does this learner appear to need for this kind of task right now?**

PDL should not diagnose dementia, estimate IQ, determine global competence, or infer a medical condition from learning behavior.

Where feasible, the learner model should rely first on observable behavioral measures rather than unconstrained LLM judgment. Relevant evidence may include:

- whether the learner pauses before unsafe action;
- whether they identify what a message asks them to do;
- whether they recognize uncertainty and manipulation cues;
- whether they independently verify;
- whether they choose a verification channel independent of the suspicious source;
- number and strength of hints required;
- repeated unsafe actions after feedback;
- ability to explain reasoning rather than guess a classification;
- successful transfer to unfamiliar scenarios;
- appropriate requests for help;
- change in scaffold dependence over time.

AI may help interpret open-ended responses, identify likely confusion, and choose an appropriate hint, but the architecture should prefer deterministic measures where they are sufficient.

Learners should retain agency over assistance. Interfaces can offer choices such as **Walk me through it**, **Give me a hint**, and **Let me try**. Persistent preferences such as step-by-step guidance may be appropriate accessibility features.

## Capacity-aware and emotionally responsive teaching

Technology itself may trigger anxiety, frustration, helplessness, or a well-rehearsed panic response for some learners. Scam content deliberately amplifies urgency, fear, authority, scarcity, and other pressures. A learner may possess the necessary knowledge while temporarily having less capacity to use it.

PDL therefore needs both:

- **cognitive scaffolding** — support for solving the problem; and
- **emotional/capacity scaffolding** — support for getting into a state in which reasoning is possible.

STOP is therefore more than "do not click." It is also an interruption of the pressure-response loop. Offer a concrete next step when useful. Do not script calming language into every lesson or assume a learner needs reassurance.

When a learner shows signs of overload or repeatedly requests help, PDL should not indefinitely withhold assistance in the name of Socratic learning. It should increase support, restore a sense of control, protect against unsafe action, and return cognitive work to the learner when capacity permits.

A conceptual pattern is:

**Tech problem → STOP → regain control → examine one thing → solve one thing → experience success.**

Over time, PDL aims to make this safer response more familiar than immediate panic or surrendering the problem to another person.

## Cognitive impairment, dementia, and persistent support

The target population is heterogeneous. Some users may have mild cognitive impairment, dementia, Alzheimer's disease, or other conditions that make independent performance inconsistent or unrealistic.

PDL must not treat independence as a moral achievement or persistent support as failure. For some learners, the appropriate endpoint is **supported independence**: the learner participates in reasoning and decision-making while PDL supplies cognitive support that remains necessary.

Performance may fluctuate within the same learner because of stress, fatigue, illness, time of day, unfamiliarity, or other factors. Support decisions should therefore consider both longer-term demonstrated performance and current interaction evidence.

The system should preserve dignity, autonomy, and participation; avoid infantilization; and prioritize safe supported decision-making over forced independence.

## Define and celebrate success

PDL should deliberately help learners notice evidence of their own competence and progress. Positive reinforcement is part of the learning system, not decorative gamification.

Praise should be truthful, specific, process-focused, and informative. Avoid empty praise and praise based on fixed traits such as "You're so smart." Instead, identify the successful behavior and its consequence.

Examples:

> **You caught something important.** You noticed that the sender didn't match your bank before clicking anything. That protected you today.

> **Nice work — you weren't sure, so you verified.** You opened your bank's app instead of using the link in the text. That's exactly the habit we're practicing.

> **You asked for help before taking a risky action. Good call.** You didn't need to solve the whole thing yourself to handle it safely.

> **You handled that situation yourself.** You stopped, checked what the message was asking you to do, and found a safe way to verify it without a hint. You didn't need my help this time — that's the goal.

PDL can celebrate multiple forms of success:

- stopping before acting;
- noticing uncertainty;
- identifying a relevant clue;
- questioning a claim;
- recognizing emotional pressure;
- independently verifying;
- correcting an initial mistake;
- persisting through manageable frustration;
- requesting appropriate help;
- transferring a strategy to a novel situation;
- requiring less scaffolding than previously;
- safely completing a task with persistent support when that support is appropriate.

The goal is not to tell learners abstractly that they are competent. PDL should show them concrete evidence of what they successfully did and how their performance is changing.

## Assess reasoning, independence, and transfer — not merely answers

A correct scam/not-scam classification may be a guess. An incorrect or uncertain classification can coexist with excellent safety reasoning.

For example, a learner who says, "I can't tell whether this is really my bank, so I'm going to close the message and open my banking app myself," has demonstrated the target behavior even if the authenticity of the original message is never revealed.

Assessment should therefore consider:

- quality of reasoning;
- safety of the chosen action;
- ability to explain the decision;
- degree of scaffolding required;
- transfer to novel situations;
- change in scaffold dependence over time.

A useful product-level measure is **scaffold dependence**: how much assistance is required for the learner to safely complete a task. Decreasing scaffold dependence can indicate learning even when accuracy was already high. Stable scaffold dependence can still represent success for a learner who benefits from persistent support.

## The AI must not become the new unquestioned authority

PDL should teach skepticism toward digital claims, including claims made by AI and by PDL itself. The system should explain reasoning and evidence rather than merely issuing authoritative verdicts.

The scam-analysis experience should therefore primarily function as a **behavior coach**, not a black-box scam classifier. When safe and appropriate, the learner should participate in identifying the claim, requested action, pressure cues, evidence, and independent verification method.

A product that simply says "97% scam" may protect a learner in one instance while reinforcing dependence on an authority. PDL's longer-term objective is to improve the learner's ability to reason when PDL is absent.

## Product decision test

For every major learning feature, ask:

> **Does this increase the learner's ability to reason and solve digital problems without us, or provide appropriate supported autonomy when independent performance is not realistic?**

If a feature unnecessarily increases dependence, redesign it.

## Research requirements

Before implementation choices are treated as settled, research should examine validated findings and measures related to:

- self-efficacy and mastery experiences;
- process-focused feedback and praise;
- adaptive and fading scaffolding;
- transfer of learning;
- metacognition and critical thinking;
- cognitive load;
- technology anxiety and technology self-efficacy in older adults;
- learned helplessness and help-seeking behavior where applicable;
- stress/threat effects on reasoning and decision-making;
- aging-related HCI and cognitive accessibility;
- mild cognitive impairment and dementia-aware interaction design;
- autonomy and supported decision-making;
- scam susceptibility, urgency, persuasion, and social engineering;
- measurement of scaffold dependence and task-specific learning progress.

Research findings should be translated into traceable product requirements and revisited as evidence changes.
