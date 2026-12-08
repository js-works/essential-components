import { html } from "lit-html";
import { describe, expect, it, vi } from "vitest";

import { litToastAdapter } from "../../main/bindings/lit/index.js";
import { createToastsController } from "../../main/index.js";

describe("the lit adapter", () => {
  it("toasts with templates", async () => {
    const toasts = createToastsController({ adapter: litToastAdapter });

    toasts.info({ message: html`<b>Saved</b>`, duration: Infinity });
    await vi.waitFor(() =>
      expect(document.querySelector('.toasts-container [data-id] [slot="content"]')?.textContent).toBe("Saved"),
    );
    toasts.destroy();
  });
});
