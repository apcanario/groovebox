import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// "single" mode inlines everything into one HTML file (used for quick previews).
export default defineConfig(({ mode }) => ({
  base: "./",
  // Preact from G2: JSX compiles to preact/jsx-runtime.
  oxc: { jsx: { runtime: "automatic", importSource: "preact" } },
  plugins: mode === "single" ? [viteSingleFile()] : [],
  // Unit tests read the stylesheets as text (look.test.ts, look6.test.ts): without the include vitest gives a ?raw CSS
  // import as an empty string (L1 review M1: tried, six look6 tests failed on an empty stylesheet).
  test: { css: { include: [/style\.css/, /look6\.css/, /tokens\.css/] } },
  build: { target: "es2022", chunkSizeWarningLimit: 1200 },
}));
