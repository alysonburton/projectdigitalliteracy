# Explainer: the database

**What it is:** one SQLite file, `pdl.sqlite3`, with eight tables: `lessons` and `scenarios` for the lessons, `board_categories`, `board_clues`, `scam_texts` and `trivia_questions` for the trivia game, and `sessions` and `progress` for anonymous progress. The full layout is in `docs/capstone/api-and-schema.md`.

**Where it comes from:** nobody types content into the database by hand. `python -m app.seed` reads Lesson 1 straight from `curriculum/lesson-01-stop-check-verify.md` and the trivia game from the three JSON files in `src/backend/seed/` (the board, the scam texts and the question bank), then builds every table fresh. The files in git are the source of truth, and the database is a copy I can throw away and rebuild any time.

**How the lesson gets in:** the seed script finds every multiple-choice block in the lesson script (a question, a list of choices, then "Best move" or "Correct answer" and the reason) and turns each one into a row in `scenarios`. If an answer doesn't match one of its choices, seeding stops with an error instead of loading a broken question. It then cuts that block out of the lesson text and leaves a marker in its place, so the answer isn't sitting in the text the browser gets. The scripts tend to put the safe move second, so the seed also rotates the right answer through first, second and third place. The order is fixed, so every run gives the same result. It also cuts off the illustrator notes at the bottom of the script, since learners don't need those.

**How the app talks to it:** through SQLAlchemy. `database.py` opens one session per request and always closes it. Queries are built with SQLAlchemy's `select()`, so values are passed as parameters and can't be turned into SQL injection.

**What's not in it:** names, emails, real phone numbers, passwords or anything typed into the chat helper. A learner is a random ID.

**If the instructor asks** "why SQLite and not a real database server?": for three lessons and one trivia board, a single file is simpler, faster to set up and easier to demo. SQLAlchemy means moving to Postgres later is mostly a change to `DATABASE_URL`.
