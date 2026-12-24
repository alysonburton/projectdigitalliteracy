"""The Ask Porter chat. It stays off until it has a key, and it only answers on this computer."""

from typing import Literal
from urllib.parse import urlsplit

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field, field_validator

from app import porter

router = APIRouter(prefix="/help", tags=["help"])


class Message(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2000)


class Chat(BaseModel):
    model_config = ConfigDict(extra="forbid")
    messages: list[Message] = Field(min_length=1, max_length=10)

    @field_validator("messages")
    @classmethod
    def last_is_learner(cls, value: list[Message]) -> list[Message]:
        if value[-1].role != "user":
            raise ValueError("The last message must be from the learner.")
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


@router.get("/status")
def status(request: Request) -> dict[str, bool]:
    return {"available": _local(request) and porter.configured()}


@router.post("/chat")
def chat(request: Request, form: Chat):
    if not _local(request):
        raise HTTPException(status_code=503, detail="Ask Porter is only available on the computer running the app.")
    try:
        reply = porter.ask([message.model_dump() for message in form.messages])
    except porter.NotConfigured:
        raise HTTPException(status_code=503, detail="Ask Porter is not connected yet.") from None
    except porter.ProviderError:
        raise HTTPException(status_code=503, detail="Ask Porter could not get a reply. Try again in a moment.") from None
    return {"reply": reply, "lesson_id": 1}
