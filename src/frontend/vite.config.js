import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The React plugin handles JSX and fast refresh while I'm editing. Nothing else is configured on purpose.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
});
