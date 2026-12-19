"""What the app knows how to do with the trivia game. Routes call this; it calls the database.

Scoring rule: a right answer, or a safe move on a surprise text (block, delete,
report), earns the square's value. A wrong answer or an unsafe move earns
nothing. Nothing ever takes points away. The score itself lives in the browser,
so the server doesn't keep anything about who's playing.
"""
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import BoardCategory, BoardClue, ScamText

# Shown on every surprise text, in the same order, so the buttons don't give the answer away.
PHONE_ACTIONS = ["Tap the link", "Reply", "Block sender", "Delete", "Report junk"]


def _list(words: list[str]) -> str:
    """'Block sender, Delete or Report junk', the way a person would say it."""
    return words[0] if len(words) == 1 else ", ".join(words[:-1]) + " or " + words[-1]


def get_board(session: Session) -> list[BoardCategory]:
    query = select(BoardCategory).order_by(BoardCategory.position).options(selectinload(BoardCategory.clues))
    return list(session.scalars(query))


def get_clue(session: Session, clue_id: int) -> BoardClue | None:
    return session.get(BoardClue, clue_id)


def _surprise(session: Session, clue: BoardClue) -> ScamText | None:
    if not clue.surprise_code:
        return None
    return session.scalar(select(ScamText).where(ScamText.code == clue.surprise_code))


def open_square(session: Session, clue: BoardClue) -> dict:
    text = _surprise(session, clue)
    if text:
        # A text with no link only offers the buttons that make sense for it.
        actions = [a for a in PHONE_ACTIONS if a in text.win_actions or a in text.lose_actions]
        return {
            "id": clue.id,
            "value": clue.value,
            "kind": "scam_text",
            "sender": text.sender,
            "body": text.body,
            "actions": actions,
        }
    return {"id": clue.id, "value": clue.value, "kind": "question", "question": clue.question, "choices": clue.choices}


def answer_question(clue: BoardClue, choice: str) -> dict | None:
    if choice not in clue.choices:
        return None
    correct = choice == clue.answer
    return {
        "correct": correct,
        "points_awarded": clue.value if correct else 0,
        "answer": clue.answer,
        "explanation": clue.explanation,
    }


def answer_surprise(session: Session, clue: BoardClue, action: str) -> dict | None:
    text = _surprise(session, clue)
    if text is None or action not in text.win_actions + text.lose_actions:
        return None
    safe = action in text.win_actions
    return {
        "correct": safe,
        "points_awarded": clue.value if safe else 0,
        "answer": _list(text.win_actions),
        "explanation": text.explanation,
    }
