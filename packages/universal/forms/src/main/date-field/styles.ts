import { createDatePickerTheme } from '@local/date-picker';

import { uiToken, withUiFallbacks } from '../core/ui-tokens.js';
import { constant } from '../core/utils.js';
import { FIELD_PARTS_CSS } from '../field/field-parts.js';

export { dateFieldStyleSheet, PICKER_THEME };

// The field: a button in the design language's `.ui-input` look with the value (or the placeholder), the clear button
// and the calendar icon; the popover with the date picker, placed at the button by anchor positioning (its name set
// inline: one per field). Read from the `--ui-*` tokens, each with its default as the fallback.
const CSS = /* css */ `
  .frame {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    box-sizing: border-box;
    padding-inline-end: 0.375em;
    border: 1px solid var(--ui-color-border);
    border-radius: var(--ui-radius-sm);
    background-color: var(--ui-color-field);
    color: var(--ui-color-field-text);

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

  /* As high as a text field also when empty (the placeholder may be ''). */
  .input {
    flex: 1;
    min-width: 0;
    min-height: calc(1.125rem + 0.75em);
    padding: 0.375em 0 0.375em 0.625em;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    line-height: 1.125rem;
    text-align: start;
    cursor: pointer;
    outline: none;

    &:disabled {
      cursor: default;
    }
  }

  .placeholder {
    color: var(--ui-color-muted);
  }

  .calendar-icon {
    flex: none;
    display: grid;
    place-items: center;
    width: 1.25rem;
    height: 1.25rem;
    color: var(--ui-color-muted);
    pointer-events: none;

    & svg {
      width: 14px;
      height: 14px;
    }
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

    &:hover {
      background-color: var(--ui-color-hover);
      color: var(--ui-color-field-text);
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

  /* The picker's text size, so the \`em\` of its width (\`maxSheetCount\`) are the picker's. */
  .calendar {
    font-size: var(--ui-font-size-sm);
  }

  .popup {
    position: fixed;
    inset: auto;
    margin: 4px 0;
    padding: 0.5rem;
    border: 1px solid var(--ui-color-border);
    border-radius: var(--ui-radius-lg);
    background-color: var(--ui-color-field);
    color: var(--ui-color-field-text);
    box-shadow: var(--ui-shadow-md);
    position-area: block-end span-inline-end;
    position-try-fallbacks: flip-block;
    position-visibility: anchors-visible;
    overscroll-behavior: none;
  }
`;

// The date picker on the design language's tokens: the page's look also in the popover (the tokens inherit into the
// picker's shadow root).
const PICKER_THEME = constant(createDatePickerTheme({
  borderColor: uiToken('color-divider'),
  buttonBorderRadius: uiToken('radius-md'),
  cellAdjacentTextColor: uiToken('color-muted'),
  cellCurrentTextColor: uiToken('color-accent'),
  cellHighlightedBackgroundColor: uiToken('color-subtle'),
  cellHoverBackgroundColor: uiToken('color-hover'),
  cellHoverTextColor: uiToken('color-field-text'),
  cellInRangeBackgroundColor: `color-mix(in srgb, ${uiToken('color-accent')} 15%, transparent)`,
  cellSelectedBackgroundColor: uiToken('color-accent'),
  cellSelectedHoverBackgroundColor: `color-mix(in srgb, ${uiToken('color-accent')} 85%, ${
    uiToken('color-background')
  })`,
  cellSelectedTextColor: uiToken('color-on-accent'),
  focusRingColor: uiToken('color-accent'),
  fontSize: uiToken('font-size-sm'),
  headerActiveBackgroundColor: uiToken('color-active'),
  headerActiveTextColor: uiToken('color-field-text'),
  headerHoverBackgroundColor: uiToken('color-hover'),
  headerHoverTextColor: uiToken('color-field-text'),
  headerTextColor: uiToken('color-muted'),
}));

let sheet: CSSStyleSheet | undefined;

// One stylesheet for every date field, made on first use (not when the module loads: no DOM needed to import it).
function dateFieldStyleSheet(): CSSStyleSheet {
  if (sheet === undefined) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(withUiFallbacks(FIELD_PARTS_CSS + CSS));
  }

  return sheet;
}
