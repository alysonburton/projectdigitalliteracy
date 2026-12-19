from fastapi import APIRouter, Depends, HTTPException, Path
from sqlalchemy.orm import Session

from app import trivia_service
from app.database import get_session
from app.schemas import BoardColumn, ClueAnswer, ClueResult, OpenedClue

router = APIRouter(prefix="/trivia", tags=["trivia"])


@router.get("/board", response_model=list[BoardColumn])
def get_board(session: Session = Depends(get_session)):
    # Only column names and square values go out. Questions, answers and which
    # squares hide a scam text stay on the server, so nobody can find them in the page.
    return trivia_service.get_board(session)


def _clue_or_404(session: Session, clue_id: int):
    clue = trivia_service.get_clue(session, clue_id)
    if clue is None:
        raise HTTPException(status_code=404, detail="That square isn't on the board.")
    return clue


@router.get("/clues/{clue_id}", response_model=OpenedClue, response_model_exclude_none=True)
def open_clue(clue_id: int = Path(ge=1), session: Session = Depends(get_session)):
    # Still no answer in here. It only comes back after the learner picks.
    return trivia_service.open_square(session, _clue_or_404(session, clue_id))


@router.post("/clues/{clue_id}/answer", response_model=ClueResult)
def answer_clue(body: ClueAnswer, clue_id: int = Path(ge=1), session: Session = Depends(get_session)):
    clue = _clue_or_404(session, clue_id)
    if clue.surprise_code:
        if body.action is None or body.choice is not None:
            raise HTTPException(status_code=422, detail="A scam text is answered with an action, like Block sender.")
        result = trivia_service.answer_surprise(session, clue, body.action)
    else:
        if body.choice is None or body.action is not None:
            raise HTTPException(status_code=422, detail="A question is answered with one of its choices.")
        result = trivia_service.answer_question(clue, body.choice)
    if result is None:
        raise HTTPException(status_code=422, detail="That isn't one of the options for this square.")
    return result
