# Explainer: the Scam Trivia Showdown question bank

**What it is:** one JSON file, `src/backend/seed/trivia_questions.json`, with 30 original questions. It's the content for the game and the data the scoring tests will run against in Unit 5.

**Why JSON and not straight into the database?** A plain file is easy to read, easy to review in a pull request, and easy to fix a typo in. When the backend starts, a seed script loads it into the `trivia_questions` table. The file is the source of truth, and the database is a copy.

**How the questions are built:**
- Three categories that match the three lessons, so the game reinforces what the lessons teach.
- Every wrong choice is something a real person might actually do, not an obviously silly option. That's what makes it practice instead of a quiz you can't fail.
- The explanation always says why. If someone gets it wrong, they still leave knowing the safer move.

**How it's checked:** the pytest file `tests/backend/test_trivia_question_bank.py` runs ten checks. There have to be at least 30 questions across all three categories, every answer has to be one of its choices, IDs can't repeat, every explanation has to have real substance, and no phone numbers or email addresses can show up anywhere. Those last ones matter because seed data with a real number in it could send a learner to a stranger.

**If the instructor asks** "how do you know the content is accurate?": each answer lines up with the FTC's published consumer advice, and the questions are fictional on purpose so nothing in the app can point to a real person or company account.
