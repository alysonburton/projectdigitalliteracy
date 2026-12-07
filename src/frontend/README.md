# Frontend

React + Vite. Every screen has to work with a keyboard alone, keep a visible focus ring, hold up at 200% zoom, and stay readable for someone who's tired or nervous. That's the bar, not a nice-to-have.

## Run it

Start the backend first (see `src/backend/README.md`), then in a second terminal, with Node 20 or newer:

```bash
cd src/frontend
cp .env.example .env        # only needed if the API isn't on http://localhost:8000
npm install
npm run dev
```

Then open http://localhost:5173. `npm run build` makes the production files in `dist/`.

## What's where

| File | Job |
| --- | --- |
| `index.html` | The one HTML page. React fills in `#root` |
| `src/main.jsx` | Starts React and loads the fonts and styles |
| `src/App.jsx` | Header, skip link, footer, and which screen to show |
| `src/useHashRoute.js` | Reads the address after `#` to pick the screen |
| `src/api.js` | Every call to the backend, plus plain-English error messages |
| `src/components/LessonList.jsx` | The list of lessons |
| `src/components/LessonPage.jsx` | One lesson: the text, the practice questions and the picture spots |
| `src/components/splitLesson.js` | Cuts the lesson text at each practice and picture marker |
| `src/components/Practice.jsx` | One practice question and its feedback |
| `src/components/Illustration.jsx` | Holds a picture's spot until the art is ready |
| `src/components/TriviaBoard.jsx` | The trivia board, read-only until the game itself lands |
| `src/styles.css` | The Felt Board look, including night mode |

## Dependencies, and why each one is here

- `react`, `react-dom`: the UI library the capstone plan names.
- `react-markdown`: turns the lesson Markdown into real headings and lists without ever running HTML from the text.
- `@fontsource/atkinson-hyperlegible`, `@fontsource/chango`: the two typefaces, bundled so the page doesn't call Google to load them.
- `vite`, `@vitejs/plugin-react` (dev only): the dev server and the build.
