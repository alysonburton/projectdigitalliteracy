"""Checks the Ask Porter chat without ever calling the real AI."""

import base64
import json
import struct
import zlib

import pytest
from fastapi.testclient import TestClient

from app import porter
from app.routes import help as help_routes

FAKE_MESSAGE = {"role": "user", "content": "A fictional parcel text wants me to pay a delivery fee."}


def openai_says(reply, lesson="1"):
    """The shape OpenAI sends back when everything works."""
    text = json.dumps({"reply": reply, "lesson": lesson})
    return {"status": "completed", "output": [
        {"type": "reasoning", "summary": []},
        {"type": "message", "role": "assistant", "content": [{"type": "output_text", "text": text}]},
    ]}


@pytest.fixture(autouse=True)
def fresh_count():
    help_routes._sent.clear()


@pytest.fixture
def porter_on(client, monkeypatch):
    monkeypatch.setenv("PDL_HELP_ENABLED", "yes")
    monkeypatch.setenv("OPENAI_API_KEY", "test-placeholder-do-not-send")
    monkeypatch.delenv("PDL_HELP_MODEL", raising=False)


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


def test_chat_forwards_only_bounded_redacted_text(porter_on, monkeypatch):
    from app.main import app

    calls = []

    def stub(payload, token):
        calls.append(payload)
        return openai_says("Check your order in the retailer’s app.")

    monkeypatch.setattr(porter, "_request", stub)
    with local_client(app) as c:
        assert c.get("/help/status").json() == {"available": True}
        response = c.post("/help/chat", json={"messages": [
            FAKE_MESSAGE,
            {"role": "assistant", "content": "What does it ask for?"},
            {"role": "user", "content": "Test card 4111 1111 1111 1111 and test ID 123-45-6789"},
        ]})
        assert response.status_code == 200
        assert response.json() == {"reply": "Check your order in the retailer’s app.", "lesson_id": 1, "source": "ai"}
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


def ask(monkeypatch, result, content="Is this text real?"):
    """Asks Porter one question with a stand-in for OpenAI. Returns his answer and what would've been sent."""
    sent = []

    def stub(payload, key):
        sent.append(payload)
        if isinstance(result, Exception):
            raise result
        return result

    monkeypatch.setattr(porter, "_request", stub)
    return porter.ask([{"role": "user", "content": content}]), sent


def test_chat_01_porter_gets_the_lessons_without_the_answers(porter_on, monkeypatch):
    _, sent = ask(monkeypatch, openai_says("Hang up."))
    prompt = sent[0]["instructions"]
    assert sent[0]["model"] == "gpt-6-luna"
    for heading in ("# Lesson 1: Stop, Check, Verify", "# Lesson 2: Twelve Red Flags",
                    "# Lesson 3: Why Scams Make Smart People Panic", "## Already clicked or replied?"):
        assert heading in prompt
    for leftover in ("Correct answer", "Best move", "Alt-text", "<!--", "Owner approval", "Illustration and animation",
                     "TOLL NOTICE", "late fee"):
        assert leftover not in prompt


@pytest.mark.parametrize("lesson, expected", [("1", 1), ("2", 2), ("3", 3), ("none", None)])
def test_chat_01_porter_picks_the_lesson(porter_on, monkeypatch, lesson, expected):
    answer, _ = ask(monkeypatch, openai_says("Here's a thought.", lesson))
    assert (answer.lesson_id, answer.source) == (expected, "ai")


def test_chat_01_no_lesson_link_for_someone_in_crisis(porter_on, monkeypatch):
    answer, _ = ask(monkeypatch, openai_says("Are you safe right now? Call or text 988.", "3"))
    assert answer.lesson_id is None


@pytest.mark.parametrize("typed, sent_text", [
    ("My password is Sunflower42! Is it strong?", "My password is [password removed] Is it strong?"),
    ("The code they sent me is 482913. Is it real?", "The code they sent me is [code removed]. Is it real?"),
    ("482 913 is the code", "[code removed] is the code"),
    ("My PIN is 4821", "My PIN is [code removed]"),
    # Ordinary questions about passwords and codes have to get through untouched.
    ("My password is weak.", "My password is weak."),
    ("They want the code they just texted me.", "They want the code they just texted me."),
    ("They want a code and $4000 for zip code 90210", "They want a code and $4000 for zip code 90210"),
])
def test_chat_02_passwords_and_codes_are_taken_out(porter_on, monkeypatch, typed, sent_text):
    _, sent = ask(monkeypatch, openai_says("Don't share it."), typed)
    assert sent[0]["input"][0]["content"] == sent_text


@pytest.mark.parametrize("result", [
    porter.ProviderError(),
    {"status": "incomplete", "incomplete_details": {"reason": "max_output_tokens"}, "output": []},
    {"status": "completed", "output": []},
    openai_says("   "),
    openai_says("Hello", "7"),
    {"status": "completed", "output": [
        {"type": "message", "role": "assistant", "content": [{"type": "output_text", "text": "not json"}]}]},
])
def test_chat_03_backup_answer_when_the_ai_cant_reply(porter_on, monkeypatch, result):
    answer, _ = ask(monkeypatch, result)
    assert answer == porter.BACKUP
    assert "don't click, pay or share a code" in answer.reply and "988" in answer.reply


