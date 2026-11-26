# Explainer: the trivia game data

**What it is:** three JSON files in `src/backend/seed/` that hold everything the trivia game needs.

- `game_board.json` is the board itself: six columns, five squares each, worth 200 to 1000. Five columns are nostalgia categories ('60s TV, '70s stars, the hits, the movies, things from around the house). The sixth is the scam awareness column.
- `trivia_questions.json` is the bank of 30 scam questions. The scam awareness column pulls five of them by ID, and the rest are there so later units can swap questions in.
- `scam_texts.json` holds the surprise scam texts. A few fun squares carry a `surprise_code`. Open one of those and you don't get a question, you get a text message that looks like it just landed on your phone. Block it, delete it or report it and you win. Tap the link or reply and you lose. Either way it explains what gave it away.

**Why mostly fun questions?** Because that's what keeps people playing. Questions about Mayberry and the Fonz are things people already know and enjoy, and they're relaxed when the scam text shows up, which is exactly how real scams catch people.

**Why the shows and stars are only names for now:** each square has an empty `media_url` so licensed clips or GIFs can be added later without changing the code.

**Why JSON and not straight into the database?** A plain file is easy to read, easy to review in a pull request, and easy to fix a typo in. A seed script loads them into the database. The files are the source of truth, and the database is a copy.

**How the scam questions are built:**
- Three categories that match the three lessons, so the game reinforces what the lessons teach.
- Every wrong choice is something a real person might actually do, not an obviously silly option. That's what makes it practice instead of a quiz you can't fail.
- The explanation always says why. If someone gets it wrong, they still leave knowing the safer move.

**How it's checked:** two pytest files check the data every time the tests run. `tests/backend/test_trivia_board.py` makes sure the board has six full columns, the scam column points at real questions, the surprise squares only hide in the fun columns, every scam text has clear win and lose moves, and every sender is a fake 555 number with a `.example` link. `tests/backend/test_trivia_question_bank.py` checks the question bank. There have to be at least 30 questions across all three categories, every answer has to be one of its choices, IDs can't repeat, every explanation has to have real substance, and no phone numbers or email addresses can show up anywhere. Those last ones matter because seed data with a real number in it could send a learner to a stranger.

**If the instructor asks** "how do you know the content is accurate?": each answer lines up with the FTC's published consumer advice, and the questions are fictional on purpose so nothing in the app can point to a real person or company account.
