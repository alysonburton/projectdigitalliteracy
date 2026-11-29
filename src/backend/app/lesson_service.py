"""Everything the app knows how to do with lessons. Routes call this; it calls the database."""
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import Lesson, Scenario


def list_lessons(session: Session) -> list[Lesson]:
    return list(session.scalars(select(Lesson).order_by(Lesson.position)))


def get_lesson(session: Session, lesson_id: int) -> Lesson | None:
    query = select(Lesson).where(Lesson.id == lesson_id).options(selectinload(Lesson.scenarios))
    return session.scalars(query).first()


def check_scenario(session: Session, lesson_id: int, scenario_id: int, choice: str) -> dict | None:
    """Says whether a pick was right. The answer and the reason only leave the server here,
    after the learner has already chosen."""
    scenario = session.get(Scenario, scenario_id)
    if scenario is None or scenario.lesson_id != lesson_id or choice not in scenario.choices:
        return None
    return {
        "correct": choice == scenario.correct_choice,
        "correct_choice": scenario.correct_choice,
        "rationale": scenario.rationale,
    }
