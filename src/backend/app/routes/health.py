from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database import get_session
from app.schemas import Health

router = APIRouter(tags=["health"])


@router.get("/health", response_model=Health)
def health(session: Session = Depends(get_session)):
    """Proves the server is up and can actually reach the database, not just that Python is running."""
    try:
        session.execute(text("SELECT 1"))
        return Health(status="ok", database="ok")
    except Exception:
        return Health(status="degraded", database="unreachable")
