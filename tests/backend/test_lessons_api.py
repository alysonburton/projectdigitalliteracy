"""Lesson API and database tests.

Test IDs from docs/capstone/TRACEABILITY.md:
  T-API-01  GET /lessons lists lessons from the database
  T-API-02  GET /lessons/{id} returns one lesson with its scenarios, without answers
  T-API-03  checking a practice answer returns right or wrong plus the reason
  T-API-07  GET /health confirms the database connection
  T-API-08  bad input is rejected with 422
  T-DB-01   the seed loads Lesson 1 and its practice scenarios
"""


def test_api_01_lists_lessons_in_course_order(client):
    response = client.get("/lessons")
    assert response.status_code == 200
    lessons = response.json()
    assert len(lessons) >= 1
    assert lessons[0]["title"] == "Lesson 1: Stop, Check, Verify"
    assert [l["position"] for l in lessons] == sorted(l["position"] for l in lessons)


def test_api_02_returns_one_lesson_with_scenarios(client):
    lesson = client.get("/lessons/1").json()
    assert lesson["slug"] == "stop-check-verify"
    assert "## 1) Stop" in lesson["body_md"]
    assert len(lesson["scenarios"]) >= 3
    assert all(len(s["choices"]) >= 3 for s in lesson["scenarios"])


def test_api_02_never_sends_the_answers(client):
    response = client.get("/lessons/1")
    for scenario in response.json()["scenarios"]:
        assert "correct_choice" not in scenario
        assert "rationale" not in scenario
    # The lesson text itself must not give the game away either.
    raw = response.text
    assert "Correct answer" not in raw
    assert "Best move" not in raw


def test_api_02_never_sends_the_reasons_behind_answers(client):
    # The rationale explains the right answer, so it only comes back after a learner picks.
    from app.database import SessionLocal
    from app.models import Scenario

    raw = client.get("/lessons/1").text
    with SessionLocal() as session:
        for s in session.query(Scenario):
            assert s.rationale not in raw


def test_api_02_marks_where_each_practice_question_goes(client):
    lesson = client.get("/lessons/1").json()
    for number in range(1, len(lesson["scenarios"]) + 1):
        assert f"<!-- practice:{number} -->" in lesson["body_md"]


def test_db_01_answer_positions_are_spread_out(client):
    from collections import Counter

    from app.database import SessionLocal
    from app.models import Scenario

    with SessionLocal() as session:
        scenarios = session.query(Scenario).all()
        positions = Counter(s.choices.index(s.correct_choice) for s in scenarios)
    assert max(positions.values()) <= 0.4 * len(scenarios), positions


def test_api_02_leaves_out_illustrator_notes(client):
    assert "Illustration and animation direction" not in client.get("/lessons/1").json()["body_md"]


def test_api_02_unknown_lesson_is_404(client):
    assert client.get("/lessons/999").status_code == 404


def test_api_07_health_reports_database_ok(client):
    assert client.get("/health").json() == {"status": "ok", "database": "ok"}


def test_api_08_rejects_bad_ids(client):
    assert client.get("/lessons/abc").status_code == 422
    assert client.get("/lessons/0").status_code == 422
    assert client.get("/lessons/-3").status_code == 422


def test_api_08_sql_in_the_path_goes_nowhere(client):
    # Parameterized queries plus type checking mean this never reaches SQLite as SQL.
    assert client.get("/lessons/1;DROP TABLE lessons").status_code == 422
    assert client.get("/lessons").status_code == 200


def test_db_01_seed_loads_lesson_and_scenarios(client):  # client makes sure the test database is seeded
    from app.database import SessionLocal
    from app.models import Lesson, Scenario

    with SessionLocal() as session:
        assert session.query(Lesson).count() >= 1
        assert session.query(Scenario).count() >= 5
        for s in session.query(Scenario):
            assert s.correct_choice in s.choices


