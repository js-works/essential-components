import { defaultClientConditions } from 'vite';
import { defineConfig } from 'vitest/config';

// `vite` serves the demo (index.html); `vite build` builds the library into one ES module with everything in it (the
// repository's components and React), so an XWiki page loads a single file (an attachment of a page); `vitest` runs
// the tests (`src/test/`, jsdom).
export default defineConfig(({ command }) => ({
  // React's builds are chosen by `process.env.NODE_ENV`, which a library build leaves as it is: there is no `process`
  // in a browser.
  ...(command === 'build' ? { define: { 'process.env.NODE_ENV': JSON.stringify('production') } } : {}),
  // The repository's packages (`@local/data-table`) by their sources (the `source` condition of their `exports`).
  // One React: a package of the repository may pin its own.
  resolve: { conditions: ['source', ...defaultClientConditions], dedupe: ['react', 'react-dom'] },
  build: {
    // Only the latest Chrome, Edge, Firefox and Safari: modern CSS stays as it is.
    target: 'es2024',
    cssTarget: 'esnext',
    // One file for an XWiki page, not read by a bundler after us.
    minify: true,
    lib: {
      entry: { index: 'src/main/index.ts' },
      formats: ['es'],
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/test/**/*.test.ts'],
    setupFiles: ['./src/test/setup.ts'],
  },
}));
