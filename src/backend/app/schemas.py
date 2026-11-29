"""The shapes of what the API sends back. Pydantic checks them on the way out.

LessonScenario deliberately has no correct_choice field, so the answer
can't leak into the browser even by accident.
"""
from pydantic import BaseModel, ConfigDict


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
