# Explainer: the trivia game data

**What the game is:** a classic trivia board. Six columns, five squares each, worth 200 to 1000. Five of the columns are just for fun: '60s TV, '70s stars, the hits of the '60s and '70s, the movies, and things from around the house. The sixth column is scam awareness. That's 30 questions, and 25 of them have nothing to do with scams on purpose.

**Why it's mostly fun questions:** the fun is what keeps people playing. Questions about Mayberry, the Fonz and Etch A Sketch are things people already know and love, so they feel good about getting them right and they want to keep going. A game that's all scam questions would feel like homework.

**Where the scams come in:** a few of the fun squares are secretly surprise squares. Pick one and instead of a question, a scam text pops up on a phone screen like it just came in. It's supposed to be a little jarring, because that's how a real scam text feels. Block the sender, delete it or report it as junk and you win. Tap the link or reply and you lose. Either way, the game shows what gave the text away. Since you're relaxed and having fun when it shows up, it's about as close to real life as practice gets.

**The files:**
- `src/backend/seed/game_board.json` is the whole board: the six columns and all 30 questions, each with four choices, the answer and an explanation. A square with a `surprise_code` is one of the surprise squares.
- `src/backend/seed/scam_texts.json` holds the surprise scam texts: who it looks like it's from (always a fake 555 number), the message, which moves win, which lose, and what gave it away.

**Why the shows and stars are only names for now:** every square has an empty `media_url`. Once the clips and GIFs are licensed, they go in there without changing any code.

**Why JSON and not straight into the database?** A plain file is easy to read, easy to review in a pull request, and easy to fix a typo in. A seed script loads both files into the database. The files are the source of truth, and the database is a copy.

**How it's checked:** `tests/backend/test_trivia_board.py` runs every time the tests run. It makes sure the board has six full columns of five, all 30 questions are complete and not repeated, every answer is one of its choices, the right answers are spread across all four spots and aren't always the longest choice, the surprise squares only hide in the fun columns, every scam text has clear win and lose moves, and nothing in the data is a real phone number, email or link.

**If the instructor asks** "how do you know the content is accurate?": the scam awareness questions and the scam texts line up with the FTC's consumer advice, and the trivia answers are well-known facts about shows, songs and movies. Everything scam-related is fictional on purpose, so nothing in the game can point to a real person or company.

**How playing works (Unit 6):** pick a square and the browser asks the server to open it (`GET /trivia/clues/{id}`). It gets back the question and its four choices, or the scam text and the phone buttons, but never the answer. The learner's pick goes back to the server (`POST /trivia/clues/{id}/answer`), which checks it and sends back whether it was right, the points, the answer and the explanation. A right answer or a safe move earns the square's value. A wrong answer or an unsafe move earns nothing, and nothing ever takes points away. The score only lives on the page, so nothing about the player is saved. `tests/backend/test_trivia_play.py` checks all of that for every one of the 30 squares.
