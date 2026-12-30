// What each build of the app has, for vite.config.ts and tools/build.mjs. No import: hikite takes tools/ and has no vitest.
export const APP = /** @type {const} */ ({
  base: './',
  // Preact from G2: JSX compiles to preact/jsx-runtime.
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
});
export const BUILD = { target: 'es2022', chunkSizeWarningLimit: 1200 };
