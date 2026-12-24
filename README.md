# Project Digital Literacy

Scammers count on one thing: that you'll act before you think. Project Digital Literacy (PDL) is a web app that gives people a safe place to practice the opposite. It's built for older adults and for anyone who doesn't feel confident online, and it teaches one habit that works no matter what the scam looks like: **Stop, Check, Verify.**

This repo is also my MSIT 5910 capstone at the University of the People. The full PDL product will be bigger. The capstone version is deliberately small enough to build well in eight weeks.

## What's in the capstone version

- **Three short lessons:** impersonation, urgency and payment pressure, and independent verification. Each one has practice scenarios with explanations, because getting the answer right matters less than knowing *why* it's right.
- **A trivia game:** a classic trivia board full of things people already love, like '60s TV, '70s stars, the music and the movies, plus one column on scams. Hidden in the fun categories are surprise squares that suddenly turn into a realistic scam text on a phone screen. Block it and you win; tap the link and you lose. Untimed, keyboard friendly, and it always explains the answer.
- **A bounded chat helper:** it answers questions using only the reviewed lesson content. It won't touch anything about real passwords, money transfers or account access, and it tells you up front that it's an AI and can be wrong.
- **A small backend:** FastAPI and SQLite hold the lessons, the questions and anonymous progress.

What it doesn't do: no accounts, no payments, no real personal data, and no judging whether a real message you got is a scam. If you're worried about a real message, contact the company or person through a number or website you already trust.

## How it's built

| Piece | Tool | Why |
| --- | --- | --- |
| Interface | React + Vite | Components for lessons, game and chat; easy to keep accessible |
| API | Python + FastAPI | Typed endpoints and built-in input validation |
| Database | SQLite | One file, no server to manage, plenty for this content |
| Chat helper | OpenAI API | Explains warning signs from the lesson content, with a hard spend limit and a fallback when it's unavailable |
| Tests | pytest, Playwright, axe-core | API, scoring, browser and accessibility checks |
| CI | GitHub Actions | Runs the tests on every pull request |

There's an architecture diagram in `design/architecture/`.

## Repo map

```
src/backend/     FastAPI app, database, seed data, chat helper
src/frontend/    React + Vite app
tests/           pytest and Playwright tests
docs/capstone/   requirements matrix, schema, test reports, metrics
docs/product/    MVP spec and learning philosophy
docs/process/    project decisions and branching guide
docs/explainers/ plain-English notes on each part of the code
design/          architecture, wireframes, prototypes
curriculum/      lesson scripts
```

## Running it

You need Python 3.11 or newer and Node 20 or newer. On a Mac, check with `python3 --version` first, because the one that comes with macOS is often older. Use two terminals.

**1. The backend** (from the repo root):

```bash
cp .env.example .env          # then set ADMIN_TOKEN to something long
cd src/backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python -m app.seed            # builds the database from curriculum/ and seed/
uvicorn app.main:app --reload
```

**2. The frontend** (from the repo root):

```bash
cd src/frontend
npm install
npm run dev
```

Open http://localhost:5173 for the app (use `localhost`, not `127.0.0.1`, because the API only accepts requests from that address), or http://localhost:8000/docs to try the API by itself.

## Running the tests

From the repo root: `python -m pytest tests/backend`.

GitHub Actions runs the same tests, plus a frontend build, on every pull request into `develop` or `main` (see `.github/workflows/ci.yml`). The browser and accessibility tests join it in a later milestone.

## Accessibility promise

Every flow works with a keyboard alone, keeps a visible focus ring, holds up at 200% zoom and meets WCAG 2.2 AA contrast. Nothing is timed. If something here fails that bar, it's a bug.

## Privacy

Learners are anonymous. The app never asks for names, emails, account numbers or passwords, and every scam example in it is made up. Secrets live in a `.env` file that never gets committed.

## How I built this

I planned and directed this project and reviewed every change. I used AI assistants (Claude and ChatGPT) to help draft code, docs and artwork, within my course's AI-use policy. The notes in `docs/explainers/` are how I make sure I can explain every piece myself.
