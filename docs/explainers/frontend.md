# Explainer: the lesson page

**What it is:** the part of PDL people actually see. It's a React app, built with Vite, that asks the FastAPI backend for lessons and shows them. The menu has the lessons, the trivia game and Ask Porter. The first version of the screenshot privacy step, with practice screenshots, is still at `#/redact`.

**How one lesson gets on screen:**
1. Someone clicks "Lesson 1" on the list. The address changes to `#/lessons/1`.
2. `useHashRoute.js` notices and tells `App.jsx` to show the lesson screen.
3. `LessonPage.jsx` calls `getLesson(1)` in `api.js`, which fetches `GET /lessons/1` from the backend.
4. The backend sends the lesson text as Markdown, plus the practice questions without their answers.
5. `splitLesson.js` cuts the text wherever there's a `<!-- practice:N -->` or `<!-- illustration: ... -->` marker. Text pieces go through `react-markdown`, practice markers become a `Practice` card, and picture markers become the matching Porter card for that step (`Illustration.jsx`).

**How a practice question works:** the browser never has the right answer. When someone picks a choice and presses "Check my answer," `Practice.jsx` sends just that choice to `POST /lessons/1/scenarios/{id}/check`. The server says whether it was right, which choice was the safer move, and why. The card shows that, marks it with the words "Best answer" (so it never depends on color alone), and offers "Try this one again." Nothing is timed.

**Why no routing library?** A handful of screens don't need one. A few lines that read the part of the address after `#` do the job, the back button works, and there's one less dependency to explain.

**Accessibility, built in from the start:**
- Everything works with a keyboard. Practice choices are real radio buttons, so arrow keys move between them, and every control has a thick visible focus ring.
- A "Skip to the lesson" link is the first thing a keyboard user reaches.
- When the screen changes, focus moves to the new content, like a normal page load, so screen reader users know something happened.
- Results are read out loud through a polite live region, and loading and error messages use `role="status"` and `role="alert"`.
- Text is 18px by default, the "Larger text" button in the menu bumps it to 22px, and everything is set in rem, so it grows with the browser's text setting. At 200% zoom the page reflows to one column with no sideways scrolling.
- There are no moving parts, so there's nothing to turn off for people who are bothered by motion. The colors and textures step aside when someone uses their device's high contrast mode.

**The look:** the Night palette. Everything looks cut from the same felt: the page, the cards, the buttons, the trivia board and its cover pictures. The felt is Porter's own. `public/felt.webp` is a small repeating swatch made from his artwork, and it's see-through, so the same swatch works on every color (`--felt` in `styles.css`). It's faint enough that text stays easy to read, and it turns off in high contrast mode. The one thing that isn't felt is the surprise text in trivia, because that's supposed to look like a real phone. Porter, in his indigo top hat, walks people through Stop, Check and Verify. Peach is the main accent, and each trivia category has its own color and cover picture. Atkinson Hyperlegible is the font because it was designed for low-vision readers.

**Where the address of the API comes from:** `VITE_API_URL` in `src/frontend/.env`, which defaults to `http://localhost:8000`. The backend only accepts browser requests from `http://localhost:5173`, the dev server.

**If the instructor asks** "how do you stop people from just reading the answers in the page source?": the answers aren't in the page at all. The server only sends the answer and the reason after a choice has been made, and the tests in `tests/backend/test_lessons_api.py` check that the lesson response never contains them.

**The trivia board, "The Throwback Round":** `TriviaBoard.jsx` calls `GET /trivia/board` and lays out the six columns and what each square is worth. The server only sends column names and values. The questions, the answers and which squares hide a scam text never reach the browser ahead of time. Picking a square opens it in a `<dialog>`, which keeps the keyboard inside until it's closed. A regular square shows a question. A surprise square shows `IncomingMessage.jsx`, a pretend text conversation. Tapping the link, replying, or using the menu to block, delete or report all count as the move, and nothing real opens or gets sent. When the dialog closes, focus lands on the next square that hasn't been played, so nobody using a keyboard has to start over from the top of the page. On a small screen or at 200% zoom the columns wrap into rows of two or three.

**Ask Porter:** `AskPorter.jsx` is the chat screen. It asks the server whether Porter is connected (`GET /help/status`). Until he is, the page says replies are off, and the Send button stays off too, so nothing anyone types goes anywhere. A notice at the top says Porter is an AI and where messages go, before anyone types a word. When a reply comes back with a lesson number, the lesson is linked under it. "Add a screenshot" opens `ScreenshotReview.jsx`, where the learner checks what's covered before Porter gets a copy. How Porter himself works is in `ask-porter.md`, and the covering is in `screenshot-redaction.md`.
