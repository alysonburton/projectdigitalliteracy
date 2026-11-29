import { useId, useState } from "react";
import { checkAnswer } from "../api.js";

// One practice question. The right answer isn't in the browser until someone
// picks, so the check goes to the server and comes back with the reason.
export default function Practice({ lessonId, scenario }) {
  const [choice, setChoice] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [checking, setChecking] = useState(false);
  const name = useId();

  async function onSubmit(event) {
    event.preventDefault();
    if (!choice) {
      setError("Pick one of the answers first.");
      return;
    }
    setChecking(true);
    setError(null);
    try {
      setResult(await checkAnswer(lessonId, scenario.id, choice));
    } catch (e) {
      setError(e.message);
    } finally {
      setChecking(false);
    }
  }

  function tryAgain() {
    setChoice(null);
    setResult(null);
    setError(null);
  }

  return (
    <form className="practice" onSubmit={onSubmit} aria-label="Practice question">
      <p className="practice-tag" aria-hidden="true">
        Your turn
      </p>
      <fieldset disabled={!!result || checking}>
        <legend className="practice-prompt">{scenario.prompt}</legend>
        <div className="choices">
          {scenario.choices.map((text) => {
            const isPicked = choice === text;
            const mark = result && (text === result.correct_choice ? "is-right" : isPicked ? "is-wrong" : "");
            return (
              <label key={text} className={`choice ${isPicked ? "is-picked" : ""} ${mark || ""}`}>
                <input
                  type="radio"
                  name={name}
                  value={text}
                  checked={isPicked}
                  onChange={() => setChoice(text)}
                />
                <span>{text}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {!result && (
        <button type="submit" className="button" disabled={checking}>
          {checking ? "Checking…" : "Check my answer"}
        </button>
      )}

      <div className="practice-feedback" aria-live="polite">
        {error && <p className="feedback-error">{error}</p>}
        {result && (
          <div className={`feedback ${result.correct ? "feedback-right" : "feedback-wrong"}`}>
            <p className="feedback-head">
              {result.correct ? "That's the safer move." : `Not quite. The safer move is "${result.correct_choice}".`}
            </p>
            <p>{result.rationale}</p>
            <button type="button" className="button button-quiet" onClick={tryAgain}>
              Try this one again
            </button>
          </div>
        )}
      </div>
    </form>
  );
}
