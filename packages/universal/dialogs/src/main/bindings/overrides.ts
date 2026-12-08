// -------------------------------------------------------------------
// The caller's render overrides (`render` of the controller), called once for every
// adapter: each adapter only puts the results into wrappers of their slots.
// -------------------------------------------------------------------

import type { DialogProps, DialogSlots } from "../api/dialogs/adapter.js";
import type { DialogContent } from "../api/dialogs/content.js";

export type { SlottedOverride };
export { noteContent, slottedOverrides };

// A rendered override of a header or footer button. Only overridden buttons are slotted:
// the default ones stay in the element's shadow chrome, because `::slotted()` loses to any
// rule in the outer tree regardless of specificity, so anything the library styles itself
// has to live in the shadow root.
interface SlottedOverride<C extends object> {
  slot: "maximize" | "close" | "action" | "check";
  content: DialogContent<C>;
  /** An action button's index (`data-action-index`), by which the element finds the default button. */
  index?: number;
}

// The overridden buttons and the footer's checkbox, in the order of their wrappers:
// Maximize, close, the checkbox (the opt-out or "Create another"), the footer's buttons.
// Empty without overrides.
function slottedOverrides<C extends object>(props: DialogProps<C>): SlottedOverride<C>[] {
  const render = props.render;
  const overrides: SlottedOverride<C>[] = [];

  // Only for a maximizable dialog.
  if (render?.maximizeButton && props.maximizable) {
    overrides.push({
      slot: "maximize",
      content: render.maximizeButton({
        maximized: props.maximized,
        label: props.maximizeLabel,
        onToggle: props.onToggleMaximize,
      }),
    });
  }

  if (render?.closeButton && props.closable) {
    overrides.push({
      slot: "close",
      content: render.closeButton({ label: props.closeLabel, onClose: props.onClose }),
    });
  }

  // Only for a dialog with an opt-out, or a form with "Create another".
  if (render?.optOutCheckbox && props.optOut) {
    overrides.push({
      slot: "check",
      content: render.optOutCheckbox({ ...props.optOut, onChange: props.onOptOutChange }),
    });
  } else if (render?.createAnotherCheckbox && props.createAnother) {
    overrides.push({
      slot: "check",
      content: render.createAnotherCheckbox({ ...props.createAnother, onChange: props.onCreateAnotherChange }),
    });
  }

  const actionButton = render?.actionButton;
  if (actionButton) {
    props.buttons.forEach((button, index) => {
      overrides.push({ slot: "action", content: actionButton(button), index });
    });
  }

  return overrides;
}

// The note's slot. A custom note replaces the library's own box wholesale: the element
// then drops its chrome around it and keeps only the collapse. Without an override the
// box is shadow chrome filled from `props.note`, and the slot keeps its own value.
function noteContent<C extends object>(props: DialogProps<C>, slots: DialogSlots<C>): DialogContent<C> {
  const render = props.render?.note;
  return render && props.note ? render(props.note) : slots.note;
}
