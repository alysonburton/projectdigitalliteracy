# src

All of the app's running code lives here, split into the two halves that talk to each other over HTTP.

- `backend/` is the FastAPI server. It owns the SQLite database, the lesson and trivia logic, and the chatbot service. Nothing in the browser touches the database directly.
- `frontend/` is the React + Vite app people actually see: the lessons, Scam Trivia Showdown, and the chat helper.

Each half has its own README with setup steps once there's code in it.
