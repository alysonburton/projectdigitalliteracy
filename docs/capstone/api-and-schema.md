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
| `lessons` | The three lessons: Stop, Check, Verify; twelve red flags; the psychology of scams | Seeded from `curriculum/` |
| `scenarios` | Practice moments inside each lesson | Every scenario is fictional |
| `board_categories` | The six columns on the trivia board: five nostalgia categories plus the scam awareness column | Exactly one has `is_scam_column` set |
| `board_clues` | The 30 squares on the board, five per column, worth 200 to 1000. Each one is a full question with four choices, the answer and an explanation | 25 are just for fun, 5 are in the scam awareness column |
| `scam_texts` | The surprise scam text messages hidden behind some nostalgia squares | Fictional 555-01xx senders and `.example` links only |
| `sessions` | One row per anonymous visitor | Created on first visit, no cookies beyond the ID |
| `progress` | What a session answered and whether it was right | Used for the score and "pick up where you left off" |

`progress.item_id` points at a scenario or a board square depending on `item_type`. I kept it as one table instead of two because it's simpler to query and nothing else depends on the split.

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
| `GET` | `/trivia/board` | The six columns in order, each with `id`, `slug`, `title`, `position` and its `squares` (`id` and `value` only). No questions, answers or surprise flags, so nobody can spot the scam squares in the page source |
| `GET` | `/trivia/clues/{id}` | Opens a square. Returns `{ "id", "value", "kind": "question", "question", "choices" }` or `{ "id", "value", "kind": "scam_text", "sender", "body", "actions" }`, with the phone actions always in the same order so they don't hint at the answer. Still no answer |
| `POST` | `/trivia/clues/{id}/answer` | Body `{ "choice" }` for a question or `{ "action" }` for a scam text, never both. Returns `{ "correct", "points_awarded", "answer", "explanation" }`. A right answer or a safe move (block, delete, report) earns the square's value; anything else earns 0. Nothing takes points away. 404 for an unknown square, 422 for a pick that isn't on the card |

For the capstone prototype the score lives only in the browser, so the server keeps nothing about who is playing. A saved score per anonymous session is future work.

Scoring is deterministic: the same answers always give the same score. A right answer earns the square's value. A wrong answer earns nothing and never takes points away, because losing points for trying is a fast way to make someone quit. A scam text is worth the value of the square it was hiding behind. That's what makes it testable.

### Progress

| Method | Path | Returns |
| --- | --- | --- |
| `POST` | `/sessions` | Creates an anonymous session and returns `{ "session_id" }` |
| `GET` | `/progress/{session_id}` | Which lessons and questions this session has finished |

### Chat helper

This is Ask Porter. He's off by default. He only turns on with `PDL_HELP_ENABLED=yes` and an OpenAI key in `.env`, and he only answers requests from the computer running the app.

| Method | Path | Returns |
| --- | --- | --- |
| `GET` | `/help/status` | `{ "available": true or false }` |
| `POST` | `/help/chat` | Body `{ "messages": [{ "role", "content", "image" }] }`, up to 10 messages of 2,000 characters. `image` is optional: one covered screenshot per request, as a PNG data URL under 8 MB. Returns `{ "reply", "lesson_id": 1, 2, 3 or null, "source": "ai" \| "refused" \| "fallback" }`. 503 when Porter is off, 429 after 30 messages in 10 minutes |

Porter gets the text of all three lessons with every question and bases his scam advice on them. He picks the lesson that fits best, or none. He sticks to scams and everyday online safety, and sends anything else back with a friendly line.

Before a question goes to OpenAI, the server takes out card numbers, ID numbers, and anything that looks like a password or sign-in code. It can't catch everything, so the screen also asks people to leave those out.

A screenshot gets covered in the browser before the server ever sees it. The server checks that it's really a PNG and drops anything else tucked into the file. `screenshot-redaction.md` in the explainers has the whole route.

If OpenAI is down, slow, out of credit or sends back something unusable, `source` is `fallback` and the reply is a prewritten answer that links Lesson 1. If the AI itself declines, `source` is `refused` and the reply is a short prewritten one.

The message count covers the whole app, not each session, because Porter only runs on one computer for now. A count per session has to come before anyone else uses him.

### Admin (needs `Authorization: Bearer <ADMIN_TOKEN>`)

| Method | Path | Does |
| --- | --- | --- |
| `PUT` | `/admin/lessons/{id}` | Update a lesson's text |
| `PUT` | `/admin/board/clues/{id}` | Update a board square, including its optional media link |

Without a valid token these return `401`. There's no admin screen in the capstone; I edit content through these routes or the seed files.

### Health

| Method | Path | Returns |
| --- | --- | --- |
| `GET` | `/health` | `{ "status": "ok", "database": "ok" }`, used in the Unit 4 demo to show the database connection is live |
