import { createReadStream, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The files that read the words in a screenshot. By default Tesseract downloads
// them from another company's server, so I serve them from here instead. That
// way adding a screenshot doesn't make the browser contact anyone else.
const require = createRequire(import.meta.url);
const from = (pkg, ...rest) => join(dirname(require.resolve(`${pkg}/package.json`)), ...rest);
const READER_FILES = {
  "worker.min.js": from("tesseract.js", "dist", "worker.min.js"),
  "eng.traineddata.gz": from("@tesseract.js-data/eng", "4.0.0_best_int", "eng.traineddata.gz"),
};
// The browser picks one of these three, depending on what it supports.
for (const kind of ["", "-simd", "-relaxedsimd"]) {
  const name = `tesseract-core${kind}-lstm.wasm.js`;
  READER_FILES[name] = from("tesseract.js-core", name);
}

function screenshotReader() {
  return {
    name: "screenshot-reader",
    configureServer(server) {
      server.middlewares.use("/reader", (req, res, next) => {
        const name = req.url.split("?")[0].slice(1);
        if (!Object.hasOwn(READER_FILES, name)) return next();
        res.setHeader("Content-Type", name.endsWith(".js") ? "text/javascript" : "application/octet-stream");
        createReadStream(READER_FILES[name]).pipe(res);
      });
    },
    generateBundle() {
      for (const [name, path] of Object.entries(READER_FILES)) {
        this.emitFile({ type: "asset", fileName: `reader/${name}`, source: readFileSync(path) });
      }
    },
  };
}

// The React plugin handles JSX and fast refresh while I'm editing.
export default defineConfig({
  plugins: [react(), screenshotReader()],
  server: { port: 5173, strictPort: true },
});
