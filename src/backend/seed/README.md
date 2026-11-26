# Seed data

Everything in this folder gets loaded into SQLite when the database is built. All of it is made up. There are no real people, phone numbers, emails, accounts or victim stories, and there never will be.

## game_board.json

The trivia board: five nostalgia columns and one scam awareness column, five squares each, worth 200 to 1000. Fun squares have a question, four choices, the answer, an explanation and an empty `media_url` for licensed clips later. Scam awareness squares just point at a question in `trivia_questions.json` by its ID. A fun square with a `surprise_code` opens a scam text instead of its question.

## scam_texts.json

The surprise scam texts. Each one has a fake sender from the 555-01xx range that's reserved for fiction, the message, which actions win (block, delete, report junk), which lose (tap the link, reply), and an explanation of the red flags. Links only use `.example` addresses, which can't belong to anyone.

## trivia_questions.json

The scam question bank: 30 questions, 10 per category.

| Category | What it covers |
| --- | --- |
| `impersonation` | Someone pretending to be family, a bank, a government agency, a boss, tech support or a friend |
| `urgency` | Deadlines, threats, prizes and the payment methods scammers push (gift cards, wires, payment apps, crypto) |
| `verification` | What to do instead: pause, find a number you already trust, never share one-time codes, report fast |

Each question has an `id`, `category`, `question`, 3 or 4 `choices`, the `answer` (always one of the choices), an `explanation` and `points`.

**How I wrote them:** every answer had to be something I could back up with the FTC's consumer advice at consumer.ftc.gov (scam types, payment red flags, and how to report at ReportFraud.ftc.gov). The explanations say *why* the safer move works, because the goal is judgment, not memorizing scams. And none of them make fun of the person who almost fell for it.

`tests/backend/test_trivia_board.py` and `tests/backend/test_trivia_question_bank.py` check these files every time the tests run.