def test_db_03_seed_loads_the_trivia_board(client):
    from sqlalchemy import select

    from app.database import SessionLocal
    from app.models import BoardCategory, BoardClue, ScamText

    with SessionLocal() as session:
        columns = session.scalars(select(BoardCategory).order_by(BoardCategory.position)).all()
        assert len(columns) == 6
        assert [c.is_scam_column for c in columns].count(True) == 1
        assert all(len(c.clues) == 5 for c in columns)
        assert session.query(ScamText).count() >= 2

        assert session.query(BoardClue).count() == 30
        texts = {t.code for t in session.scalars(select(ScamText))}
        for clue in session.scalars(select(BoardClue)):
            assert clue.answer in clue.choices
            if clue.surprise_code:
                assert clue.surprise_code in texts


def test_api_02_swaps_art_notes_for_illustration_markers(client):
    body = client.get("/lessons/1").json()["body_md"]
    assert "Visual direction" not in body
    assert "Alt-text" not in body
    assert "### Original" not in body
    assert body.count("<!-- illustration: ") >= 5


def _scenario(client):
    return client.get("/lessons/1").json()["scenarios"][0]


def test_api_03_right_answer_comes_back_correct_with_the_reason(client):
    from app.database import SessionLocal
    from app.models import Scenario

    s = _scenario(client)
    with SessionLocal() as session:
        stored = session.get(Scenario, s["id"])
        right, reason = stored.correct_choice, stored.rationale
    result = client.post(f"/lessons/1/scenarios/{s['id']}/check", json={"choice": right}).json()
    assert result == {"correct": True, "correct_choice": right, "rationale": reason}


def test_api_03_wrong_answer_still_explains(client):
    s = _scenario(client)
    for choice in s["choices"]:
        result = client.post(f"/lessons/1/scenarios/{s['id']}/check", json={"choice": choice}).json()
        if not result["correct"]:
            assert result["rationale"] and result["correct_choice"] != choice
            return
    raise AssertionError("expected at least one wrong choice")


def test_api_03_rejects_choices_and_questions_that_dont_exist(client):
    s = _scenario(client)
    assert client.post(f"/lessons/1/scenarios/{s['id']}/check", json={"choice": "made up"}).status_code == 404
    assert client.post("/lessons/1/scenarios/999/check", json={"choice": s["choices"][0]}).status_code == 404


def test_api_08_check_rejects_bad_bodies(client):
    s = _scenario(client)
    url = f"/lessons/1/scenarios/{s['id']}/check"
    assert client.post(url, json={}).status_code == 422
    assert client.post(url, json={"choice": ""}).status_code == 422
    assert client.post(url, json={"choice": "x" * 501}).status_code == 422
    assert client.post(url, json={"choice": s["choices"][0], "extra": 1}).status_code == 422


def test_api_01_serves_all_three_lessons_in_order(client):
    lessons = client.get("/lessons").json()
    assert [l["slug"] for l in lessons] == ["stop-check-verify", "red-flags", "psychology-of-scams"]
    assert [l["title"] for l in lessons] == [
        "Lesson 1: Stop, Check, Verify",
        "Lesson 2: Twelve Red Flags",
        "Lesson 3: Why Scams Make Smart People Panic",
    ]


def test_api_02_every_lesson_has_practice_and_hides_answers(client):
    for lesson in client.get("/lessons").json():
        full = client.get(f"/lessons/{lesson['id']}")
        body = full.json()
        assert len(body["scenarios"]) >= 3
        for number in range(1, len(body["scenarios"]) + 1):
            assert f"<!-- practice:{number} -->" in body["body_md"]
        assert "Best move" not in full.text and "Correct answer" not in full.text
        assert "Illustration and animation direction" not in body["body_md"]


def test_api_02_lesson_2_has_all_twelve_red_flags(client):
    body = client.get("/lessons/2").json()["body_md"]
    for n in range(1, 13):
        assert f"### Red flag {n}:" in body
