import { afterEach } from "vitest";

// Every test starts with an empty page: no toast stack left behind.
afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute("style");
  document.body.removeAttribute("style");
});
