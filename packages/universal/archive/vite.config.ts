import { defineConfig } from 'vitest/config';

// `vite` serves the demo (index.html), `vite build` builds the library (src/main/index.ts), `vitest` runs the tests in
// Node (no DOM needed: Node has `Blob` and `CompressionStream`).
const config = defineConfig({
  build: {
    // Only the latest Chrome, Edge, Firefox and Safari.
    target: 'es2024',
    cssTarget: 'esnext',
    lib: {
      entry: { index: 'src/main/index.ts' },
      formats: ['es'],
    },
  },
  test: {
    environment: 'node',
    include: ['src/test/**/*.test.ts'],
  },
});

export default config;
