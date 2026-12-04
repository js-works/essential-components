import type { TemplateResult } from 'lit';
import { html, nothing } from 'lit';

import { addAnchorName, removeAnchorName, TIP_ANCHOR } from './anchors.js';
import type { CockpitHost } from './cockpit-context.js';

export { Tooltip };

// The tooltips: one element for every element with `data-tip` (its text; `data-tip-side`: where), after a short
// delay on hover or focus, placed by CSS anchor positioning at its target (its anchor name, `TIP_ANCHOR`).
class Tooltip {
  readonly #host: CockpitHost;
  #tip: { text: string; target: HTMLElement; side: 'right' | 'top' | 'bottom' } | undefined;
  #tipTarget: HTMLElement | undefined;

  // The element that has the tooltip's anchor name.
  #tipAnchor: HTMLElement | undefined;
  #tipTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(host: CockpitHost) {
    this.#host = host;
  }

  // The tooltip, while one is shown: a popover (`place()` shows it after the render).
  render(): TemplateResult | typeof nothing {
    const tip = this.#tip;

    return tip === undefined
      ? nothing
      : html`<div class="tooltip" role="tooltip" popover="manual" data-side=${tip.side}>${tip.text}</div>`;
  }

  // On the cockpit's mount: `pointerover` and `focusin` call `onEnter`, `pointerout` and `focusout` `onOut`, a pointer
  // down (captured) `onLeave`.
  readonly onEnter = (event: Event) => {
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-tip]') : null;

    // Moving inside the same element (e.g. onto its icon) changes nothing.
    if (target === this.#tipTarget) {
      return;
    }

    this.onLeave();

    // Not for a button whose menu is open (it would cover it).
    if (target === null || target.getAttribute('data-state') === 'open') {
      return;
    }

    this.#tipTarget = target;
    this.#tipTimer = setTimeout(() => {
      this.#tip = {
        text: target.getAttribute('data-tip') ?? '',
        target,
        side: (target.getAttribute('data-tip-side') as 'right' | 'top' | 'bottom' | null) ?? 'right',
      };
      this.#host.requestUpdate();
    }, event.type === 'focusin' ? 0 : 300);
  };

  readonly onOut = (event: Event) => {
    const next = (event as PointerEvent | FocusEvent).relatedTarget as Element | null;

    if (this.#tipTarget !== undefined && next !== null && this.#tipTarget.contains(next)) {
      return;
    }

    this.onLeave();
  };

  readonly onLeave = () => {
    clearTimeout(this.#tipTimer);
    this.#tipTarget = undefined;

    if (this.#tip !== undefined) {
      this.#tip = undefined;
      this.#host.requestUpdate();
    }
  };

  place(): void {
    const target = this.#tip?.target;

    if (this.#tipAnchor !== target) {
      if (this.#tipAnchor !== undefined) {
        removeAnchorName(this.#tipAnchor, TIP_ANCHOR);
      }

      if (target !== undefined) {
        addAnchorName(target, TIP_ANCHOR);
      }

      this.#tipAnchor = target;
    }

    const tooltip = this.#host.renderRoot.querySelector<HTMLElement>('.tooltip');

    if (target === undefined || tooltip === null || !target.isConnected) {
      return;
    }

    // A popover, in the top layer: also above an open dialog (the sheet's footer has tooltips).
    if (!tooltip.matches(':popover-open')) {
      tooltip.showPopover();
    }
  }
}
