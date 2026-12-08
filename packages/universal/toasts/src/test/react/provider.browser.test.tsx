import type { ReactNode } from "react";
import { act, StrictMode } from "react";
import type { Root } from "react-dom/client";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ToastsConfig, ToastsController } from "../../main/bindings/react/index.js";
import { ToastsProvider, useToasts } from "../../main/bindings/react/index.js";

// React's act() outside a test renderer.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false;

let root: Root | null = null;

afterEach(() => {
  root?.unmount();
  root = null;
});

type ProbeProps = {
  onReady: (toasts: ToastsController<ReactNode>) => void;
};

function Probe({ onReady }: ProbeProps) {
  onReady(useToasts());
  return null;
}

// Renders a provider and gives its controller.
function mount(config?: ToastsConfig, strict = false): ToastsController<ReactNode> {
  let toasts: ToastsController<ReactNode> | null = null;
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);

  const tree = (
    <ToastsProvider config={config}>
      <Probe onReady={(value) => (toasts = value)} />
    </ToastsProvider>
  );
  act(() => root!.render(strict ? <StrictMode>{tree}</StrictMode> : tree));
  return toasts!;
}

const toastMessages = () =>
  [...document.querySelectorAll(".toasts-container [data-id]")].map(
    (host) => host.querySelector('[slot="content"]')?.textContent ?? "",
  );

describe("ToastsProvider", () => {
  it("useToasts(): toasts with JSX", async () => {
    const toasts = mount();

    toasts.info({ message: <b>Saved</b>, duration: Infinity });
    await vi.waitFor(() => expect(toastMessages()).toEqual(["Saved"]));
  });

  it("the hook throws outside the provider", () => {
    const host = document.createElement("div");
    root = createRoot(host);
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    let caught: unknown;

    function Outside() {
      try {
        useToasts();
      } catch (error) {
        caught = error;
      }
      return null;
    }

    act(() => root!.render(<Outside />));
    expect(String(caught)).toContain("<ToastsProvider>");
    errors.mockRestore();
  });

  it("in StrictMode: the toasts still work after the effects ran twice", async () => {
    const toasts = mount(undefined, true);

    toasts.info({ message: "Still here", duration: Infinity });
    await vi.waitFor(() => expect(toastMessages()).toEqual(["Still here"]));
  });

  it("unmounting removes the toasts", async () => {
    const toasts = mount();

    toasts.info({ message: "A", duration: Infinity });
    await vi.waitFor(() => expect(toastMessages()).toEqual(["A"]));

    act(() => root!.unmount());
    root = null;

    await vi.waitFor(() => expect(document.querySelector(".toasts-container")).toBeNull());
  });
});
