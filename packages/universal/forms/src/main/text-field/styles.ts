import { withUiFallbacks } from '../core/ui-tokens.js';
import { FIELD_PARTS_CSS } from '../field/field-parts.js';

export { textFieldStyleSheet };

// The input's look, the design language's `.ui-input` (the label, the description and the message:
// `FIELD_PARTS_CSS`), read from its `--ui-*` tokens, each with its default as the fallback (`withUiFallbacks`).
const CSS = /* css */ `
  .input {
    box-sizing: border-box;
    width: 100%;
    padding: 0.375em 0.625em;
    border: 1px solid var(--ui-color-border);
    border-radius: var(--ui-radius-sm);
    background-color: var(--ui-color-field);
    color: var(--ui-color-field-text);
    font: inherit;
    line-height: 1.125rem;

    &::placeholder {
      color: var(--ui-color-muted);
    }

    &:focus-visible {
      outline: 2px solid var(--ui-color-accent);
      outline-offset: 2px;
    }

    &:disabled {
      opacity: 0.5;
      cursor: default;
    }

    &[aria-invalid='true'] {
      border-color: var(--ui-color-danger);
    }

    &[aria-invalid='true']:focus-visible {
      outline-color: var(--ui-color-danger);
    }
  }
`;

let sheet: CSSStyleSheet | undefined;

// One stylesheet for every text field, made on first use (not when the module loads: no DOM needed to import it).
function textFieldStyleSheet(): CSSStyleSheet {
  if (sheet === undefined) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(withUiFallbacks(FIELD_PARTS_CSS + CSS));
  }

  return sheet;
}
