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
    board_categories ||--|{ board_clues : "has five"
    trivia_questions |o--o{ board_clues : "fills scam column"
    scam_texts |o--o{ board_clues : "hides behind"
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
    board_categories {
        int id PK
        text slug "e.g. tv-60s"
        text title "e.g. TV of the '60s"
        int position "column order on the board"
        bool is_scam_column
    }
    board_clues {
        int id PK
        int category_id FK
        int value "200 to 1000"
        text question
        json choices "4 options"
        text answer
        text explanation
        text trivia_code "set for scam column clues"
        text surprise_code "set if a scam text hides here"
        text media_url "optional, for licensed GIFs later"
    }
    scam_texts {
        int id PK
        text code "e.g. TXT-01"
        text sender "fictional 555 number"
        text body "the text message itself"
        json win_actions "Block sender, Delete, Report junk"
        json lose_actions "Tap the link, Reply"
        text explanation
        text media_url "optional"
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
        text item_type "scenario or clue"
        int item_id
        text result "correct, incorrect or skipped"
        datetime created_at
    }
```

| Table | What it holds | Notes |
| --- | --- | --- |
| `lessons` | The three lessons: impersonation, urgency and payment pressure, independent verification | Seeded from `curriculum/` |
| `scenarios` | Practice moments inside each lesson | Every scenario is fictional |
| `board_categories` | The six columns on the trivia board: five nostalgia categories plus the scam awareness column | Exactly one has `is_scam_column` set |
| `board_clues` | The 30 squares on the board, five per column, worth 200 to 1000 | Scam column clues point at a `trivia_questions` row through `trivia_code` |
| `scam_texts` | The surprise scam text messages hidden behind some nostalgia squares | Fictional 555-01xx senders and `.example` links only |
| `trivia_questions` | The scam question bank, 30 questions. The scam column draws from it, and later units can rotate in new ones | `answer` must be one of `choices` |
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
| `GET` | `/lessons/{id}` | One lesson with `body_md` and its `scenarios` (without `correct_choice`, so the answer isn't sitting in the page source). `body_md` holds two kinds of markers: `<!-- practice:N -->` where scenario N goes, and `<!-- illustration: alt text -->` where a picture goes |
| `POST` | `/lessons/{id}/scenarios/{scenario_id}/check` | Body `{ "choice" }`. Returns `{ "correct": bool, "correct_choice", "rationale" }`. The answer and the reason only leave the server after a pick. Saving progress with a `session_id` comes with the progress routes in Unit 5 |

### Trivia game

The game is a classic trivia board. Five columns are nostalgia categories people already know and love ('60s TV, '70s stars, the hits, the movies, things from around the house) and one column is scam awareness. A few of the nostalgia squares hide a surprise: instead of a trivia question, a realistic scam text pops up like it just landed on your phone. Blocking it, deleting it or reporting it as junk is a win. Tapping the link or replying is a loss. Either way, the game explains what gave the text away.

The fun questions are the point, not filler. They're what keep people playing, and they make the scam texts feel like real life: you're relaxed, enjoying yourself, and then a text shows up.

| Method | Path | Returns |
| --- | --- | --- |
| `GET` | `/trivia/board` | The six columns and their squares: `id`, `value`, `category`. No questions, answers or surprise flags, so nobody can spot the scam squares in the page source |
| `GET` | `/trivia/clues/{id}` | Opens a square. Returns `{ "kind": "question", "question", "choices", "media_url" }` or `{ "kind": "scam_text", "sender", "body", "actions" }` with all actions in a fixed order |
| `POST` | `/trivia/clues/{id}/answer` | Body `{ "session_id", "choice" }` for a question or `{ "session_id", "action" }` for a scam text. Returns `{ "correct", "explanation", "points_awarded" }` |
| `GET` | `/trivia/score/{session_id}` | `{ "score", "answered", "correct" }`, worked out by `trivia_game` from the `progress` table |

Scoring is deterministic: the same answers always give the same score. A right answer earns the square's value. A wrong answer earns nothing and never takes points away, because losing points for trying is a fast way to make someone quit. A scam text is worth the value of the square it was hiding behind. That's what makes it testable.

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
| `PUT` | `/admin/board/clues/{id}` | Update a board square, including its optional media link |

Without a valid token these return `401`. There's no admin screen in the capstone; I edit content through these routes or the seed files.

### Health

| Method | Path | Returns |
| --- | --- | --- |
| `GET` | `/health` | `{ "status": "ok", "database": "ok" }`, used in the Unit 4 demo to show the database connection is live |
