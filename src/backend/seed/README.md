# Seed data

Everything in this folder gets loaded into SQLite when the database is built. All of it is made up. There are no real people, phone numbers, emails, accounts or victim stories, and there never will be.

## game_board.json

The trivia board: six columns, five squares each, worth 200 to 1000. Five columns are fun nostalgia categories and one is scam awareness, so 25 of the 30 questions are just for fun. Every square has a question, four choices, the answer, an explanation and an empty `media_url` for licensed clips later. A fun square with a `surprise_code` opens a scam text instead of its question.

## scam_texts.json

The surprise scam texts. Each one has a fake sender from the 555-01xx range that's reserved for fiction, the message, which actions win (block, delete, report junk), which lose (tap the link, reply), and an explanation of the red flags. Links only use `.example` addresses, which can't belong to anyone.

**How I wrote the scam parts:** every scam awareness answer and every scam text had to be something I could back up with the FTC's consumer advice at consumer.ftc.gov. The explanations say *why* the safer move works, because the goal is judgment, not memorizing scams. And none of them make fun of the person who almost fell for it.

`tests/backend/test_trivia_board.py` checks both files every time the tests run.
