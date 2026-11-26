import Markdown from "react-markdown";
import { getLesson } from "../api.js";
import Illustration from "./Illustration.jsx";
import Practice from "./Practice.jsx";
import { splitLesson } from "./splitLesson.js";
import { ErrorNote, Loading } from "./Status.jsx";
import { useApi } from "./useApi.js";

// react-markdown turns the lesson text into real headings, lists and quotes.
// skipHtml means any HTML in the text is dropped instead of run.
function LessonText({ text }) {
  return <Markdown skipHtml>{text}</Markdown>;
}

export default function LessonPage({ id }) {
  const { data: lesson, error, loading, retry } = useApi(() => getLesson(id), [id]);

  if (loading) return <div className="page"><Loading what="the lesson" /></div>;
  if (error) {
    return (
      <div className="page">
        <ErrorNote message={error} onRetry={retry} />
        <p><a href="#/">Back to all lessons</a></p>
      </div>
    );
  }

  return (
    <article className="page lesson">
      <p className="crumb">
        <a href="#/">All lessons</a>
      </p>
      <h1 className="display">{lesson.title}</h1>
      <p className="lede">{lesson.summary}</p>
      {splitLesson(lesson.body_md).map((part, i) => {
        if (part.kind === "text") return <LessonText key={i} text={part.text} />;
        if (part.kind === "illustration") return <Illustration key={i} alt={part.alt} />;
        const scenario = lesson.scenarios[part.number - 1];
        return scenario ? (
          <Practice key={i} lessonId={lesson.id} scenario={scenario} />
        ) : null;
      })}
      <p className="lesson-end">
        <a href="#/">Back to all lessons</a>
      </p>
    </article>
  );
}
