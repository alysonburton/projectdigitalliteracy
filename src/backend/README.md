# Backend

FastAPI + SQLite. This is where lessons, trivia questions and anonymous progress get stored and served.

Planned pieces:
- `lesson_service`: reads lessons and their practice scenarios from the database
- `trivia_game`: the trivia board, the surprise scam texts and the scoring rules
- `chat_helper`: the bounded chatbot, which only answers from reviewed lesson content
- `seed/`: fictional seed data. No real people, numbers or accounts, ever.

From the repo root, with Python 3.11 or newer:

```bash
cp .env.example .env                      # then set ADMIN_TOKEN to something long
cd src/backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python -m app.seed                        # builds pdl.sqlite3 from curriculum/ and seed/
uvicorn app.main:app --reload
```

Then open:
- http://localhost:8000/health to see `{"status": "ok", "database": "ok"}`, which proves the database connection is live
- http://localhost:8000/lessons for the lesson list
- http://localhost:8000/docs for FastAPI's built-in page where you can try every endpoint

## Run the tests

From the repo root: `python -m pytest tests/backend`

## What's where

| File | Job |
| --- | --- |
| `app/main.py` | Creates the app and plugs in the routes |
| `app/config.py` | Reads settings from `.env` |
| `app/database.py` | The SQLite connection and a session per request |
| `app/models.py` | The five tables |
| `app/schemas.py` | The exact shape of every response (no answers in lesson responses) |
| `app/lesson_service.py` | Lesson lookups |
| `app/routes/` | The URLs: `/health`, `/lessons`, `/lessons/{id}` |
| `app/seed.py` | Rebuilds the database from `curriculum/` and `seed/` |
| `seed/` | Fictional seed data, starting with the trivia bank |

Still to come: trivia scoring (`scam_trivia`), anonymous progress, the chat helper and the admin routes.
