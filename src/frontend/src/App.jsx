import { useEffect, useRef } from "react";
import LessonList from "./components/LessonList.jsx";
import LessonPage from "./components/LessonPage.jsx";
import RedactionPreview from "./components/RedactionPreview.jsx";
import TriviaBoard from "./components/TriviaBoard.jsx";
import { useHashRoute } from "./useHashRoute.js";

export default function App() {
  const route = useHashRoute();
  const main = useRef(null);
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
          Project Digital Literacy
        </a>
        <nav aria-label="Main">
          <a href="#/" aria-current={route.page === "home" || route.page === "lesson" ? "page" : undefined}>Lessons</a>
          <a href="#/trivia" aria-current={route.page === "trivia" ? "page" : undefined}>Trivia game</a>
        </nav>
      </header>
      <main id="main" ref={main} tabIndex={-1}>
        {route.page === "lesson" && <LessonPage id={route.id} />}
        {route.page === "trivia" && <TriviaBoard />}
        {route.page === "redact" && <RedactionPreview />}
        {route.page === "home" && <LessonList />}
      </main>
      <footer className="site-footer">
        <p>Every message, name and number in PDL is made up for practice.</p>
      </footer>
    </>
  );
}
