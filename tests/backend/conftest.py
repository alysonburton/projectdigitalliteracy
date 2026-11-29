"""Shared test setup: every test run gets its own throwaway SQLite file, freshly seeded."""
import os
import sys
from pathlib import Path

import pytest

BACKEND = Path(__file__).resolve().parents[2] / "src" / "backend"
sys.path.insert(0, str(BACKEND))


@pytest.fixture(scope="session")
def client(tmp_path_factory):
    db_file = tmp_path_factory.mktemp("db") / "test.sqlite3"
    os.environ["DATABASE_URL"] = f"sqlite:///{db_file}"

    from fastapi.testclient import TestClient

    from app.database import SessionLocal
    from app.main import app
    from app.seed import seed

    with SessionLocal() as session:
        seed(session)
    with TestClient(app) as c:
        yield c
