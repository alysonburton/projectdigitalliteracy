"""Playing the trivia board: picking a square, answering it and scoring.

Test IDs (the T-TRV scoring tests from docs/capstone/TRACEABILITY.md, FR-05):
  T-TRV-01  Opening a square never sends the answer or which buttons are safe
  T-TRV-02  A right answer earns the square's value; a wrong one earns 0, never less
  T-TRV-03  A safe move on a surprise text earns the value; an unsafe move earns 0, never less
  T-TRV-04  Bad picks are rejected instead of scored
"""
import pytest


def _squares(client):
    return [s for column in client.get("/trivia/board").json() for s in column["squares"]]


def _opened(client):
    return [client.get(f"/trivia/clues/{s['id']}").json() for s in _squares(client)]


def _seed_clue(question):
    import json
    from pathlib import Path

    board = json.loads((Path(__file__).resolve().parents[2] / "src/backend/seed/game_board.json").read_text())
    for column in board["categories"]:
        for clue in column["clues"]:
            if clue["question"] == question:
                return clue
    raise AssertionError(question)


def _seed_text(code):
    import json
    from pathlib import Path

    texts = json.loads((Path(__file__).resolve().parents[2] / "src/backend/seed/scam_texts.json").read_text())
    return next(t for t in texts["texts"] if t["code"] == code)


def test_trv_01_every_square_opens_without_its_answer(client):
    opened = _opened(client)
    assert len(opened) == 30
    for square in opened:
        assert "answer" not in square and "explanation" not in square
        if square["kind"] == "question":
            assert square["question"] and len(square["choices"]) == 4
        else:
            assert set(square) == {"id", "value", "kind", "sender", "body", "actions"}


def test_trv_01_three_squares_hide_a_surprise_text(client):
    surprises = [s for s in _opened(client) if s["kind"] == "scam_text"]
    assert sorted(s["sender"] for s in surprises) == sorted(_seed_text(c)["sender"] for c in ("TXT-01", "TXT-02", "TXT-03"))


def test_trv_01_surprise_buttons_come_in_the_same_order_every_time(client):
    order = ["Tap the link", "Reply", "Block sender", "Delete", "Report junk"]
    for square in _opened(client):
        if square["kind"] == "scam_text":
            actions = square["actions"]
            assert actions == [a for a in order if a in actions]


def test_trv_02_right_answer_earns_the_value(client):
    square = next(s for s in _opened(client) if s["kind"] == "question")
    clue = _seed_clue(square["question"])
    result = client.post(f"/trivia/clues/{square['id']}/answer", json={"choice": clue["answer"]}).json()
    assert result == {"correct": True, "points_awarded": square["value"], "answer": clue["answer"], "explanation": clue["explanation"]}


def test_trv_02_wrong_answer_earns_zero_never_negative(client):
    for square in _opened(client):
        if square["kind"] != "question":
            continue
        clue = _seed_clue(square["question"])
        wrong = next(c for c in square["choices"] if c != clue["answer"])
        result = client.post(f"/trivia/clues/{square['id']}/answer", json={"choice": wrong}).json()
        assert result["correct"] is False
        assert result["points_awarded"] == 0
        assert result["answer"] == clue["answer"]


def test_trv_03_safe_moves_earn_the_value_unsafe_moves_earn_zero(client):
    for square in _opened(client):
        if square["kind"] != "scam_text":
            continue
        text = next(_seed_text(c) for c in ("TXT-01", "TXT-02", "TXT-03") if _seed_text(c)["sender"] == square["sender"])
        for action in text["win_actions"]:
            r = client.post(f"/trivia/clues/{square['id']}/answer", json={"action": action}).json()
            assert (r["correct"], r["points_awarded"]) == (True, square["value"])
        for action in text["lose_actions"]:
            r = client.post(f"/trivia/clues/{square['id']}/answer", json={"action": action}).json()
            assert (r["correct"], r["points_awarded"]) == (False, 0)
            assert r["explanation"] == text["explanation"]


@pytest.mark.parametrize(
    "path, body, status",
    [
        ("/trivia/clues/99999", None, 404),
        ("/trivia/clues/0", None, 422),
        ("/trivia/clues/99999/answer", {"choice": "Mayberry"}, 404),
    ],
)
def test_trv_04_unknown_squares_are_rejected(client, path, body, status):
    response = client.post(path, json=body) if body else client.get(path)
    assert response.status_code == status


def test_trv_04_answers_that_are_not_on_the_card_are_rejected(client):
    square = next(s for s in _opened(client) if s["kind"] == "question")
    assert client.post(f"/trivia/clues/{square['id']}/answer", json={"choice": "Something else"}).status_code == 422
    assert client.post(f"/trivia/clues/{square['id']}/answer", json={"choice": "x", "points": 5000}).status_code == 422


def test_trv_04_questions_and_surprises_cannot_be_mixed_up(client):
    opened = _opened(client)
    question = next(s for s in opened if s["kind"] == "question")
    surprise = next(s for s in opened if s["kind"] == "scam_text")
    assert client.post(f"/trivia/clues/{question['id']}/answer", json={"action": "Delete"}).status_code == 422
    assert client.post(f"/trivia/clues/{surprise['id']}/answer", json={"choice": "Mayberry"}).status_code == 422
    assert client.post(f"/trivia/clues/{surprise['id']}/answer", json={"action": "Call them"}).status_code == 422
    assert client.post(f"/trivia/clues/{question['id']}/answer", json={}).status_code == 422
