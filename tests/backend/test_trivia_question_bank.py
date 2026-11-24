"""Checks the Scam Trivia Showdown question bank before it ever reaches the database.

Test IDs: T-DB-02 (bank shape and size), T-SEC-02 (fictional data only).
"""
import json
import re
from collections import Counter
from pathlib import Path

import pytest

BANK_PATH = Path(__file__).resolve().parents[2] / "src" / "backend" / "seed" / "trivia_questions.json"
CATEGORIES = {"impersonation", "urgency", "verification"}
REQUIRED_FIELDS = {"id", "category", "question", "choices", "answer", "explanation", "points"}


@pytest.fixture(scope="module")
def questions():
    with BANK_PATH.open(encoding="utf-8") as f:
        return json.load(f)["questions"]


def test_bank_has_at_least_30_questions(questions):
    assert len(questions) >= 30


def test_every_category_has_at_least_8_questions(questions):
    counts = Counter(q["category"] for q in questions)
    assert set(counts) == CATEGORIES
    assert all(n >= 8 for n in counts.values()), counts


def test_every_question_has_the_required_fields(questions):
    for q in questions:
        missing = REQUIRED_FIELDS - q.keys()
        assert not missing, f"{q.get('id')} is missing {missing}"


def test_ids_are_unique(questions):
    ids = [q["id"] for q in questions]
    assert len(ids) == len(set(ids))


def test_answer_is_always_one_of_the_choices(questions):
    for q in questions:
        assert q["answer"] in q["choices"], q["id"]


def test_choices_are_three_or_four_and_not_repeated(questions):
    for q in questions:
        assert 3 <= len(q["choices"]) <= 4, q["id"]
        assert len(set(q["choices"])) == len(q["choices"]), q["id"]


def test_every_answer_comes_with_a_real_explanation(questions):
    for q in questions:
        assert len(q["explanation"].split()) >= 12, q["id"]


def test_points_are_positive_whole_numbers(questions):
    for q in questions:
        assert isinstance(q["points"], int) and q["points"] > 0, q["id"]


def test_no_real_contact_details_slip_in(questions):
    # Phone numbers and email addresses in seed data could belong to a real person.
    phone = re.compile(r"\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}")
    email = re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+")
    for q in questions:
        text = " ".join([q["question"], q["explanation"], *q["choices"]])
        assert not phone.search(text), q["id"]
        assert not email.search(text), q["id"]


def test_the_game_is_never_named_after_a_tv_show(questions):
    with BANK_PATH.open(encoding="utf-8") as f:
        assert "jeopardy" not in f.read().lower()


def test_answer_positions_are_spread_out(questions):
    # If most answers sat in the same spot, "always pick B" would win the game.
    positions = Counter(q["choices"].index(q["answer"]) for q in questions)
    assert max(positions.values()) <= 0.4 * len(questions), positions


def test_the_longest_choice_is_not_a_giveaway(questions):
    # Quizzes often give themselves away by making the right answer the most detailed one.
    longest = sum(
        1 for q in questions if len(q["answer"]) == max(len(c) for c in q["choices"])
    )
    assert longest <= len(questions) / 3, f"{longest} answers are the longest choice"
