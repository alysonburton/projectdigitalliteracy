"""The five tables from docs/capstone/api-and-schema.md.

None of them hold personal data. A learner is a random session ID and nothing else.
"""
from datetime import datetime, timezone

from sqlalchemy import JSON, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


def _now() -> datetime:
    return datetime.now(timezone.utc)


class Lesson(Base):
    __tablename__ = "lessons"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    slug: Mapped[str] = mapped_column(String(80), unique=True)
    title: Mapped[str] = mapped_column(String(200))
    summary: Mapped[str] = mapped_column(Text)
    body_md: Mapped[str] = mapped_column(Text)
    position: Mapped[int] = mapped_column(Integer)

    scenarios: Mapped[list["Scenario"]] = relationship(
        back_populates="lesson", order_by="Scenario.id", cascade="all, delete-orphan"
    )


class Scenario(Base):
    """A practice moment inside a lesson. correct_choice never leaves the server."""

    __tablename__ = "scenarios"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    lesson_id: Mapped[int] = mapped_column(ForeignKey("lessons.id"))
    prompt: Mapped[str] = mapped_column(Text)
    choices: Mapped[list[str]] = mapped_column(JSON)
    correct_choice: Mapped[str] = mapped_column(Text)
    rationale: Mapped[str] = mapped_column(Text)

    lesson: Mapped[Lesson] = relationship(back_populates="scenarios")


class TriviaQuestion(Base):
    __tablename__ = "trivia_questions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    code: Mapped[str] = mapped_column(String(20), unique=True)  # e.g. IMP-01, from the seed file
    category: Mapped[str] = mapped_column(String(40))
    question: Mapped[str] = mapped_column(Text)
    choices: Mapped[list[str]] = mapped_column(JSON)
    answer: Mapped[str] = mapped_column(Text)
    explanation: Mapped[str] = mapped_column(Text)
    points: Mapped[int] = mapped_column(Integer)


class LearnerSession(Base):
    __tablename__ = "sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)  # random UUID
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_now)


class Progress(Base):
    __tablename__ = "progress"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    session_id: Mapped[str] = mapped_column(ForeignKey("sessions.id"))
    item_type: Mapped[str] = mapped_column(String(20))  # "scenario" or "trivia"
    item_id: Mapped[int] = mapped_column(Integer)
    result: Mapped[str] = mapped_column(String(20))  # "correct", "incorrect" or "skipped"
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_now)
