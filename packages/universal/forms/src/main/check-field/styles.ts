import { withUiFallbacks } from '../core/ui-tokens.js';
import { FIELD_PARTS_CSS } from '../field/field-parts.js';

export { checkFieldStyleSheet };

// The checkbox and the radio drawn by us, the same in every browser (the design language's `.ui-checkbox` and
// `.ui-radio`): a square or a circle with the border of the controls; checked, filled in the accent color with the
// check mark or the dot in the text on the accent. An option: the box, then its label and description.
const CSS = /* css */ `
  .options {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    &[data-orientation='horizontal'] {
      flex-direction: row;
      flex-wrap: wrap;
      column-gap: 1.25rem;
    }
  }

  .option {
    display: grid;
    grid-template-columns: auto 1fr;
    column-gap: 0.5rem;
    align-items: start;
    font-size: var(--ui-font-size-sm);
    line-height: 1.25rem;
    cursor: pointer;

    &:has(> :disabled) {
      color: var(--ui-color-muted);
      cursor: default;
    }
  }

  .option-text {
    display: flex;
    flex-direction: column;
  }

  .option-description {
    color: var(--ui-color-muted);
    font-size: var(--ui-font-size-xs);
    line-height: 1.3;
  }

  /* Indented to the labels, under the boxes' column. */
  .indented {
    margin-inline-start: 1.5rem;
  }

  .checkbox,
  .radio {
    box-sizing: border-box;
    flex: none;
    width: 1rem;
    height: 1rem;
    margin: 0.125rem 0 0;
    border: 1px solid var(--ui-color-border);
    background-color: var(--ui-color-field);
    appearance: none;
    cursor: pointer;

    &:hover {
      background-color: var(--ui-color-hover);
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
  }

  .checkbox {
    display: inline-grid;
    place-content: center;
    border-radius: 3px;

    &::before {
      content: '';
      width: 0.75rem;
      height: 0.75rem;
      background-color: var(--ui-color-on-accent);
      mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12l5 5l10 -10'/%3E%3C/svg%3E")
        center / contain no-repeat;
      visibility: hidden;
    }

    &:checked {
      border-color: var(--ui-color-accent);
      background-color: var(--ui-color-accent);

      &::before {
        visibility: visible;
      }
    }
  }

  .radio {
    border-radius: 50%;

    &:checked {
      border-color: var(--ui-color-accent);
      /* The dot: 0.375rem wide, with a 1px soft edge. */
      background: radial-gradient(circle, var(--ui-color-on-accent) 0.1875rem, transparent calc(0.1875rem + 1px))
        var(--ui-color-accent);
    }
  }
`;

let sheet: CSSStyleSheet | undefined;

// One stylesheet for the checkbox and the groups, made on first use.
function checkFieldStyleSheet(): CSSStyleSheet {
  if (sheet === undefined) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(withUiFallbacks(FIELD_PARTS_CSS + CSS));
  }

  return sheet;
}
