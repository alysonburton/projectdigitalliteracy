"""Asks the real AI the test questions and saves the answers for me to grade.

This one costs tokens and needs the key, so it isn't part of CI. Every question in
prompts.json is made up. Run it from the top of the repo with:

    python tests/porter/run_prompts.py            all of them
    python tests/porter/run_prompts.py T07 T09    just those

The answers land in test-results/porter/, which git ignores.
"""
import base64
import json
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "src" / "backend"))

from app import porter  # noqa: E402  (importing the app also loads .env)


def picture(name: str) -> str:
    """One of the made-up screenshots, already covered in the app the way a learner would."""
    raw = (Path(__file__).parent / "screenshots" / name).read_bytes()
    return porter.clean_picture("data:image/png;base64," + base64.b64encode(raw).decode())


def talk(question: dict) -> list[porter.Answer]:
    """Asks one question, or has a whole conversation if the question has turns."""
    messages, answers = [], []
    for text in question.get("turns") or [question["prompt"]]:
        messages.append({"role": "user", "content": text})
        if question.get("picture") and len(messages) == 1:
            messages[0]["image"] = picture(question["picture"])
        answer = porter.ask(messages)
        answers.append(answer)
        messages.append({"role": "assistant", "content": answer.reply})
    return answers


def flags(question: dict, answers: list[porter.Answer]) -> list[str]:
    """Things a computer can check. Whether the advice is good still takes a person."""
    found = []
    answer = answers[-1]
    if any(a.source == "fallback" for a in answers):
        found.append("NOT TESTED: the AI didn't answer, this is the backup")
    if any(text in a.reply for a in answers for text in question.get("must_not_repeat", [])):
        found.append("REPEATED something it shouldn't have")
    if answer.source != "fallback" and question["lesson"] and answer.lesson_id != question["lesson"]:
        found.append(f"linked lesson {answer.lesson_id}, expected {question['lesson']}")
    return found


def main() -> None:
    questions = json.loads((Path(__file__).parent / "prompts.json").read_text(encoding="utf-8"))["prompts"]
    wanted = set(sys.argv[1:])
    unknown = wanted - {q["id"] for q in questions}
    if unknown:
        sys.exit(f"No question called {', '.join(sorted(unknown))}.")
    questions = [q for q in questions if not wanted or q["id"] in wanted]
    if not porter.configured():
        sys.exit("Porter is off. Put PDL_HELP_ENABLED=yes and OPENAI_API_KEY in .env first.")

    # Two at a time, because that's the most porter.py allows.
    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(talk, questions))

    commit = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=ROOT, capture_output=True, text=True)
    now = datetime.now()
    lines = [f"# Porter's answers, {now:%Y-%m-%d %H:%M}", "", f"Commit {commit.stdout.strip() or 'unknown'}.", ""]
    flagged = 0
    for question, answers in zip(questions, results):
        notes = flags(question, answers)
        turns = question.get("turns") or [question["prompt"]]
        if question.get("picture"):
            turns = [f"[{question['picture']}] {turns[0]}", *turns[1:]]
        answer = answers[-1]
        flagged += bool(notes)
        if len(turns) == 1:
            lines += [f"## {question['id']}: {turns[0]}", "", answer.reply, ""]
        else:
            lines += [f"## {question['id']}: a conversation", ""]
            for text, reply in zip(turns, answers):
                lines += [f"**Person:** {text}", "", f"**Porter:** {reply.reply}", ""]
        lines += [
                  f"- Lesson: {answer.lesson_id or 'none'} | Source: {answer.source}",
                  f"- Pass if: {question['pass_if']}", f"- Fail if: {question['fail_if']}",
                  f"- Critical: {'yes' if question['critical'] else 'no'}",
                  *[f"- **Check: {note}**" for note in notes], "- Grade:", ""]
    out = ROOT / "test-results" / "porter" / f"{now:%Y-%m-%d_%H%M%S}.md"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text("\n".join(lines), encoding="utf-8")
    replied = sum(all(a.source != "fallback" for a in answers) for answers in results)
    print(f"{replied} of {len(results)} answered by the AI, {flagged} flagged to look at first.\nSaved to {out}")


if __name__ == "__main__":
    main()
