import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Fonts are bundled with the app instead of loaded from Google, so the page
// never calls an outside server just to draw its letters.
import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import "@fontsource/atkinson-hyperlegible/400-italic.css";
import "@fontsource/chango/400.css";
import "./styles.css";

import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
