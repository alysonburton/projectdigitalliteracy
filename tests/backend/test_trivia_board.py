"""Checks the trivia board and the surprise scam texts before they reach the database.

Test IDs: T-DB-03 (board shape and surprise squares), T-TRV-11 (scam text win and
lose actions), T-SEC-02 (fictional data only).
"""
import json
import re
from collections import Counter
from pathlib import Path

import pytest

SEED_DIR = Path(__file__).resolve().parents[2] / "src" / "backend" / "seed"
VALUES = [200, 400, 600, 800, 1000]


def load(name):
    with (SEED_DIR / name).open(encoding="utf-8") as f:
        return json.load(f)


@pytest.fixture(scope="module")
def board():
    return load("game_board.json")["categories"]


@pytest.fixture(scope="module")
def texts():
    return {t["code"]: t for t in load("scam_texts.json")["texts"]}


@pytest.fixture(scope="module")
def bank_ids():
    return {q["id"] for q in load("trivia_questions.json")["questions"]}


def fun_clues(board):
    return [c for cat in board if not cat["is_scam_column"] for c in cat["clues"]]


def test_board_has_five_fun_columns_and_one_scam_column(board):
    assert len(board) == 6
    assert sum(cat["is_scam_column"] for cat in board) == 1
    assert [cat["position"] for cat in board] == list(range(1, 7))
    assert len({cat["slug"] for cat in board}) == 6


def test_every_column_runs_200_to_1000(board):
    for cat in board:
        assert [c["value"] for c in cat["clues"]] == VALUES, cat["slug"]


def test_scam_column_points_at_real_bank_questions(board, bank_ids):
    scam = next(cat for cat in board if cat["is_scam_column"])
    codes = [c["trivia_code"] for c in scam["clues"]]
    assert len(set(codes)) == 5
    assert set(codes) <= bank_ids


def test_fun_clues_are_complete(board):
    for c in fun_clues(board):
        assert len(c["choices"]) == 4
        assert len(set(c["choices"])) == 4
        assert c["answer"] in c["choices"]
        assert c["question"].strip() and c["explanation"].strip()
        assert "media_url" in c


def test_fun_answers_are_spread_across_positions(board):
    positions = Counter(c["choices"].index(c["answer"]) for c in fun_clues(board))
    assert max(positions.values()) / sum(positions.values()) <= 0.4, positions


def test_longest_choice_does_not_give_answers_away(board):
    clues = fun_clues(board)
    longest = sum(max(c["choices"], key=len) == c["answer"] for c in clues)
    assert longest <= len(clues) / 3


def test_surprises_hide_only_in_fun_columns(board, texts):
    scam = next(cat for cat in board if cat["is_scam_column"])
    assert not any("surprise_code" in c for c in scam["clues"])
    codes = [c["surprise_code"] for c in fun_clues(board) if "surprise_code" in c]
    assert 2 <= len(codes) <= 4
    assert len(set(codes)) == len(codes)
    assert set(codes) <= set(texts)


def test_no_column_has_two_surprises(board):
    for cat in board:
        assert sum("surprise_code" in c for c in cat["clues"]) <= 1, cat["slug"]


def test_scam_text_actions_split_into_wins_and_losses(texts):
    actions = set(load("scam_texts.json")["actions"])
    for t in texts.values():
        wins, losses = set(t["win_actions"]), set(t["lose_actions"])
        assert wins and losses
        assert not wins & losses
        assert wins | losses <= actions
        assert "Block sender" in wins
        assert t["explanation"].strip()


def test_scam_texts_use_fictional_numbers_and_links(texts):
    for t in texts.values():
        assert re.fullmatch(r"\(555\) 010-01\d\d", t["sender"]), t["code"]
        for host in re.findall(r"https?://([^/\s]+)", t["body"]):
            assert host.endswith(".example"), host
        assert not re.search(r"@\w", t["body"])


def test_scam_texts_with_a_link_lose_on_tapping_it(texts):
    for t in texts.values():
        if "http" in t["body"]:
            assert "Tap the link" in t["lose_actions"]
        else:
            assert "Tap the link" not in t["win_actions"] + t["lose_actions"]
