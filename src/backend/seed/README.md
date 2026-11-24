# Seed data

Everything in this folder gets loaded into SQLite when the database is built. All of it is made up. There are no real people, phone numbers, emails, accounts or victim stories, and there never will be.

## trivia_questions.json

The Scam Trivia Showdown question bank: 30 questions, 10 per category.

| Category | What it covers |
| --- | --- |
| `impersonation` | Someone pretending to be family, a bank, a government agency, a boss, tech support or a friend |
| `urgency` | Deadlines, threats, prizes and the payment methods scammers push (gift cards, wires, payment apps, crypto) |
| `verification` | What to do instead: pause, find a number you already trust, never share one-time codes, report fast |

Each question has an `id`, `category`, `question`, 3 or 4 `choices`, the `answer` (always one of the choices), an `explanation` and `points`.

**How I wrote them:** every answer had to be something I could back up with the FTC's consumer advice at consumer.ftc.gov (scam types, payment red flags, and how to report at ReportFraud.ftc.gov). The explanations say *why* the safer move works, because the goal is judgment, not memorizing scams. And none of them make fun of the person who almost fell for it.

`tests/backend/test_trivia_question_bank.py` checks the file every time the tests run.
