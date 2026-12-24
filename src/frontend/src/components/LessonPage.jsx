import Markdown from "react-markdown";
import { getLesson } from "../api.js";
import Illustration from "./Illustration.jsx";
import Practice from "./Practice.jsx";
import { splitLesson } from "./splitLesson.js";
import { ErrorNote, Loading } from "./Status.jsx";
import { useApi } from "./useApi.js";

// react-markdown turns the lesson text into real headings, lists and quotes.
// skipHtml means any HTML in the text is dropped instead of run.
const RECOVERY_TITLE = "Already clicked or replied?";
const RECOVERY_HEADING = /^## Already clicked or replied\?\s*$/m;

function stepHeading(label) {
  return /^1\) Stop\b/.test(label) ? "lesson-step-stop"
    : /^2\) Check\b/.test(label) ? "lesson-step-check"
    : /^3\) Verify\b/.test(label) ? "lesson-step-verify" : undefined;
}

const lessonHeadings = {
  h2({ children }) {
    return children === RECOVERY_TITLE ? (
      <h2 id="lesson-recovery" tabIndex={-1}>{children}</h2>
    ) : <h2 className={typeof children === "string" ? stepHeading(children) : undefined}>{children}</h2>;
  },
};

function LessonText({ text }) {
  return <Markdown skipHtml components={lessonHeadings}>{text}</Markdown>;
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

  const parts = splitLesson(lesson.body_md);

  const hasRecovery = RECOVERY_HEADING.test(lesson.body_md);
  function jumpTo(targetId) {
    const target = document.getElementById(targetId);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "start" });
  }

  return (
    <article className="page lesson-page">
      <p className="crumb">
        <a href="#/">All lessons</a>
      </p>
      <header className="lesson-intro">
        <div>
          <p className="eyebrow">Learn / Lesson {id}</p>
          <h1 className="display">{lesson.title}</h1>
          <p className="lede">{lesson.summary}</p>
        </div>
      </header>
      <div className="lesson lesson-copy-read">
        {hasRecovery && <p className="lesson-help-link"><a href="#lesson-recovery" onClick={event => {
          event.preventDefault();
          jumpTo("lesson-recovery");
        }}>Already clicked or replied?</a></p>}
        {parts.map((part, i) => {
          if (part.kind === "text") return <LessonText key={i} text={part.text} />;
          if (part.kind === "illustration") {
            return <Illustration key={i} alt={part.alt} />;
          }
          if (part.kind === "reveal") {
            return (
              <details key={i} className="lesson-reveal">
                <summary>{part.label}</summary>
                <div className="lesson-reveal-text"><LessonText text={part.text} /></div>
              </details>
            );
          }
          const scenario = lesson.scenarios[part.number - 1];
          if (!scenario) return null;
          const anchor = `practice-${id}-${part.number}`;
          return <Practice key={i} lessonId={lesson.id} scenario={scenario} anchor={anchor} />;
        })}
      </div>
      <p className="lesson-end">
        <a href="#/">Back to all lessons</a>
      </p>
    </article>
  );
}
