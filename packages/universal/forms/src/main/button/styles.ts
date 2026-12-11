import { withUiFallbacks } from '../core/ui-tokens.js';

export { buttonStyleSheet };

// The look of the design language's `.ui-button` and its variants (the host's `variant` and `size`), read from its
// `--ui-*` tokens, each with its default as the fallback (`withUiFallbacks`).
const CSS = /* css */ `
  :host {
    display: inline-flex;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .button {
    flex: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5em;
    /* In em: the size sets only the text size, the padding follows it (6px and 14px at the medium size). */
    padding: 0.43em 1em;
    border: 1px solid var(--ui-color-border);
    border-radius: var(--ui-radius-md);
    background-color: var(--ui-color-field);
    color: var(--ui-color-field-text);
    font: inherit;
    font-size: var(--ui-font-size-sm);
    cursor: pointer;

    &:hover:not(:disabled) {
      background-color: var(--ui-color-hover);
    }

    &:active:not(:disabled) {
      background-color: var(--ui-color-active);
    }

    &:disabled {
      opacity: 0.5;
      cursor: default;
    }

    &:focus-visible {
      outline: 2px solid var(--ui-color-accent);
      outline-offset: 2px;
    }
  }

  :host([size='small']) .button {
    font-size: var(--ui-font-size-xs);
  }

  :host([size='large']) .button {
    font-size: var(--ui-font-size-md);
  }

  /* The main action: filled in the accent; hovered and pressed a step towards the background. */
  :host([variant='primary']) .button {
    border-color: var(--ui-color-accent);
    background-color: var(--ui-color-accent);
    color: var(--ui-color-on-accent);

    &:hover:not(:disabled) {
      background-color: color-mix(in srgb, var(--ui-color-accent) 85%, var(--ui-color-background));
    }

    &:active:not(:disabled) {
      background-color: color-mix(in srgb, var(--ui-color-accent) 72%, var(--ui-color-background));
    }
  }

  /* A destructive main action: filled in the danger color, its ring too (an accent ring next to red looks foreign). */
  :host([variant='danger']) .button {
    border-color: var(--ui-color-danger);
    background-color: var(--ui-color-danger);
    color: var(--ui-color-on-accent);

    &:hover:not(:disabled) {
      background-color: color-mix(in srgb, var(--ui-color-danger) 85%, var(--ui-color-background));
    }

    &:active:not(:disabled) {
      background-color: color-mix(in srgb, var(--ui-color-danger) 72%, var(--ui-color-background));
    }

    &:focus-visible {
      outline-color: var(--ui-color-danger);
    }
  }

  /* A quiet action: no background and no border (transparent, so it is as large as the others) until hovered. */
  :host([variant='subtle']) .button {
    border-color: transparent;
    background-color: transparent;

    /* Again: the rule above is as specific as the base's hover, and comes later. */
    &:hover:not(:disabled) {
      background-color: var(--ui-color-hover);
    }

    &:active:not(:disabled) {
      background-color: var(--ui-color-active);
    }
  }

  /* Like a link: the text's color, no padding, background or border; hovered, the accent and a stroke around the
     letters (bold without widening). Its ring further out, as it has no padding. */
  :host([variant='link']) .button {
    padding: 0;
    border-color: transparent;
    border-radius: 0;
    color: var(--ui-color-text);

    &,
    &:hover:not(:disabled),
    &:active:not(:disabled) {
      background-color: transparent;
    }

    &:hover:not(:disabled) {
      color: var(--ui-color-accent);
      -webkit-text-stroke: 0.04em currentColor;
    }

    &:focus-visible {
      outline-offset: 4px;
    }
  }
`;

let sheet: CSSStyleSheet | undefined;

// One stylesheet for every button, made on first use (not when the module loads: no DOM needed to import it).
function buttonStyleSheet(): CSSStyleSheet {
  if (sheet === undefined) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(withUiFallbacks(CSS));
  }

  return sheet;
}
