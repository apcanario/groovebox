import { defineConfig } from "vite";
import { configDefaults } from "vitest/config";
import { BaseSequencer, type TestSpecification } from "vitest/node";
import { viteSingleFile } from "vite-plugin-singlefile";

/** The longest files first: a fresh machine does not know their times, and one that starts last leaves the others idle. */
const LONG = /look(States|Style)\.test|w2Links\.test/;
class LongFirst extends BaseSequencer {
  async sort(files: TestSpecification[]): Promise<TestSpecification[]> {
    const all = await super.sort(files);
    return [...all.filter((f) => LONG.test(f.moduleId)), ...all.filter((f) => !LONG.test(f.moduleId))];
  }
}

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
  // docs/ is left out (GRV-1): docs/plans/grv-1/engines/ holds an engine in the toolkit's form, and its interface test runs with
  // node's own runner under the toolkit's engines/check.mjs, not with vitest.
  test: { sequence: { sequencer: LongFirst }, testTimeout: 30_000, css: { include: [/style\.css/, /tokens\.css/] }, exclude: [...configDefaults.exclude, "docs/**", "dist/**", ".gate/**"] },
  build: { target: "es2022", chunkSizeWarningLimit: 1200 },
}));
