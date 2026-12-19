"""The shapes of what the API sends back. Pydantic checks them on the way out.

LessonScenario deliberately has no correct_choice field, so the answer
can't leak into the browser even by accident.
"""
from pydantic import BaseModel, ConfigDict, Field


class LessonSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    title: str
    summary: str
    position: int


class LessonScenario(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    prompt: str
    choices: list[str]


class LessonDetail(LessonSummary):
    body_md: str
    scenarios: list[LessonScenario]


class Health(BaseModel):
    status: str
    database: str


class ScenarioCheck(BaseModel):
    """What the browser sends when a learner picks an answer."""

    model_config = ConfigDict(extra="forbid")

    choice: str = Field(min_length=1, max_length=500)


class ScenarioResult(BaseModel):
    correct: bool
    correct_choice: str
    rationale: str


class BoardSquare(BaseModel):
    """One square as the board shows it before it's picked: just its value."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    value: int


class BoardColumn(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    title: str
    position: int
    squares: list[BoardSquare] = Field(validation_alias="clues")



class OpenedClue(BaseModel):
    """What the learner sees after picking a square: a question, or a surprise scam text.

    No answer, and nothing that says which phone buttons are the safe ones.
    """

    id: int
    value: int
    kind: str  # "question" or "scam_text"
    question: str | None = None
    choices: list[str] | None = None
    sender: str | None = None
    body: str | None = None
    actions: list[str] | None = None


class ClueAnswer(BaseModel):
    """A pick for a question (choice) or a move on a scam text (action). Exactly one."""

    model_config = ConfigDict(extra="forbid")

    choice: str | None = Field(default=None, min_length=1, max_length=500)
    action: str | None = Field(default=None, min_length=1, max_length=40)


class ClueResult(BaseModel):
    """How it went. points_awarded is what this square adds to the score, never less than zero."""

    correct: bool
    points_awarded: int = Field(ge=0)
    answer: str
    explanation: str
