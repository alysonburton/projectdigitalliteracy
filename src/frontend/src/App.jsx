import { useEffect, useRef, useState } from "react";
import AskPorter from "./components/AskPorter.jsx";
import LessonList from "./components/LessonList.jsx";
import LessonPage from "./components/LessonPage.jsx";
import RedactionPreview from "./components/RedactionPreview.jsx";
import TriviaBoard from "./components/TriviaBoard.jsx";
import { useHashRoute } from "./useHashRoute.js";

export default function App() {
  const route = useHashRoute();
  const main = useRef(null);
  const [largeText, setLargeText] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle("large-text", largeText);
    return () => document.documentElement.classList.remove("large-text");
  }, [largeText]);
  const firstRender = useRef(true);

  // When the screen changes, move keyboard and screen reader focus to the new
  // content, the same way a normal page load would.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo(0, 0);
    main.current?.focus();
  }, [route.page, route.id]);

  return (
    <>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>
        Skip to main content
      </a>
      <header className="site-header">
        <a className="wordmark" href="#/">
          <span className="brand-mark" aria-hidden="true">PDL</span>
          <span>Project Digital Literacy</span>
        </a>
        <nav aria-label="Main">
          <a href="#/" aria-current={route.page === "home" || route.page === "lesson" ? "page" : undefined}>Lessons</a>
          <a href="#/trivia" aria-current={route.page === "trivia" ? "page" : undefined}>Trivia</a>
          <a href="#/help" aria-current={route.page === "help" ? "page" : undefined}>Ask Porter</a>
          <button className="text-size" type="button" aria-pressed={largeText} onClick={() => setLargeText(!largeText)}>Larger text</button>
        </nav>
      </header>
      <main id="main" ref={main} tabIndex={-1}>
        {route.page === "lesson" && <LessonPage id={route.id} />}
        {route.page === "trivia" && <TriviaBoard />}
        {route.page === "redact" && <RedactionPreview />}
        {route.page === "help" && <AskPorter />}
        {route.page === "home" && <LessonList />}
      </main>
      <footer className="site-footer">
        <p><strong>Project Digital Literacy</strong></p>
        <p>Every message, name and number in PDL is made up for practice.</p>
      </footer>
    </>
  );
}
