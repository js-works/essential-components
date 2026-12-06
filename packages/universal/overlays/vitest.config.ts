import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

// The tests, apart from the demo's Vite config (vite.config.js, rooted in src/demo).
// The dialogs and toasts need a real browser (the top layer, `showModal()`, the Web Animations API, focus): they run
// in Chromium. Only what needs no DOM runs in Node.
const config = defineConfig({
  test: {
    // Failure screenshots and other attachments.
    attachmentsDir: ".generated/attachments",
    coverage: {
      provider: "v8",
      reportsDirectory: ".generated/coverage",
      include: ["src/main/**/*.{ts,tsx}"],
      exclude: ["src/main/**/index.ts", "src/main/api/**"],
      reporter: ["text", "html"],
    },
    projects: [
      {
        extends: true,
        test: {
          name: "node",
          environment: "node",
          include: ["src/test/**/*.test.{ts,tsx}"],
          exclude: ["src/test/**/*.browser.test.{ts,tsx}"],
        },
      },
      {
        extends: true,
        test: {
          name: "browser",
          include: ["src/test/**/*.browser.test.{ts,tsx}"],
          setupFiles: ["./src/test/setup.ts"],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            screenshotDirectory: ".generated/screenshots",
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});

export { config as default };
