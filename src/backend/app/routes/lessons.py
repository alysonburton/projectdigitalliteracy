from fastapi import APIRouter, Depends, HTTPException, Path
from sqlalchemy.orm import Session

from app import lesson_service
from app.database import get_session
from app.schemas import LessonDetail, LessonSummary

router = APIRouter(prefix="/lessons", tags=["lessons"])


@router.get("", response_model=list[LessonSummary])
def list_lessons(session: Session = Depends(get_session)):
    return lesson_service.list_lessons(session)


@router.get("/{lesson_id}", response_model=LessonDetail)
def get_lesson(lesson_id: int = Path(gt=0), session: Session = Depends(get_session)):
    # Path(gt=0) means FastAPI rejects "abc" or -1 with a 422 before this code ever runs.
    lesson = lesson_service.get_lesson(session, lesson_id)
    if lesson is None:
        raise HTTPException(status_code=404, detail="Lesson not found")
    return lesson
