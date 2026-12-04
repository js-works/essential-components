export { dialogEvents, fitDialogs, syncDialog };

// The search and the bottom bar's sheet are modal `<dialog>`s: the browser keeps the focus inside, makes the rest of the
// page inert and gives the focus back when it closes. A modal dialog lies in the top layer, placed against the window:
// it is set to the cockpit's rectangle (`fitDialogs`), so its parts lie in the cockpit. Escape, and a pointer down
// outside its panel, close it (`dialogEvents`).
function syncDialog(root: ParentNode, selector: string, open: boolean, focus: () => HTMLElement | null): void {
  const dialog = root.querySelector<HTMLDialogElement>(selector);

  if (dialog === null || dialog.open === open) {
    return;
  }

  if (open) {
    dialog.showModal();
    fitDialogs(root);
    focus()?.focus();
  } else {
    dialog.close();
  }
}

// The open dialogs are as big as the cockpit (its `.mount`), where it is (again on a resize or a scroll).
function fitDialogs(root: ParentNode): void {
  const rect = root.querySelector<HTMLElement>('.mount')?.getBoundingClientRect();

  if (rect === undefined) {
    return;
  }

  for (const dialog of root.querySelectorAll<HTMLDialogElement>('dialog[open]')) {
    Object.assign(dialog.style, {
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
    });
  }
}

// The events of a dialog: `close` runs on Escape (the browser's `cancel`, prevented: the cockpit closes it itself,
// e.g. after an animation), a pointer down outside `panel`, and when the browser has closed it anyway.
function dialogEvents(panel: string, isOpen: () => boolean, close: () => void) {
  return {
    cancel: (event: Event) => {
      event.preventDefault();
      close();
    },
    close: () => {
      if (isOpen()) {
        close();
      }
    },
    pointerdown: (event: PointerEvent) => {
      if ((event.target as Element).closest(panel) === null) {
        close();
      }
    },
  };
}
