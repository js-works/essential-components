import { describe, expect, it } from "vitest";

import { createDialogTheme } from "../../main/dialogs/theme.js";

// The ready theme is a function: the default values with the given tokens on top, a new object each call.
describe("the ready theme", () => {
  it("the given tokens on top; an undefined one hides nothing", () => {
    const theme = createDialogTheme({ radius: "0px", text: undefined });

    expect(theme.radius).toBe("0px");
    expect(theme.text).toBe(createDialogTheme().text);
    expect(createDialogTheme({ spinner: "red" }).spinner).toBe("red");
  });

  it("a new object each call", () => {
    expect(createDialogTheme()).not.toBe(createDialogTheme());
  });
});
