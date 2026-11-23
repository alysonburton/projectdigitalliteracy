# Explainer: how the pieces fit together

**What it is:** PDL is a classic three-layer web app. The browser shows things, the server decides things, and the database remembers things. The diagram is in `design/architecture/pdl-architecture.png`.

**Following one click:** say someone opens Lesson 1.
1. The React app asks the server for it: `GET /lessons/1`.
2. FastAPI checks the request is well formed (Pydantic does this automatically) and hands it to `lesson_service`.
3. `lesson_service` asks the database for the lesson and its practice scenarios through SQLAlchemy, which keeps the query parameterized so nobody can sneak SQL in.
4. SQLite returns the rows, the service turns them into JSON, and React draws the page.

The answers to the practice scenarios are deliberately left out of that response. The browser sends the learner's choice back to the server, and the server says whether it was right. So peeking at the page source doesn't give the answers away.

**The chat helper is the one part that talks to the outside world.** It takes the learner's question, looks up the relevant lesson text, and sends only that to OpenAI with instructions to stay inside it. Three guardrails sit around it:
- Questions about real passwords, codes, transfers or account access get a fixed safety answer, and the AI never sees them.
- If OpenAI is down or the credits run out, it switches to prewritten answers.
- Nothing anyone types gets saved.

**Why SQLite?** It's a single file with no server to run, which is plenty for three lessons, 30-odd questions and anonymous progress. If PDL grows past the capstone, SQLAlchemy means switching to Postgres is mostly a connection-string change.

**Why no accounts?** Fewer things to protect. A learner is a random ID, so even if the database leaked there'd be nothing personal in it.

**If the instructor asks** "where would an attacker go first?": the chat endpoint, because it's the only place free text reaches an outside service. That's why it has the most guardrails, a rate limit, and its own 20-prompt adversarial test set.
