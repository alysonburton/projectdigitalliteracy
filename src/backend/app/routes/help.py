"""The Ask Porter chat. It stays off until it has a key, and it only answers on this computer."""

import time
from collections import deque
from threading import Lock
from typing import Literal
from urllib.parse import urlsplit

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app import porter

router = APIRouter(prefix="/help", tags=["help"])

# Porter only runs on one computer for now, so one shared count is enough.
MAX_MESSAGES = 30
WINDOW_SECONDS = 600
_sent: deque[float] = deque()
_sent_lock = Lock()


class Message(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2000)
    # The covered copy of a screenshot, as a PNG. The original never leaves the browser.
    image: str | None = Field(default=None, max_length=11_000_000, repr=False)

    @field_validator("image")
    @classmethod
    def only_the_picture(cls, value: str | None) -> str | None:
        return porter.clean_picture(value) if value is not None else None

    @model_validator(mode="after")
    def only_learners_send_pictures(self) -> "Message":
        if self.image and self.role != "user":
            raise ValueError("Only the learner can add a screenshot.")
        return self


class Chat(BaseModel):
    model_config = ConfigDict(extra="forbid")
    messages: list[Message] = Field(min_length=1, max_length=10)

    @field_validator("messages")
    @classmethod
    def last_is_learner(cls, value: list[Message]) -> list[Message]:
        if value[-1].role != "user":
            raise ValueError("The last message must be from the learner.")
        if sum(message.image is not None for message in value) > 1:
            raise ValueError("One screenshot at a time.")
        return value


def _local(request: Request) -> bool:
    # Porter only works on the computer running the app for now. Anyone else gets a closed door.
    allowed_hosts = {"127.0.0.1", "::1", "localhost"}
    if not request.client or request.client.host not in allowed_hosts or request.url.hostname not in allowed_hosts:
        return False
    origin = request.headers.get("origin")
    if origin:
        parsed = urlsplit(origin)
        if parsed.scheme not in {"http", "https"} or parsed.hostname not in allowed_hosts:
            return False
    return True


def _too_many() -> bool:
    now = time.monotonic()
    with _sent_lock:
        while _sent and now - _sent[0] > WINDOW_SECONDS:
            _sent.popleft()
        if len(_sent) >= MAX_MESSAGES:
            return True
        _sent.append(now)
        return False


@router.get("/status")
def status(request: Request) -> dict[str, bool]:
    return {"available": _local(request) and porter.configured()}


@router.post("/chat")
def chat(request: Request, form: Chat):
    if not _local(request):
        raise HTTPException(status_code=503, detail="Ask Porter is only available on the computer running the app.")
    if not porter.configured():
        raise HTTPException(status_code=503, detail="Ask Porter is not connected yet.")
    if _too_many():
        raise HTTPException(status_code=429, detail="That's a lot of messages at once. Try again in a few minutes.")
    answer = porter.ask([message.model_dump() for message in form.messages])
    return {"reply": answer.reply, "lesson_id": answer.lesson_id, "source": answer.source}
