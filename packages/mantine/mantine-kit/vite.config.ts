import react from '@vitejs/plugin-react';
import { defaultClientConditions } from 'vite';
import { defineConfig } from 'vitest/config';

// `vite build` builds the library; `vitest` runs the tests (`src/test/`, jsdom): one file per entry (`package.json`'s `exports`) and the two stylesheets. React,
// Mantine, TanStack Router, i18next, Zod, BlockNote and the repository's packages stay outside the build (the app's).
export default defineConfig({
  plugins: [react()],
  // The repository's packages (`@local/data-table`) by their sources (the `source` condition of their `exports`).
  // One React: a package of the repository may pin its own (the overlays' nested copy in the workspace).
  resolve: { conditions: ['source', ...defaultClientConditions], dedupe: ['react', 'react-dom'] },
  build: {
    // Only the latest Chrome, Edge, Firefox and Safari: modern CSS stays as it is.
    target: 'es2024',
    cssTarget: 'esnext',
    // The stylesheets are entries of their own, as Mantine's packages have theirs: the app imports them.
    cssCodeSplit: true,
    lib: {
      entry: {
        index: 'src/main/index.ts',
        form: 'src/main/form/index.ts',
        'form-dates': 'src/main/form/dates/index.ts',
        table: 'src/main/table/index.ts',
        dialogs: 'src/main/dialogs/index.ts',
        upload: 'src/main/upload/index.ts',
        themes: 'src/main/themes/index.ts',
        'rich-text': 'src/main/rich-text/index.ts',
        styles: 'src/main/app/styles.css',
        'rich-text-styles': 'src/main/rich-text/styles.css',
      },
      formats: ['es'],
    },
    rolldownOptions: {
      // The font's import in a chunk of its own (`font-<hash>.js`), the one file `package.json`'s `sideEffects` names.
      output: { advancedChunks: { groups: [{ name: 'font', test: /themes[\\/]font\.ts$/ }] } },
      external: [
        /^react($|\/)/,
        /^react-dom($|\/)/,
        /^@mantine\//,
        /^@tanstack\//,
        /^i18next/,
        /^react-i18next/,
        /^zod($|\/)/,
        /^dayjs($|\/)/,
        /^@blocknote\//,
        /^@fontsource-variable\//,
        /^@local\//,
      ],
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/test/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
  },
});
