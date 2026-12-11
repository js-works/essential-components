import { createComboTheme } from '@local/combo-kit';

import { uiToken, withUiFallbacks } from '../core/ui-tokens.js';
import { constant } from '../core/utils.js';
import { FIELD_PARTS_CSS } from '../field/field-parts.js';

export { choiceFieldStyleSheet, POPUP_THEME };

// The frame of the chips, the input and the buttons: the design language's `.ui-input` (the label, the description and
// the message: `FIELD_PARTS_CSS`), read from its `--ui-*` tokens, each with its default as the fallback. The frame is
// the popup's anchor; the popup itself is combo-kit's (`POPUP_THEME`), in the same shadow root.
const CSS = /* css */ `
  .frame {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem;
    box-sizing: border-box;
    min-height: calc(1.125rem + 0.75em + 2px);
    padding: 0.1875em 0.375em 0.1875em 0.625em;
    border: 1px solid var(--ui-color-border);
    border-radius: var(--ui-radius-sm);
    background-color: var(--ui-color-field);
    color: var(--ui-color-field-text);
    line-height: 1.125rem;

    &:focus-within {
      outline: 2px solid var(--ui-color-accent);
      outline-offset: 2px;
    }

    &[data-disabled] {
      opacity: 0.5;
    }

    &[data-invalid] {
      border-color: var(--ui-color-danger);
    }

    &[data-invalid]:focus-within {
      outline-color: var(--ui-color-danger);
    }
  }

  .input {
    flex: 1 1 6rem;
    min-width: 6rem;
    padding: 0.1875em 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    outline: none;

    &::placeholder {
      color: var(--ui-color-muted);
    }

    &:read-only:not(:disabled) {
      cursor: pointer;
    }
  }

  .chips {
    display: contents;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 0.125em;
    max-width: 100%;
    padding-inline: 0.5em 0.125em;
    border-radius: var(--ui-radius-sm);
    background-color: var(--ui-color-active);
    font-size: var(--ui-font-size-sm);
    line-height: 1.6;
  }

  .chip-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .icon-button {
    flex: none;
    display: grid;
    place-items: center;
    width: 1.25rem;
    height: 1.25rem;
    padding: 0;
    border: 0;
    border-radius: var(--ui-radius-sm);
    background: transparent;
    color: var(--ui-color-muted);
    cursor: pointer;

    &:hover:not(:disabled) {
      background-color: var(--ui-color-hover);
      color: var(--ui-color-field-text);
    }

    &:disabled {
      cursor: default;
    }

    /* As specific as \`display: grid\` above, so it comes after it. */
    &[hidden] {
      display: none;
    }

    & svg {
      width: 14px;
      height: 14px;
    }
  }

  .chip .icon-button {
    width: 1.25em;
    height: 1.25em;
    color: inherit;
  }

  .option-label {
    display: block;
  }

  .option-description {
    display: block;
    color: var(--ui-color-muted);
    font-size: 0.85em;
  }
`;

// combo-kit's popup on the design language's tokens: the page's look also in the popup (it is in the field's shadow
// root, so the tokens inherit into it).
const POPUP_THEME = constant(createComboTheme({
  backgroundColor: uiToken('color-field'),
  borderColor: uiToken('color-border'),
  borderRadius: uiToken('radius-sm'),
  boxShadow: uiToken('shadow-md'),
  fontSize: uiToken('font-size-sm'),
  groupTextColor: uiToken('color-muted'),
  optionActiveBackgroundColor: uiToken('color-hover'),
  optionBorderRadius: uiToken('radius-sm'),
  selectionMarkColor: uiToken('color-accent'),
  statusTextColor: uiToken('color-muted'),
  textColor: uiToken('color-field-text'),
}));

let sheet: CSSStyleSheet | undefined;

// One stylesheet for every choice field, made on first use (not when the module loads: no DOM needed to import it).
function choiceFieldStyleSheet(): CSSStyleSheet {
  if (sheet === undefined) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(withUiFallbacks(FIELD_PARTS_CSS + CSS));
  }

  return sheet;
}
