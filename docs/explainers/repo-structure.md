# Explainer: how the repo is organized

**What it does:** the folder layout keeps four kinds of work apart, so nobody (me included) has to hunt for anything. Those four are the running app, the proof that it works, the thinking behind it, and the design.

**Where things live:**
- `src/` is the app itself. `src/backend/` is the Python server that owns the database, and `src/frontend/` is the React app people see. They only talk to each other through the API, which is the point: the browser never reaches into the database directly.
- `tests/` holds the evidence. If a report says something works, there should be a test here that shows it.
- `docs/` holds the reasoning. `capstone/` maps every requirement to a test, `product/` says what PDL is supposed to be, `process/` records decisions and how branches work, and `explainers/` (this folder) explains each piece in plain English.
- `design/` holds the architecture diagram, wireframes and the clickable lesson 1 prototypes.
- `curriculum/` holds the lesson scripts, written before any code so the content drives the app and not the other way around.

**How work flows through it:** a lesson starts as a script in `curriculum/`, becomes seed data in `src/backend/`, gets served by the API, shows up on screen through `src/frontend/`, and gets checked by `tests/`.

**If the instructor asks** "why split frontend and backend instead of one app?": separating them means the database and the chatbot key stay on the server, input gets validated in one place, and I can test the API on its own without a browser.
