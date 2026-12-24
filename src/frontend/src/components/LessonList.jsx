import { getLessons } from "../api.js";
import { ErrorNote, Loading } from "./Status.jsx";
import { useApi } from "./useApi.js";

export default function LessonList() {
  const { data: lessons, error, loading, retry } = useApi(getLessons, []);

  return (
    <div className="page">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <p className="eyebrow">Learn at your own pace</p>
          <h1 id="home-title" className="display">Spot scams.<br />Know what to&nbsp;do.</h1>
          <p className="lede">Build confidence with short lessons and fictional messages you can safely practice on. Nothing here is timed.</p>
        </div>
        <div className="hero-art hero-porter">
          <img src={import.meta.env.BASE_URL + "porter/porter-confidence.png"} alt="Porter in his indigo top hat, stepping up with a gold felt star" width="820" height="820" />
        </div>
      </section>
      <section className="section" aria-labelledby="lessons-title">
        <p className="eyebrow">The learning library</p>
        <h2 id="lessons-title">Lessons</h2>
        {loading && <Loading what="lessons" />}
        {error && <ErrorNote message={error} onRetry={retry} />}
        {lessons && (
          <ol className="lesson-list">
            {lessons.map((lesson, i) => (
              <li key={lesson.id} className="lesson-card">
                <span className="lesson-number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <div className="lesson-card-copy">
                  <h3><a href={`#/lessons/${lesson.id}`}>{lesson.title}<span className="card-arrow" aria-hidden="true">↗</span></a></h3>
                  <p>{lesson.summary}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
