import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { defaultClientConditions } from 'vite';
import { defineConfig } from 'vitest/config';

// `vite` serves the demo (index.html), `vite build` builds the library: the main entry (src/main/index.ts) and the
// React wrappers (src/main/react/index.ts, the subpath `@local/forms/react`). React stays outside the build.
const config = defineConfig({
  plugins: [react()],
  // The repository's packages (combo-kit) by their sources: no build of them needed.
  resolve: { conditions: ['source', ...defaultClientConditions] },
  build: {
    // Only the latest Chrome, Edge, Firefox and Safari: modern CSS (e.g. `light-dark()`) stays as it is.
    target: 'es2024',
    cssTarget: 'esnext',
    lib: {
      entry: {
        index: 'src/main/index.ts',
        react: 'src/main/react/index.ts',
      },
      formats: ['es'],
    },
    rolldownOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/, /^@local\//],
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'jsdom',
          environment: 'jsdom',
          setupFiles: ['./src/test/setup.ts'],
          include: ['src/test/**/*.test.{ts,tsx}'],
          exclude: ['src/test/**/*.browser.test.{ts,tsx}'],
        },
      },
      // Form association: jsdom lacks it, so these tests run in a real Chromium.
      {
        extends: true,
        test: {
          name: 'browser',
          include: ['src/test/**/*.browser.test.{ts,tsx}'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            screenshotDirectory: '.generated/screenshots',
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});

export default config;
