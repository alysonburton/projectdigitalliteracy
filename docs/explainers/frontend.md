# Explainer: the lesson page

**What it is:** the part of PDL people actually see. It's a React app, built with Vite, that asks the FastAPI backend for lessons and shows them. Right now it has three screens: the list of lessons, one lesson with its practice questions, and the trivia board.

**How one lesson gets on screen:**
1. Someone clicks "Lesson 1" on the list. The address changes to `#/lessons/1`.
2. `useHashRoute.js` notices and tells `App.jsx` to show the lesson screen.
3. `LessonPage.jsx` calls `getLesson(1)` in `api.js`, which fetches `GET /lessons/1` from the backend.
4. The backend sends the lesson text as Markdown, plus the practice questions without their answers.
5. `splitLesson.js` cuts the text wherever there's a `<!-- practice:N -->` or `<!-- illustration: ... -->` marker. Text pieces go through `react-markdown`, practice markers become a `Practice` card, and picture markers become a placeholder that shows the alt text.

**How a practice question works:** the browser never has the right answer. When someone picks a choice and presses "Check my answer," `Practice.jsx` sends just that choice to `POST /lessons/1/scenarios/{id}/check`. The server says whether it was right, which choice was the safer move, and why. The card shows that, marks the safer choice with a check and the words "safer move" (so it never depends on color alone), and offers "Try this one again." Nothing is timed.

**Why no routing library?** Two screens don't need one. A few lines that read the part of the address after `#` do the job, the back button works, and there's one less dependency to explain.

**Accessibility, built in from the start:**
- Everything works with a keyboard. Practice choices are real radio buttons, so arrow keys move between them, and every control has a thick visible focus ring.
- A "Skip to the lesson" link is the first thing a keyboard user reaches.
- When the screen changes, focus moves to the new content, like a normal page load, so screen reader users know something happened.
- Results are read out loud through a polite live region, and loading and error messages use `role="status"` and `role="alert"`.
- Text is 20px by default and set in rem, so it grows with the browser's text setting. At 200% zoom the page reflows to one column with no sideways scrolling.
- Night mode follows the device setting (`prefers-color-scheme`), and motion is turned off for anyone who asks their device for reduced motion.

**The look:** the Felt Board style. Lessons sit on a sheet pinned to a soft slate felt board. Section names are cut mustard patches with stitched edges, and practice questions are peach felt cards. Atkinson Hyperlegible is the reading font because it was designed for low-vision readers, and Chango is only used for short headings. Tomato is saved for buttons. Night mode swaps the board to deep indigo instead of flat black.

**Where the address of the API comes from:** `VITE_API_URL` in `src/frontend/.env`, which defaults to `http://localhost:8000`. The backend only accepts browser requests from `http://localhost:5173`, the dev server.

**If the instructor asks** "how do you stop people from just reading the answers in the page source?": the answers aren't in the page at all. The server only sends the answer and the reason after a choice has been made, and the tests in `tests/backend/test_lessons_api.py` check that the lesson response never contains them.

**The trivia board (read-only for now):** `TriviaBoard.jsx` calls `GET /trivia/board` and lays out the six columns and what each square is worth. The server only sends column names and values. The questions, the answers and which squares hide a scam text never reach the browser, so nobody can find them by looking at the page. On a full-size screen the six columns sit side by side, and on a small screen or at 200% zoom they wrap into rows of two or three. Picking squares and keeping score come with the game in the next milestone.
