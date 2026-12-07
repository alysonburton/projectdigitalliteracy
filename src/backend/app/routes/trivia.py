from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app import trivia_service
from app.database import get_session
from app.schemas import BoardColumn

router = APIRouter(prefix="/trivia", tags=["trivia"])


@router.get("/board", response_model=list[BoardColumn])
def get_board(session: Session = Depends(get_session)):
    # Only column names and square values go out. Questions, answers and which
    # squares hide a scam text stay on the server, so nobody can find them in the page.
    return trivia_service.get_board(session)
