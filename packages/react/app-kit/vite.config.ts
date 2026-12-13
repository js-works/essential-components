import react from '@vitejs/plugin-react';
import { defaultClientConditions } from 'vite';
import { defineConfig } from 'vitest/config';

// `vite build` builds the library, one file per entry (`package.json`'s `exports`); `vitest` runs the tests
// (`src/test/`, jsdom). React, TanStack, i18next, Zod and the repository's packages stay outside the build (the
// app's).
export default defineConfig({
  plugins: [react()],
  // The repository's packages (`@local/ui-elements`) by their sources (the `source` condition of their `exports`).
  // One React: a package of the repository may pin its own (the overlays' nested copy in the workspace).
  resolve: { conditions: ['source', ...defaultClientConditions], dedupe: ['react', 'react-dom'] },
  build: {
    // Only the latest Chrome, Edge, Firefox and Safari: modern CSS stays as it is.
    target: 'es2024',
    cssTarget: 'esnext',
    lib: {
      entry: {
        index: 'src/main/index.ts',
        form: 'src/main/form/index.ts',
        table: 'src/main/table/index.ts',
        dialogs: 'src/main/dialogs/index.ts',
        upload: 'src/main/upload/index.ts',
      },
      formats: ['es'],
    },
    rolldownOptions: {
      external: [
        /^react($|\/)/,
        /^react-dom($|\/)/,
        /^@tanstack\//,
        /^i18next/,
        /^react-i18next/,
        /^zod($|\/)/,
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
