import { defineConfig } from 'vitest/config';

// `vite build` builds the library (src/main/index.ts); no demo.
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
    environment: 'jsdom',
    include: ['src/test/**/*.test.ts'],
  },
});

export default config;
