// -------------------------------------------------------------------
// # Mount layer
// -------------------------------------------------------------------
//
// Owns one container, one adapter bound to it, and the event wiring — for both the
// spinner placeholder and every real dialog, since they are the same element. The
// adapter creates the host inside the container and writes all of its light DOM; the
// mount layer never touches either.

import type { DialogAdapter, DialogAdapterFactory, DialogSpec } from "../../api/dialogs/adapter.js";
import type { DialogMount } from "../view.js";
import { type Dialog, dialogElementTag } from "./element.js";

export { mountDialog };

/** Adapter-rendered light DOM means the host is found, not held. */
function dialogElement(container: HTMLElement, tag: string): Dialog | null {
  return container.querySelector<Dialog>(tag);
}

function mountDialog<C extends object>(
  id: string,
  adapterFactory: DialogAdapterFactory<C>,
  requestRender: () => void,
  target: ParentNode,
): DialogMount<C> {
  const container = document.createElement("div");
  container.id = id;
  // The host is `display: contents` and the <dialog> lives in the top layer, so the
  // container must not introduce a box of its own either.
  container.style.display = "contents";
  target.append(container);

  const tag = dialogElementTag();
  const adapter: DialogAdapter<C> = adapterFactory({
    container,
    tag,
    requestRender,
  });

  // `latest` is what the adapter renders — always the newest spec, so a spec that arrives
  // while a swap is mid-fade replaces the one waiting rather than queueing behind it.
  let latest: DialogSpec<C> | null = null;
  let swapping = false;
  let closed = false;

  const commit = (): void => {
    if (latest && !closed) {
      adapter.render(latest);
    }
  };

  // The element emits; the handlers come from the spec actually on screen. Delegated on
  // the container (the events bubble and are composed), so both the spinner and every
  // real dialog are wired by construction — there is no second place to forget.
  container.addEventListener("dialog-close", () => latest?.props.onClose());
  container.addEventListener("dialog-cancel", () => latest?.props.onCancel());
  container.addEventListener("dialog-toggle-maximize", () =>
    latest?.props.onToggleMaximize(),
  );
  container.addEventListener("dialog-note-dismiss", () =>
    latest?.props.onNoteDismiss(),
  );
  // The footer's checkbox: the opt-out or "Create another", whichever the dialog has.
  container.addEventListener("dialog-check-change", (event) => {
    const checked = (event as CustomEvent<boolean>).detail;
    if (latest?.props.optOut) latest.props.onOptOutChange(checked);
    else latest?.props.onCreateAnotherChange(checked);
  });
  container.addEventListener("dialog-validity-change", (event) =>
    latest?.props.onValidityChange((event as CustomEvent<boolean>).detail),
  );

  return {
    show(spec) {
      latest = spec;
      if (closed) return;
      const el = dialogElement(container, tag);
      if (!el) {
        commit(); // first mount: the adapter creates the host
        return;
      }
      if (swapping) return; // the in-flight swap will pick `latest` up
      swapping = true;
      void el.beginSwap().then(() => {
        swapping = false;
        commit();
      });
    },

    update(spec) {
      latest = spec;
      // Committing mid-swap would put the arriving content on screen while the outgoing
      // box is still fading it out. The swap renders `latest` when it lands.
      if (!swapping) {
        commit();
      }
    },

    async close() {
      closed = true;
      await dialogElement(container, tag)?.closeDialog();
      adapter.destroy?.();
      container.remove();
    },

    getForm: () => dialogElement(container, tag)?.getForm() ?? null,

    getConfirm: () => adapter.getConfirm?.(),
    isDirty: () => adapter.isDirty?.() ?? false,
    isValid: () => adapter.isValid?.() ?? true,

    focusFirstInvalid: () => dialogElement(container, tag)?.focusFirstInvalid(),
    focusStart: () => dialogElement(container, tag)?.focusStart(),
  };
}
