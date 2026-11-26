"""The tables from docs/capstone/api-and-schema.md.

None of them hold personal data. A learner is a random session ID and nothing else.
"""
from datetime import datetime, timezone

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Integer, String, Text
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


class ScamText(Base):
    """A surprise scam text that hides behind a fun square on the trivia board."""

    __tablename__ = "scam_texts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    code: Mapped[str] = mapped_column(String(20), unique=True)  # e.g. TXT-01
    sender: Mapped[str] = mapped_column(String(40))  # always a fictional 555-01xx number
    body: Mapped[str] = mapped_column(Text)
    win_actions: Mapped[list[str]] = mapped_column(JSON)
    lose_actions: Mapped[list[str]] = mapped_column(JSON)
    explanation: Mapped[str] = mapped_column(Text)
    media_url: Mapped[str | None] = mapped_column(Text, nullable=True)


class BoardCategory(Base):
    """One column on the trivia board."""

    __tablename__ = "board_categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    slug: Mapped[str] = mapped_column(String(80), unique=True)
    title: Mapped[str] = mapped_column(String(120))
    position: Mapped[int] = mapped_column(Integer)
    is_scam_column: Mapped[bool] = mapped_column(Boolean, default=False)

    clues: Mapped[list["BoardClue"]] = relationship(
        back_populates="category", order_by="BoardClue.value", cascade="all, delete-orphan"
    )


class BoardClue(Base):
    """One square on the board.

    A fun square has its own question. A scam awareness square leaves those empty and
    points at the question bank through trivia_code. If surprise_code is set, opening
    the square shows that scam text instead of the question.
    """

    __tablename__ = "board_clues"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    category_id: Mapped[int] = mapped_column(ForeignKey("board_categories.id"))
    value: Mapped[int] = mapped_column(Integer)
    question: Mapped[str | None] = mapped_column(Text, nullable=True)
    choices: Mapped[list[str] | None] = mapped_column(JSON, nullable=True)
    answer: Mapped[str | None] = mapped_column(Text, nullable=True)
    explanation: Mapped[str | None] = mapped_column(Text, nullable=True)
    trivia_code: Mapped[str | None] = mapped_column(ForeignKey("trivia_questions.code"), nullable=True)
    surprise_code: Mapped[str | None] = mapped_column(ForeignKey("scam_texts.code"), nullable=True)
    media_url: Mapped[str | None] = mapped_column(Text, nullable=True)  # for licensed clips later

    category: Mapped[BoardCategory] = relationship(back_populates="clues")


class LearnerSession(Base):
    __tablename__ = "sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)  # random UUID
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_now)


class Progress(Base):
    __tablename__ = "progress"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    session_id: Mapped[str] = mapped_column(ForeignKey("sessions.id"))
    item_type: Mapped[str] = mapped_column(String(20))  # "scenario" or "clue"
    item_id: Mapped[int] = mapped_column(Integer)
    result: Mapped[str] = mapped_column(String(20))  # "correct", "incorrect" or "skipped"
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_now)
