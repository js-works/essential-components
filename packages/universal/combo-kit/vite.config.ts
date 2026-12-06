import { defineConfig } from 'vitest/config';

// `vite` serves the demo (index.html), `vite build` builds the library (src/main/index.ts).
const config = defineConfig({
  build: {
    // Only the latest Chrome, Edge, Firefox and Safari: modern CSS (e.g. `light-dark()`) stays as it is.
    target: 'es2024',
    cssTarget: 'esnext',
    lib: {
      entry: { index: 'src/main/index.ts' },
      formats: ['es'],
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/test/**/*.test.ts'],
    setupFiles: ['src/test/setup.ts'],
  },
});

export default config;
