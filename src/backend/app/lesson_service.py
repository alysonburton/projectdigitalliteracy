"""Everything the app knows how to do with lessons. Routes call this; it calls the database."""
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import Lesson


def list_lessons(session: Session) -> list[Lesson]:
    return list(session.scalars(select(Lesson).order_by(Lesson.position)))


def get_lesson(session: Session, lesson_id: int) -> Lesson | None:
    query = select(Lesson).where(Lesson.id == lesson_id).options(selectinload(Lesson.scenarios))
    return session.scalars(query).first()
