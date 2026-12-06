import { describe, expect, it } from "vitest";

// Importing the package never touches the DOM, so it can sit in a server's module graph (server-side rendering).
// These run in Node, without a DOM.
describe("importing without a DOM", () => {
  it("every entry", async () => {
    expect(typeof document).toBe("undefined");

    const entries = await Promise.all([
      import("../../main/index.js"),
      import("../../main/bindings/dom/index.js"),
      import("../../main/bindings/lit/index.js"),
      import("../../main/bindings/react/index.js"),
      import("../../main/themes/webawesome.js"),
    ]);

    for (const entry of entries) {
      expect(Object.keys(entry).length).toBeGreaterThan(0);
    }
  });
});
