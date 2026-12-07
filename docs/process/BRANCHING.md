# How branches and releases work here

I'm one developer, but I still work like a team would, because it keeps `main` safe and makes the history easy to follow.

## The three kinds of branches

- **`main`** is the stable version. It only changes at a milestone, when `develop` has been tested and is ready to show. Nothing gets pushed to it directly.
- **`develop`** is where finished features come together. It should always run.
- **`feature/<plain-name>`** is where the actual work happens, one feature per branch. For example `feature/lesson-api`, `feature/trivia-scoring` or `feature/chat-guardrails`.

## How a change moves

1. Branch off `develop`: `git checkout -b feature/lesson-api develop`
2. Make small commits. Each one does one thing and says what changed and why, like `Add lesson endpoint returning content from SQLite`.
3. Open a pull request into `develop`. CI runs the tests. If they pass and the change makes sense on a second read, merge it.
4. At each milestone, open a pull request from `develop` into `main`, merge it, and tag the release.

## Releases

Each graded milestone gets a tag and a GitHub release, so anyone can check out exactly what I demoed.

| Tag | Milestone | What it proves |
| --- | --- | --- |
| `v0.1.0` | Unit 4 | One lesson goes from SQLite through FastAPI into React, and CI runs |
| `v0.2.0` | Unit 5 | Trivia scoring works, with tests passing in CI |
| `v0.3.0` | Unit 6 | Lessons, game, chat helper, API and database all work together |
| `v0.4.0` | Unit 7 | Full test suite: functional, regression, accessibility, privacy and security |
| `v1.0.0` | Unit 8 | Final release, reproducible from the README |

Version numbers follow semantic versioning. Anything before 1.0.0 means "still being built."

## Why bother

If a feature breaks something, it breaks on its own branch, not in the version I'm about to demo. And every release tag is a snapshot I can go back to if a later change goes sideways.
