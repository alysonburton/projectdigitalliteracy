# Project Digital Literacy

Project Digital Literacy is the canonical home for **Project Boomer**, a digital-literacy product being designed for people who may face elevated cognitive, accessibility, privacy, and scam-related risks.

## Current priority

From **2026-09-10 through 2026-10-29**, Project Boomer is the default development priority. Work outside Boomer requires Alyson's explicit reprioritization, except for an urgent security or data-integrity incident.

LifeOS is outside this repository and paused for the same period. Its only permitted work is MCP connection verification. Verification on 2026-09-10 found that the Site is live, but the platform returned `Sites MCP is not enabled for this Site owner`; no LifeOS refactor is authorized by this project.

## Ethical Hydra

Ethical Hydra is a provider-neutral way for multiple AI systems and humans to contribute without sharing chat histories or building a large orchestrator. Git is the source of truth. Models receive bounded, repository-grounded task packets and return reviewable diffs or advice.

Start here:

- [Ethical Hydra constitution](ETHICAL_HYDRA.md)
- [Binding agent rules](AGENTS.md)
- [Security policy](SECURITY.md)
- [Human and model workflow](docs/WORKFLOW.md)
- [Task packet template](.hydra/TASK_PACKET.md)
- [Handoff template](.hydra/HANDOFF.md)

## Validate

Requires Node.js 22 or newer.

```bash
node scripts/check-governance.mjs
```

This foundation intentionally contains no model router, agent runtime, or provider SDK. Add orchestration only after a measured need survives review.
