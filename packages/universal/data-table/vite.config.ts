import react from '@vitejs/plugin-react';
import { defaultClientConditions } from 'vite';
import { defineConfig } from 'vitest/config';

// `vite` serves the demo (index.html). `vite build` builds the library in two steps:
// - the React entry (src/main/react/index.ts, `@local/data-table/react`), the TanStack Query entry (src/main/react-query/index.ts,
//   `@local/data-table/react-query`) and the themes (src/main/themes/index.ts, `@local/data-table/themes`), with React, Base
//   UI and TanStack Query outside the build (the app's);
// - `--mode element`: the custom element (src/main/index.ts, `@local/data-table`), with everything bundled in, so an app
//   needs nothing else. Instead of React, it bundles Preact (`preact/compat`, much smaller): our code and Base UI are
//   written for React, and the aliases below hand them Preact's compatibility layer.
// `vite build --mode demo` builds the demo page for GitHub Pages (js-works.github.io/data-table), into demo-dist/.
// `vite --mode preact` (`npm run dev:preact`) serves the demo on Preact (both tabs), with the same aliases as the
// custom element's build, to see at once when something does not work with `preact/compat`.

// React, for code written for React, from Preact's compatibility layer.
const PREACT_ALIASES = [
  { find: /^react$/, replacement: 'preact/compat' },
  { find: /^react-dom$/, replacement: 'preact/compat' },
  { find: /^react-dom\/client$/, replacement: 'preact/compat/client' },
  { find: /^react\/jsx-runtime$/, replacement: 'preact/jsx-runtime' },
  { find: /^react\/jsx-dev-runtime$/, replacement: 'preact/jsx-dev-runtime' },
];

const config = defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === 'demo' ? '/data-table/' : '/',
  // React reads the mode from `process.env.NODE_ENV`, which a browser does not have: fixed at build time where React is
  // bundled.
  define: mode === 'element' ? { 'process.env.NODE_ENV': JSON.stringify('production') } : {},
  // `source`: the date picker (`@local/date-picker`) from its sources, so it needs no build of its own; bundled in.
  resolve: {
    conditions: ['source', ...defaultClientConditions],
    ...(mode === 'element' || mode === 'preact' ? { alias: PREACT_ALIASES } : {}),
  },
  // Only the latest Chrome, Edge, Firefox and Safari: modern CSS (e.g. `light-dark()`) stays as it is.
  build: mode === 'demo'
    ? { target: 'es2024', cssTarget: 'esnext', outDir: 'demo-dist', emptyOutDir: true }
    : mode === 'element'
    ? {
      target: 'es2024',
      cssTarget: 'esnext',
      // After the first step, into the same directory.
      emptyOutDir: false,
      // The licenses of everything bundled in (Preact, Base UI, the date picker, ...).
      license: { fileName: 'third-party-licenses.md' },
      lib: {
        entry: 'src/main/index.ts',
        formats: ['es'],
        fileName: 'index',
      },
    }
    : {
      target: 'es2024',
      cssTarget: 'esnext',
      // The licenses of what is bundled into the React entry (the date picker is ours, from its sources: not listed).
      license: { fileName: 'third-party-licenses-react.md' },
      lib: {
        entry: {
          react: 'src/main/react/index.ts',
          'react-query': 'src/main/react-query/index.ts',
          themes: 'src/main/themes/index.ts',
        },
        formats: ['es'],
      },
      rollupOptions: {
        external: [
          /^@base-ui\//,
          /^@tanstack\//,
          'react',
          'react-dom',
          'react/jsx-runtime',
        ],
      },
    },
  test: {
    coverage: {
      provider: 'v8',
      include: ['src/main/**/*.{ts,tsx}'],
      exclude: ['src/main/**/*.d.ts', 'src/main/**/index.ts'],
      reporter: ['text', 'html'],
    },
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: { include: [/\.module\.css$/, /\.css\?(raw|inline)$/], modules: { classNameStrategy: 'non-scoped' } },
  },
}));

export default config;
