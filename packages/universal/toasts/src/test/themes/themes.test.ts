import { describe, expect, it } from "vitest";

import { createToastTheme } from "../../main/toasts/theme.js";

// The ready theme is a function: the default values with the given tokens on top, a new object each call.
describe("the ready theme", () => {
  it("the given tokens on top; an undefined one hides nothing", () => {
    const theme = createToastTheme({ borderRadius: "0px", textColor: undefined });

    expect(theme.borderRadius).toBe("0px");
    expect(theme.textColor).toBe(createToastTheme().textColor);
  });

  it("a new object each call", () => {
    expect(createToastTheme()).not.toBe(createToastTheme());
  });
});
