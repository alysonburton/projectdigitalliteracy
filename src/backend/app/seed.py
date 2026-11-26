"""Builds the database from the files in curriculum/ and src/backend/seed/.

The files are the source of truth. Running this again wipes the tables and
reloads them, so the database always matches what's in git.

Run it from src/backend with:  python -m app.seed
"""
import json
import re
from pathlib import Path

from sqlalchemy.orm import Session

from app import config
from app.database import Base, SessionLocal, engine
from app.models import BoardCategory, BoardClue, Lesson, ScamText, Scenario, TriviaQuestion

# Each lesson in the capstone, in course order. Lessons 2 and 3 get added here as they're written.
LESSONS = [
    {
        "slug": "stop-check-verify",
        "file": "lesson-01-stop-check-verify.md",
        "summary": "A simple way to handle a message that feels urgent or off: stop, check, then verify somewhere else.",
    },
]

# Production notes for illustrators live at the bottom of the lesson file. Learners don't need them.
_END_OF_LEARNER_CONTENT = "## Illustration and animation direction"


def parse_lesson(markdown: str) -> tuple[str, str, list[dict]]:
    """Pull the title, the learner-facing body and the practice scenarios out of a lesson script."""
    title = markdown.splitlines()[0].lstrip("# ").strip()
    body = markdown.split(_END_OF_LEARNER_CONTENT)[0].rstrip() + "\n"
    scenarios, spans = _find_scenarios(body)
    # Cut each practice block out of the body and leave a marker where it was, so the
    # page can show the interactive version in the same spot. This keeps the answers
    # (and the "Correct answer" lines) out of body_md, which does go to the browser.
    for number, (start, end) in reversed(list(enumerate(spans, start=1))):
        body = body[:start] + f"<!-- practice:{number} -->" + body[end:]
    return title, _mark_illustrations(body), scenarios


def _mark_illustrations(body: str) -> str:
    """Swaps the art notes in a script for a marker that keeps only the alt text.

    The scripts describe each planned illustration with a "Visual direction" note for
    the illustrator and an "Alt-text" line. Learners don't need the art direction, but
    the page needs to know where a picture goes and what it shows, so it can hold the
    spot and screen readers still get the description.
    """
    def marker(alt: str) -> str:
        return f"<!-- illustration: {alt.strip().replace('-->', '->')} -->"

    body = re.sub(
        r"### Original [^\n]*\n\n\*\*Visual direction:\*\* [^\n]+\n\n\*\*Alt-text:\*\* ([^\n]+)",
        lambda m: marker(m[1]),
        body,
    )
    return re.sub(r"^\*\*Alt-text:\*\* ([^\n]+)", lambda m: marker(m[1]), body, flags=re.M)


def _balance(choices: list[str], correct: str, number: int) -> list[str]:
    """Moves the right answer to a rotating spot (1st, 2nd, 3rd, 1st...).

    The lesson scripts tend to put the safe move second. Rotating it means nobody can
    win by always picking the middle option, and the order is still the same every
    time the seed runs, so tests stay predictable.
    """
    others = [c for c in choices if c != correct]
    others.insert((number - 1) % len(choices), correct)
    return others


def _find_scenarios(body: str) -> tuple[list[dict], list[tuple[int, int]]]:
    """Finds every multiple-choice block in a lesson.

    The scripts use two shapes:
      a practice prompt with "**Best move:**" and "**Why:**", and
      a quick review question with "**Correct answer:**" and "**Feedback:**".
    Both have a heading, a setup and question, a list of "- " choices, then the answer and the reason.
    """
    pattern = re.compile(
        r"### [^\n]+\n\n?"  # the block's heading
        r"(?P<prompt>(?:[^\n]|\n(?!- |#))+?)\n\n"  # the setup and question, which can run several lines
        r"(?P<choices>(?:- [^\n]+\n)+)\n"  # the choices
        r"\*\*(?:Best move|Correct answer):\*\* (?P<answer>[^\n]+)\n\n"
        r"\*\*(?:Why|Feedback):\*\* (?P<why>[^\n]+)"
    )
    scenarios, spans = [], []
    for number, m in enumerate(pattern.finditer(body), start=1):
        choices = [line[2:].strip() for line in m["choices"].strip().splitlines()]
        answer = m["answer"].strip().rstrip(".")
        match = next((c for c in choices if c.rstrip(".") == answer), None)
        if match is None:
            raise ValueError(f"Answer {answer!r} isn't one of its choices: {choices}")
        prompt = re.sub(r"\s*\n\s*", " ", m["prompt"].strip())
        scenarios.append({
            "prompt": prompt,
            "choices": _balance(choices, match, number),
            "correct_choice": match,
            "rationale": m["why"].strip(),
        })
        spans.append((m.start("prompt"), m.end()))
    return scenarios, spans


def seed(session: Session, curriculum_dir: Path = config.CURRICULUM_DIR, seed_dir: Path = config.SEED_DIR) -> None:
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)

    for position, info in enumerate(LESSONS, start=1):
        title, body, scenarios = parse_lesson((curriculum_dir / info["file"]).read_text(encoding="utf-8"))
        lesson = Lesson(slug=info["slug"], title=title, summary=info["summary"], body_md=body, position=position)
        lesson.scenarios = [Scenario(**s) for s in scenarios]
        session.add(lesson)

    bank = json.loads((seed_dir / "trivia_questions.json").read_text(encoding="utf-8"))
    for q in bank["questions"]:
        session.add(
            TriviaQuestion(
                code=q["id"], category=q["category"], question=q["question"], choices=q["choices"],
                answer=q["answer"], explanation=q["explanation"], points=q["points"],
            )
        )

    texts = json.loads((seed_dir / "scam_texts.json").read_text(encoding="utf-8"))
    for t in texts["texts"]:
        session.add(ScamText(**{k: t[k] for k in (
            "code", "sender", "body", "win_actions", "lose_actions", "explanation", "media_url")}))

    board = json.loads((seed_dir / "game_board.json").read_text(encoding="utf-8"))
    for cat in board["categories"]:
        column = BoardCategory(slug=cat["slug"], title=cat["title"], position=cat["position"],
                               is_scam_column=cat["is_scam_column"])
        column.clues = [
            BoardClue(
                value=c["value"], question=c.get("question"), choices=c.get("choices"),
                answer=c.get("answer"), explanation=c.get("explanation"),
                trivia_code=c.get("trivia_code"), surprise_code=c.get("surprise_code"),
                media_url=c.get("media_url"),
            )
            for c in cat["clues"]
        ]
        session.add(column)
    session.commit()


if __name__ == "__main__":
    with SessionLocal() as s:
        seed(s)
        print(f"Seeded {s.query(Lesson).count()} lesson(s), {s.query(Scenario).count()} scenarios, "
              f"{s.query(TriviaQuestion).count()} trivia questions, {s.query(BoardClue).count()} board squares "
              f"and {s.query(ScamText).count()} scam texts into {config.DATABASE_URL}")
