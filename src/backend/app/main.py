"""Starts the Project Digital Literacy API.

Run it from src/backend with:  uvicorn app.main:app --reload
Then open http://localhost:8000/docs to try every endpoint in the browser.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes import health, lessons

app = FastAPI(
    title="Project Digital Literacy API",
    description="Lessons, Scam Trivia Showdown and the chat helper for PDL.",
    version="0.1.0",
)

# Only the local React dev server may call the API from a browser.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

app.include_router(health.router)
app.include_router(lessons.router)
