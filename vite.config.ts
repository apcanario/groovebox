import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// "single" mode inlines everything into one HTML file (used for quick previews).
export default defineConfig(({ mode }) => ({
  base: "./",
  // Preact from G2: JSX compiles to preact/jsx-runtime.
  oxc: { jsx: { runtime: "automatic", importSource: "preact" } },
  plugins: mode === "single" ? [viteSingleFile()] : [],
  // Unit tests read the stylesheets as text (look.test.ts, lookStyle.test.ts): without the include vitest gives a ?raw CSS
  // import as an empty string (L1 review M1: tried, six tests failed on an empty stylesheet).
  // The time limit only stops a test that hangs. The seed loops of the leads take 3 to 4 s here, and on a busy GitHub machine
  // one passed vitest's own 5 s (red by chance, 23 Dec 2026).
  test: { testTimeout: 30_000, css: { include: [/style\.css/, /tokens\.css/] } },
  build: { target: "es2022", chunkSizeWarningLimit: 1200 },
}));
