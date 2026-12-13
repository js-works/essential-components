export { listenForTips };

// A tip shows after the pointer rested this long on its control (ms).
const TIP_DELAY = 300;

// The distance of a tip from its control (px).
const TIP_GAP = 6;

// The tips of the table's controls (`data-tip`: icon-only buttons, a sort button): one tooltip element for the whole
// table (`tooltipOf`, a manual popover), shown above the control the pointer rests on or the keyboard focuses, below
// when there is no room. A press, a key or leaving hides it. Returns the function that removes the listeners.
function listenForTips(root: HTMLElement, tooltipOf: () => HTMLElement | null): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let shownFor: Element | undefined;

  const hide = () => {
    clearTimeout(timer);
    shownFor = undefined;

    const tooltip = tooltipOf();

    if (tooltip?.matches(':popover-open') === true) {
      tooltip.hidePopover();
    }
  };

  const show = (control: Element) => {
    const tooltip = tooltipOf();
    const tip = control.getAttribute('data-tip');

    if (
      tooltip === null || tip === null || tip === '' || !control.isConnected
      || typeof tooltip.showPopover !== 'function'
    ) {
      return;
    }

    tooltip.textContent = tip;
    tooltip.showPopover();
    shownFor = control;

    const box = control.getBoundingClientRect();
    const own = tooltip.getBoundingClientRect();
    const above = box.top - own.height - TIP_GAP;
    const left = Math.min(Math.max(box.left + (box.width - own.width) / 2, 4), window.innerWidth - own.width - 4);

    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${above >= 4 ? above : box.bottom + TIP_GAP}px`;
  };

  const controlOf = (event: Event) => (event.target instanceof Element ? event.target.closest('[data-tip]') : null);

  const pointerOver = (event: PointerEvent) => {
    const control = controlOf(event);

    if (control === null) {
      hide();
    } else if (control !== shownFor && event.pointerType !== 'touch') {
      clearTimeout(timer);
      timer = setTimeout(() => show(control), TIP_DELAY);
    }
  };

  // The keyboard's focus shows the tip at once; a click's focus does not.
  const focusIn = (event: FocusEvent) => {
    const control = controlOf(event);

    if (control?.matches(':focus-visible') === true) {
      show(control);
    }
  };

  root.addEventListener('pointerover', pointerOver);
  root.addEventListener('pointerleave', hide);
  root.addEventListener('pointerdown', hide);
  root.addEventListener('keydown', hide);
  root.addEventListener('focusin', focusIn);
  root.addEventListener('focusout', hide);

  return () => {
    hide();
    root.removeEventListener('pointerover', pointerOver);
    root.removeEventListener('pointerleave', hide);
    root.removeEventListener('pointerdown', hide);
    root.removeEventListener('keydown', hide);
    root.removeEventListener('focusin', focusIn);
    root.removeEventListener('focusout', hide);
  };
}
