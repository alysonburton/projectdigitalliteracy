import { getBoard } from "../api.js";
import { ErrorNote, Loading } from "./Status.jsx";
import { useApi } from "./useApi.js";

// The trivia board, read-only for now. It shows the six columns and what each
// square is worth. Picking a square comes with the game itself in the next milestone.
export default function TriviaBoard() {
  const { data: board, error, loading, retry } = useApi(getBoard, []);

  return (
    <div className="page page-wide">
      <h1 className="display">Trivia game</h1>
      <p className="lede">
        Five categories of things you already know and love, plus one on scams. Watch out: a few squares hide a
        surprise.
      </p>
      {loading && <Loading what="the board" />}
      {error && <ErrorNote message={error} onRetry={retry} />}
      {board && (
        <>
          <ul className="board">
            {board.map((column) => (
              <li key={column.id} className="board-column">
                <h2 className="board-title">{column.title}</h2>
                <ol className="board-squares">
                  {column.squares.map((square) => (
                    <li key={square.id} className="board-square">
                      {square.value}
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
          <p className="board-note">Picking squares and keeping score come next. For now, this is the board.</p>
        </>
      )}
    </div>
  );
}
