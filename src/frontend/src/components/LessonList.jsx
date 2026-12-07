import { getLessons } from "../api.js";
import { ErrorNote, Loading } from "./Status.jsx";
import { useApi } from "./useApi.js";

export default function LessonList() {
  const { data: lessons, error, loading, retry } = useApi(getLessons, []);

  return (
    <div className="page">
      <h1 className="display">Lessons</h1>
      <p className="lede">
        Short lessons on spotting scams and checking what's real. Go at your own pace. Nothing here is timed.
      </p>
      {loading && <Loading what="lessons" />}
      {error && <ErrorNote message={error} onRetry={retry} />}
      {lessons && (
        <ol className="lesson-list">
          {lessons.map((lesson) => (
            <li key={lesson.id} className="lesson-card">
              <h2>
                <a href={`#/lessons/${lesson.id}`}>{lesson.title}</a>
              </h2>
              <p>{lesson.summary}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
