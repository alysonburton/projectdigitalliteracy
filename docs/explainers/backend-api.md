# Explainer: the backend API

**What it does:** the backend is a small Python web server built with FastAPI. The React app asks it for things over HTTP, and it answers with JSON. Right now it answers three questions: are you alive (`/health`), what lessons are there (`/lessons`), and what's in this one (`/lessons/{id}`).

**Which files:** `src/backend/app/`. `main.py` starts the app, `routes/` holds the URLs, `lesson_service.py` does the lookups, and `schemas.py` defines exactly what goes back to the browser.

**How a request flows:**
1. The browser calls `GET /lessons/1`.
2. FastAPI checks the `1` is a whole number above zero. Anything else (`abc`, `-3`, a sneaky bit of SQL) gets a `422` and stops right there.
3. The route asks `lesson_service.get_lesson()` for lesson 1.
4. The service asks the database through SQLAlchemy, which sends the ID as a parameter, never pasted into the SQL text.
5. The result is squeezed through `LessonDetail` in `schemas.py`. That schema has no field for the correct answer or the reason behind it. The lesson text (`body_md`) doesn't carry them either: the seed script cuts each practice question out of the text and leaves a `<!-- practice:1 -->` marker where the interactive version goes.

**Why layers?** Routes only deal with the web, services only deal with logic, and the database code only deals with storage. When I add trivia scoring, it gets its own service and its own route, and I don't have to touch lessons at all.

**How it's tested:** `tests/backend/test_lessons_api.py` runs the real app against a throwaway database. Each test name starts with its ID from the requirements matrix, like `test_api_02_never_sends_the_answers`.

**If the instructor asks** "how do you stop people seeing the answers?": the answer and its reason stay on the server, in their own columns. The response schema leaves them out, the lesson text has the practice questions cut out, and tests check the raw response for "Correct answer", "Best move" and every rationale.
