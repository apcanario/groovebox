import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// "single" mode inlines everything into one HTML file (used for quick previews).
export default defineConfig(({ mode }) => ({
  base: "./",
  // Preact from G2: JSX compiles to preact/jsx-runtime.
  oxc: { jsx: { runtime: "automatic", importSource: "preact" } },
  plugins: mode === "single" ? [viteSingleFile()] : [],
  // Unit tests read the stylesheets as text (src/ui/look.test.ts: one typeface, sentence case; look6.test.ts: tokens).
  test: { css: { include: [/style\.css/, /look6\.css/] } },
  build: { target: "es2022", chunkSizeWarningLimit: 1200 },
}));
