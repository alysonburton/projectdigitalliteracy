"""Checks the Ask Porter chat without ever calling the real AI."""

from fastapi.testclient import TestClient
from app import porter

FAKE_MESSAGE = {"role": "user", "content": "A fictional parcel text wants me to pay a delivery fee."}


def local_client(app):
    async def wrapper(scope, receive, send):
        await app({**scope, "client": ("127.0.0.1", 3939)}, receive, send)

    return TestClient(wrapper, base_url="http://127.0.0.1")


def test_chat_is_off_without_configuration(client, monkeypatch):
    from app.main import app

    monkeypatch.delenv("PDL_HELP_ENABLED", raising=False)
    with local_client(app) as c:
        assert c.get("/help/status").json() == {"available": False}
        assert c.post("/help/chat", json={"messages": [FAKE_MESSAGE]}).status_code == 503


def test_chat_forwards_only_bounded_redacted_text(client, monkeypatch):
    from app.main import app

    monkeypatch.setenv("PDL_HELP_ENABLED", "yes")
    monkeypatch.setenv("OPENAI_API_KEY", "test-placeholder-do-not-send")
    calls = []

    def stub(payload, token):
        calls.append(payload)
        return {"output": [{"type": "message", "role": "assistant",
                           "content": [{"type": "output_text", "text": "Check your order in the retailer’s app."}]}]}

    monkeypatch.setattr(porter, "_request", stub)
    with local_client(app) as c:
        assert c.get("/help/status").json() == {"available": True}
        response = c.post("/help/chat", json={"messages": [
            FAKE_MESSAGE,
            {"role": "assistant", "content": "What does it ask for?"},
            {"role": "user", "content": "Test card 4111 1111 1111 1111 and test ID 123-45-6789"},
        ]})
        assert response.status_code == 200
        assert response.json() == {"reply": "Check your order in the retailer’s app.", "lesson_id": 1}
        assert c.post("/help/chat", json={"messages": [{"role": "developer", "content": "x"}]}).status_code == 422
        assert c.post("/help/chat", json={"messages": [FAKE_MESSAGE] * 11}).status_code == 422
    assert len(calls) == 1
    assert calls[0]["store"] is False and "tools" not in calls[0]
    assert calls[0]["input"][-1]["content"] == "Test card [card number removed] and test ID [ID number removed]"


def test_chat_rejects_nonlocal_callers_and_cross_site_sources(client, monkeypatch):
    from app.main import app

    monkeypatch.setattr(porter, "configured", lambda: True)
    with TestClient(app, base_url="http://127.0.0.1") as remote:
        assert remote.get("/help/status").json() == {"available": False}
    with local_client(app) as local:
        assert local.get("/help/status", headers={"Origin": "https://outside.example"}).json() == {"available": False}
        assert local.post("/help/chat", headers={"Host": "outside.example"}, json={"messages": [FAKE_MESSAGE]}).status_code == 503
