"""Trivia board API tests.

Test IDs from docs/capstone/TRACEABILITY.md:
  T-API-04  GET /trivia/board returns the board without questions, answers or surprises
"""


def test_api_04_board_has_six_columns_of_five_in_order(client):
    response = client.get("/trivia/board")
    assert response.status_code == 200
    board = response.json()
    assert len(board) == 6
    assert [c["position"] for c in board] == list(range(1, 7))
    for column in board:
        assert [s["value"] for s in column["squares"]] == [200, 400, 600, 800, 1000]


def test_api_04_board_never_sends_questions_answers_or_surprises(client):
    raw = client.get("/trivia/board").text
    for leak in ("question", "choices", "answer", "explanation", "surprise", "TXT-", "media_url"):
        assert leak not in raw, leak
    for column in client.get("/trivia/board").json():
        assert set(column) == {"id", "slug", "title", "position", "squares"}
        for square in column["squares"]:
            assert set(square) == {"id", "value"}


def test_api_04_board_matches_the_seed_file(client):
    import json
    from pathlib import Path

    seed = json.loads((Path(__file__).resolve().parents[2] / "src/backend/seed/game_board.json").read_text())
    titles = [c["title"] for c in seed["categories"]]
    assert [c["title"] for c in client.get("/trivia/board").json()] == titles