def test_chat_03_backup_answer_reaches_the_browser(porter_on, monkeypatch):
    from app.main import app

    def broken(payload, key):
        raise porter.ProviderError()

    monkeypatch.setattr(porter, "_request", broken)
    with local_client(app) as c:
        response = c.post("/help/chat", json={"messages": [FAKE_MESSAGE]})
    assert response.status_code == 200
    assert response.json() == {"reply": porter.BACKUP_ANSWER, "lesson_id": 1, "source": "fallback"}


def test_chat_03_a_refusal_gets_its_own_answer(porter_on, monkeypatch):
    answer, _ = ask(monkeypatch, {"status": "completed", "output": [
        {"type": "message", "role": "assistant", "content": [{"type": "refusal", "refusal": "No."}]}]})
    assert (answer.source, answer.lesson_id) == ("refused", None)


def test_chat_04_too_many_messages_have_to_wait(porter_on, monkeypatch):
    from app.main import app

    monkeypatch.setattr(porter, "_request", lambda payload, key: openai_says("OK"))
    clock = [1000.0]
    monkeypatch.setattr(help_routes.time, "monotonic", lambda: clock[0])
    with local_client(app) as c:
        codes = [c.post("/help/chat", json={"messages": [FAKE_MESSAGE]}).status_code
                 for _ in range(help_routes.MAX_MESSAGES + 1)]
        assert codes == [200] * help_routes.MAX_MESSAGES + [429]
        clock[0] += help_routes.WINDOW_SECONDS + 1
        assert c.post("/help/chat", json={"messages": [FAKE_MESSAGE]}).status_code == 200


def png(*extra, size=(2, 2)):
    """A tiny real PNG, with any extra pieces tucked in before the picture data."""
    def piece(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))

    header = struct.pack(">IIBBBBB", *size, 8, 2, 0, 0, 0)
    pieces = [(b"IHDR", header), *extra, (b"IDAT", zlib.compress(b"\0" + b"\xff" * 6 + b"\0" + b"\xff" * 6)), (b"IEND", b"")]
    return b"\x89PNG\r\n\x1a\n" + b"".join(piece(*p) for p in pieces)


def as_url(data, kind="image/png"):
    return f"data:{kind};base64,{base64.b64encode(data).decode()}"


def send_picture(monkeypatch, *messages):
    from app.main import app

    sent = []

    def stub(payload, key):
        sent.append(payload)
        return openai_says("This fits a common scam.", "2")

    monkeypatch.setattr(porter, "_request", stub)
    with local_client(app) as c:
        return c.post("/help/chat", json={"messages": list(messages)}), sent


def test_chat_05_porter_gets_the_covered_screenshot(porter_on, monkeypatch):
    response, sent = send_picture(monkeypatch, {"role": "user", "content": "The code is 482913", "image": as_url(png())})
    assert response.status_code == 200
    text, picture = sent[0]["input"][0]["content"]
    assert text == {"type": "input_text", "text": "The code is [code removed]"}
    assert picture == {"type": "input_image", "image_url": as_url(png()), "detail": "high"}
    assert sent[0]["instructions"].endswith(porter.PICTURE_NOTE) and sent[0]["store"] is False


def test_chat_05_no_picture_means_no_picture_note(porter_on, monkeypatch):
    _, sent = ask(monkeypatch, openai_says("OK"))
    assert "ABOUT THE SCREENSHOT" not in sent[0]["instructions"]


def test_chat_05_anything_tucked_into_the_file_is_dropped(porter_on, monkeypatch):
    stuffed = png((b"tEXt", b"Comment\0Maria Lopez"), (b"eXIf", b"MM\0*GPS")) + b"Maria Lopez"
    _, sent = send_picture(monkeypatch, {**FAKE_MESSAGE, "image": as_url(stuffed)})
    assert sent[0]["input"][0]["content"][1]["image_url"] == as_url(png())


@pytest.mark.parametrize("image", [
    "https://outside.example/picture.png",
    as_url(b"\xff\xd8\xff\xe0", "image/jpeg"),
    as_url(b"not a picture"),
    "data:image/png;base64,***",
    as_url(png()[:-20]),
    as_url(png(size=(9000, 2))),
    "",
])
def test_chat_05_only_a_good_png_gets_through(porter_on, monkeypatch, image):
    response, sent = send_picture(monkeypatch, {**FAKE_MESSAGE, "image": image})
    assert response.status_code == 422 and sent == []


def test_chat_05_one_picture_and_only_from_the_learner(porter_on, monkeypatch):
    pictured = {**FAKE_MESSAGE, "image": as_url(png())}
    response, sent = send_picture(monkeypatch, pictured, pictured)
    assert response.status_code == 422 and sent == []
    response, sent = send_picture(monkeypatch, {**pictured, "role": "assistant"}, FAKE_MESSAGE)
    assert response.status_code == 422 and sent == []
