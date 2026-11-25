# API and database schema

This is the contract between the React app and the FastAPI server, and the shape of the SQLite database behind it. If the code and this page ever disagree, one of them is wrong and gets fixed in the same pull request.

## Ground rules

- **No personal data.** There are no names, emails, phone numbers, account numbers or passwords anywhere in the schema. A learner is a random session ID and nothing else.
- **Every request is validated** with a Pydantic model before it touches a service. Anything that doesn't fit the model gets a `422` and never reaches the database.
- **Queries are parameterized** through SQLAlchemy. No SQL is ever built by gluing strings together.
- **Learner routes are read-only**, except for saving anonymous progress and asking the chat helper a question.
- **Content-editing routes need an admin token**, which lives in `.env` and never in git.

## Database

```mermaid
erDiagram
    lessons ||--o{ scenarios : "has practice"
    sessions ||--o{ progress : "records"
    lessons {
        int id PK
        text slug "e.g. impersonation"
        text title
        text summary
        text body_md "lesson text in Markdown"
        int position "order in the course"
    }
    scenarios {
        int id PK
        int lesson_id FK
        text prompt "the fake text, email or call"
        json choices "3 or 4 options"
        text correct_choice
        text rationale "why it's the safer move"
    }
    trivia_questions {
        int id PK
        text code "e.g. IMP-01, from the seed file"
        text category "impersonation, urgency, verification"
        text question
        json choices
        text answer
        text explanation
        int points
    }
    sessions {
        text id PK "random UUID, no personal data"
        datetime created_at
    }
    progress {
        int id PK
        text session_id FK
        text item_type "scenario or trivia"
        int item_id
        text result "correct, incorrect or skipped"
        datetime created_at
    }
```

| Table | What it holds | Notes |
| --- | --- | --- |
| `lessons` | The three lessons: impersonation, urgency and payment pressure, independent verification | Seeded from `curriculum/` |
| `scenarios` | Practice moments inside each lesson | Every scenario is fictional |
| `trivia_questions` | The Scam Trivia Showdown question bank, 30+ questions | `answer` must be one of `choices` |
| `sessions` | One row per anonymous visitor | Created on first visit, no cookies beyond the ID |
| `progress` | What a session answered and whether it was right | Used for the score and "pick up where you left off" |

`progress.item_id` points at a scenario or a trivia question depending on `item_type`. I kept it as one table instead of two because it's simpler to query and nothing else depends on the split.

There's deliberately no table for chat messages. The chat helper doesn't store what people type.

## Endpoints

All responses are JSON. Errors use FastAPI's standard shape: `{"detail": "..."}`.

### Lessons

| Method | Path | Returns |
| --- | --- | --- |
| `GET` | `/lessons` | List of lessons: `id`, `slug`, `title`, `summary`, `position` |
| `GET` | `/lessons/{id}` | One lesson with `body_md` and its `scenarios` (without `correct_choice`, so the answer isn't sitting in the page source) |
| `POST` | `/lessons/{id}/scenarios/{scenario_id}/check` | Body `{ "session_id", "choice" }`. Returns `{ "correct": bool, "rationale": "..." }` and saves progress |

### Scam Trivia Showdown

| Method | Path | Returns |
| --- | --- | --- |
| `GET` | `/trivia/questions?category=` | Questions without answers, grouped by category |
| `POST` | `/trivia/answer` | Body `{ "session_id", "question_id", "choice" }`. Returns `{ "correct", "explanation", "points_awarded" }` |
| `GET` | `/trivia/score/{session_id}` | `{ "score", "answered", "correct" }`, worked out by `scam_trivia` from the `progress` table |

Scoring is deterministic: the same answers always give the same score. That's what makes it testable.

### Progress

| Method | Path | Returns |
| --- | --- | --- |
| `POST` | `/sessions` | Creates an anonymous session and returns `{ "session_id" }` |
| `GET` | `/progress/{session_id}` | Which lessons and questions this session has finished |

### Chat helper

| Method | Path | Returns |
| --- | --- | --- |
| `POST` | `/chat` | Body `{ "session_id", "message" }` (max 500 characters). Returns `{ "reply", "source": "ai" \| "fallback", "lesson_refs": [...] }` |

Rate limited per session. The helper only answers from lesson content. If a message asks about real passwords, codes, money transfers or account access, it gives a fixed safety answer instead of calling the AI at all. If OpenAI is down or out of credit, `source` comes back as `fallback` with a prewritten answer.

### Admin (needs `Authorization: Bearer <ADMIN_TOKEN>`)

| Method | Path | Does |
| --- | --- | --- |
| `PUT` | `/admin/lessons/{id}` | Update a lesson's text |
| `PUT` | `/admin/trivia/{id}` | Update a trivia question |

Without a valid token these return `401`. There's no admin screen in the capstone; I edit content through these routes or the seed files.

### Health

| Method | Path | Returns |
| --- | --- | --- |
| `GET` | `/health` | `{ "status": "ok", "database": "ok" }`, used in the Unit 4 demo to show the database connection is live |
