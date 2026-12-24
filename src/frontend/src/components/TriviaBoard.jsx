import { useId, useRef, useState } from "react";
import { actOnSurprise, answerSquare, getBoard, openSquare } from "../api.js";
import IncomingMessage from "./IncomingMessage.jsx";
import { ErrorNote, Loading } from "./Status.jsx";
import { useApi } from "./useApi.js";
import "../trivia-flow.css";

const CATEGORY_ART = {
  "tv-60s": "#e8bf8a",
  "stars-70s": "#ed9e9b",
  "hits-60s-70s": "#efb273",
  movies: "#dcc0ec",
  "around-the-house": "#cddd9b",
  "scam-awareness": "#f2a58d",
};

// The trivia board. Pick a square, answer it, and the score goes up when you get
// it right. A few squares hide a surprise text instead of a question: block it,
// delete it or report it and you get the points. Nothing ever takes points away.
// The score only lives on this page, so nothing about the player is saved.
export default function TriviaBoard() {
  const { data: board, error, loading, retry } = useApi(getBoard, []);
  const [total, setTotal] = useState(0);
  const [used, setUsed] = useState({});
  const [tile, setTile] = useState(null);
  const [round, setRound] = useState(null);
  const [result, setResult] = useState(null);
  const [roundError, setRoundError] = useState("");
  const [busy, setBusy] = useState(false);
  const dialog = useRef(null);
  const opener = useRef(null);
  const requestKey = useRef(0);
  const submitting = useRef(false);
  const roundTitle = useRef(null);
  const feedback = useRef(null);
  const titleId = useId();

  async function selectTile(square, column, trigger) {
    if (used[square.id]) return;
    const thisRequest = ++requestKey.current;
    opener.current = trigger;
    submitting.current = false;
    setTile({ ...square, category: column.title });
    setRound(null);
    setResult(null);
    setRoundError("");
    setBusy(false);
    if (!dialog.current.open) dialog.current.showModal();
    try {
      const next = await openSquare(square.id);
      if (requestKey.current !== thisRequest || !dialog.current?.open) return;
      setRound(next);
      requestAnimationFrame(() => roundTitle.current?.focus({ preventScroll: true }));
    } catch {
      if (requestKey.current === thisRequest) setRoundError("That square didn’t open. Return to the board and try it again.");
    }
  }

  async function act(selection) {
    if (!tile || !round || submitting.current || result) return false;
    const thisRequest = requestKey.current;
    submitting.current = true;
    setBusy(true);
    setRoundError("");
    try {
      const send = round.kind === "scam_text" ? actOnSurprise : answerSquare;
      const outcome = await send(tile.id, selection);
      if (requestKey.current !== thisRequest) return false;
      setResult(outcome);
      setUsed(previous => ({ ...previous, [tile.id]: true }));
      setTotal(previous => previous + outcome.points_awarded);
      requestAnimationFrame(() => feedback.current?.focus());
      return true;
    } catch {
      if (requestKey.current === thisRequest) setRoundError("Your answer didn’t come through. Try that move again.");
      return false;
    } finally {
      if (requestKey.current === thisRequest) {
        submitting.current = false;
        setBusy(false);
      }
    }
  }

  function closeRound() {
    if (!submitting.current) dialog.current.close();
  }

  function closed() {
    ++requestKey.current;
    // Put the keyboard back where the player left off. If they just played that
    // square, land on the next one they can still pick.
    const squares = [...document.querySelectorAll("button.board-square")];
    const from = squares.indexOf(opener.current);
    const next = result
      ? [...squares.slice(from + 1), ...squares.slice(0, from)].find((b) => !b.hasAttribute("aria-disabled"))
      : null;
    (next ?? opener.current)?.focus({ preventScroll: !next });
  }

  function resetGame() {
    setUsed({});
    setTotal(0);
  }

  const message = round?.kind === "scam_text";

  return (
    <div className="page page-wide">
      <header className="trivia-intro">
        <div>
          <p className="eyebrow">Digital Confidence Club / Trivia</p>
          <h1 className="display">The Throwback Round</h1>
          <p className="lede">Which category would you go for first?</p>
        </div>
        {board && <p className="trivia-score" aria-live="polite"><span>Score</span><strong>{total.toLocaleString()}</strong></p>}
      </header>
      {loading && <Loading what="the board" />}
      {error && <ErrorNote message={error} onRetry={retry} />}
      {board && (
        <>
          <ul className="board">
            {board.map((column) => (
              <li key={column.id} className="board-column" style={{ "--category-accent": CATEGORY_ART[column.slug] }}>
                <header className="board-cover">
                  {CATEGORY_ART[column.slug] && (
                    <img className="board-art" src={import.meta.env.BASE_URL + "trivia/" + column.slug + ".svg"}
                      alt="" width="200" height="145" />
                  )}
                  <h2 className="board-title">{column.title}</h2>
                </header>
                <ol className="board-squares">
                  {column.squares.map((square) => (
                    <li key={square.id} className="board-square-slot">
                      <button type="button" className="board-square" aria-haspopup="dialog"
                        aria-label={column.title + ", " + square.value + " points" + (used[square.id] ? ", played" : "")}
                        aria-disabled={used[square.id] || undefined} onClick={e => selectTile(square, column, e.currentTarget)}>
                        {used[square.id] ? <span className="tile-played">Played</span> : square.value}
                      </button>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
          {Object.keys(used).length === board.reduce((n, column) => n + column.squares.length, 0) && (
            <button type="button" className="button button-quiet" onClick={resetGame}>Play a new board</button>
          )}
        </>
      )}
      <dialog ref={dialog} aria-labelledby={titleId} className={"trivia-dialog" + (message ? " trivia-dialog-message" : "")}
        onClose={closed} onCancel={event => { if (submitting.current) event.preventDefault(); }}>
        <header className="trivia-dialog-nav">
          <h2 id={titleId} tabIndex={-1} ref={roundTitle}>{message ? "Incoming message" : tile ? tile.category : "Trivia"}</h2>
          <button type="button" className="button button-quiet" disabled={busy} onClick={closeRound}>
            {result ? "Back to board" : "Return to board"}
          </button>
        </header>
        {!round && !roundError && <p role="status">Opening square…</p>}
        {message && !result && <IncomingMessage key={tile.id} event={round} onAction={act} disabled={busy} />}
        {message && !result && <p className="trivia-simulation-note">In-game message. No real link opens and nothing is sent.</p>}
        {round?.kind === "question" && !result && (
          <div className="trivia-question">
            <p className="eyebrow">{tile.value} points</p>
            <h3>{round.question}</h3>
            <ul className="trivia-answers">
              {round.choices.map(choice => <li key={choice}><button type="button" className="button button-quiet"
                onClick={() => act(choice)} disabled={busy}>{choice}</button></li>)}
            </ul>
          </div>
        )}
        {roundError && <p role="alert" className="feedback-error">{roundError}</p>}
        {result && (
          <section className="trivia-result" aria-labelledby={titleId + "-result"}>
            <h3 tabIndex={-1} ref={feedback} id={titleId + "-result"}>
              {result.correct ? message ? "That protects you." : "You got it." : message ? "That gives the sender an opening." : "Not this one."}
            </h3>
            {!message && !result.correct && <p>The answer is <strong>{result.answer}</strong>.</p>}
            <p>{result.explanation}</p>
            <p className="trivia-earned">{result.points_awarded > 0 ? "+" + result.points_awarded + " points" :
              "No points added. You keep the points you’ve earned."}</p>
          </section>
        )}
      </dialog>
    </div>
  );
}
