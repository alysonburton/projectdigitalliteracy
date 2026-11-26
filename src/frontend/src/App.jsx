import { useEffect, useRef } from "react";
import LessonList from "./components/LessonList.jsx";
import LessonPage from "./components/LessonPage.jsx";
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
        Skip to the lesson
      </a>
      <header className="site-header">
        <a className="wordmark" href="#/">
          Project Digital Literacy
        </a>
      </header>
      <main id="main" ref={main} tabIndex={-1}>
        {route.page === "lesson" ? <LessonPage id={route.id} /> : <LessonList />}
      </main>
      <footer className="site-footer">
        <p>Every message, name and number in these lessons is made up for practice.</p>
      </footer>
    </>
  );
}
