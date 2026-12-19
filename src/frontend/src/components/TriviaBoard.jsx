import { useEffect, useRef, useState } from "react";
import { actOnSurprise, answerSquare, getBoard, openSquare } from "../api.js";
import { ErrorNote, Loading } from "./Status.jsx";
import { useApi } from "./useApi.js";

// The trivia board. Pick a square, answer it, and the score goes up when you get
// it right. A few squares hide a surprise text instead of a question: block it,
// delete it or report it and you get the points. Nothing ever takes points away.
// The score only lives on this page, so nothing about the player is saved.
export default function TriviaBoard() {
  const { data: board, error, loading, retry } = useApi(getBoard, []);
  const [score, setScore] = useState(0);
  const [used, setUsed] = useState(() => new Set());
  const [open, setOpen] = useState(null); // { square, column } while a square is showing
  const [opening, setOpening] = useState(null);
  const [openError, setOpenError] = useState(null);
  const lastSquare = useRef(null);

  async function pick(column, square, button) {
    lastSquare.current = button;
    setOpening(square.id);
    setOpenError(null);
    try {
      setOpen({ column: column.title, square: await openSquare(square.id) });
    } catch (e) {
      setOpenError(e.message);
    } finally {
      setOpening(null);
    }
  }

  function done(result) {
    setScore((s) => s + result.points_awarded);
    setUsed((u) => new Set(u).add(open.square.id));
  }

  function backToBoard() {
    setOpen(null);
    // Put the keyboard back where the player left off. The square they just played
    // is blank and disabled now, so land on the next one they can still pick.
    requestAnimationFrame(() => {
      const squares = [...document.querySelectorAll("button.board-square")];
      const from = squares.indexOf(lastSquare.current);
      const next = [...squares.slice(from + 1), ...squares.slice(0, from)].find((b) => !b.disabled);
      next?.focus();
    });
  }

  return (
    <div className="page page-wide">
      <h1 className="display">Trivia game</h1>
      <p className="lede">
        Five categories of things you already know and love, plus one on scams. Watch out: a few squares hide a
        surprise.
      </p>
      <p className="score" aria-live="polite">
        Score: <strong>{score.toLocaleString()}</strong>
      </p>
      {loading && <Loading what="the board" />}
      {error && <ErrorNote message={error} onRetry={retry} />}
      {openError && <p className="feedback-error">{openError}</p>}
      {open && <SquarePanel key={open.square.id} {...open} onDone={done} onBack={backToBoard} />}
      {board && (
        <ul className="board" hidden={!!open}>
          {board.map((column) => (
            <li key={column.id} className="board-column">
              <h2 className="board-title">{column.title}</h2>
              <ol className="board-squares">
                {column.squares.map((square) => {
                  const isUsed = used.has(square.id);
                  return (
                    <li key={square.id}>
                      <button
                        type="button"
                        className="board-square"
                        disabled={isUsed || opening !== null}
                        aria-label={`${column.title} for ${square.value}${isUsed ? ", already played" : ""}`}
                        onClick={(e) => pick(column, square, e.currentTarget)}
                      >
                        {isUsed ? "" : square.value}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SquarePanel({ column, square, onDone, onBack }) {
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const heading = useRef(null);

  useEffect(() => heading.current?.focus(), []);

  async function send(call) {
    setBusy(true);
    setError(null);
    try {
      const r = await call();
      setResult(r);
      onDone(r);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const surprise = square.kind === "scam_text";

  return (
    <section className={`square-panel ${surprise ? "is-surprise" : ""}`} aria-labelledby="square-heading">
      <h2 id="square-heading" ref={heading} tabIndex={-1} className="square-heading">
        {surprise ? "Your phone just buzzed" : `${column} for ${square.value}`}
      </h2>

      {surprise ? (
        <div className="phone" role="group" aria-label="New text message">
          <p className="phone-sender">{square.sender}</p>
          <p className="phone-bubble">{square.body}</p>
          <div className="phone-actions">
            {square.actions.map((action) => (
              <button
                key={action}
                type="button"
                className="phone-action"
                disabled={!!result || busy}
                onClick={() => send(() => actOnSurprise(square.id, action))}
              >
                {action}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <p className="square-question">{square.question}</p>
          <div className="choices">
            {square.choices.map((choice) => (
              <button
                key={choice}
                type="button"
                className={`choice choice-button ${result && choice === result.answer ? "is-right" : ""}`}
                disabled={!!result || busy}
                onClick={() => send(() => answerSquare(square.id, choice))}
              >
                {choice}
              </button>
            ))}
          </div>
        </>
      )}

      <div aria-live="polite">
        {error && <p className="feedback-error">{error}</p>}
        {result && (
          <div className={`feedback ${result.correct ? "feedback-right" : "feedback-wrong"}`}>
            <p className="feedback-head">
              {surprise
                ? result.correct
                  ? `Good call. That's +${result.points_awarded.toLocaleString()}.`
                  : `That's what the scammer wanted. The safe moves are: ${result.answer}.`
                : result.correct
                  ? `That's right! +${result.points_awarded.toLocaleString()}.`
                  : `Not this time. It's "${result.answer}."`}
            </p>
            <p>{result.explanation}</p>
          </div>
        )}
      </div>

      {(result || error) && (
        <button type="button" className="button" onClick={onBack}>
          Back to the board
        </button>
      )}
    </section>
  );
}
