"""What the app knows how to do with the trivia game. Routes call this; it calls the database."""
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import BoardCategory


def get_board(session: Session) -> list[BoardCategory]:
    query = select(BoardCategory).order_by(BoardCategory.position).options(selectinload(BoardCategory.clues))
    return list(session.scalars(query))
