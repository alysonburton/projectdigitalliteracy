import { useEffect, useState } from "react";

// A few screens don't need a routing library. The part of the address after #
// says which screen to show, and the browser's back button just works.
export function parseRoute(hash) {
  const match = hash.match(/^#\/lessons\/(\d+)$/);
  if (match) return { page: "lesson", id: Number(match[1]) };
  if (hash === "#/trivia") return { page: "trivia" };
  if (hash === "#/help") return { page: "help" };
  if (hash === "#/redact") return { page: "redact" };
  return { page: "home" };
}

export function useHashRoute() {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}
