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
