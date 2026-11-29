"""One place that knows how to talk to SQLite.

Everything else asks for a session through get_session(), so swapping SQLite
for Postgres later would mostly mean changing DATABASE_URL.
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app import config

# check_same_thread=False lets FastAPI's worker threads share the SQLite connection pool.
engine = create_engine(config.DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


def get_session():
    """FastAPI dependency: opens a session for one request and always closes it."""
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()
