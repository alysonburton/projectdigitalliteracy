"""Settings come from environment variables (or a local .env file), never from code.

That keeps secrets like the admin token and the OpenAI key out of git.
"""
import os
from pathlib import Path

from dotenv import load_dotenv

REPO_ROOT = Path(__file__).resolve().parents[3]
load_dotenv(REPO_ROOT / ".env.local")
load_dotenv(REPO_ROOT / ".env")

DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{REPO_ROOT / 'pdl.sqlite3'}")
ADMIN_TOKEN = os.getenv("ADMIN_TOKEN", "")
CURRICULUM_DIR = REPO_ROOT / "curriculum"
SEED_DIR = Path(__file__).resolve().parents[1] / "seed"
