import type { DatePickerClassConfig } from '../index.js';

export { createStyleSheet };

// The stylesheet of one element class: our CSS, followed by the extra `styles`. With `adoptedStyleSheets` it is shared
// by all elements of the class; where that is missing, each element gets a copy in a `<style>`.
function createStyleSheet(config: DatePickerClassConfig): CSSStyleSheet | string {
  const css = `${CSS}\n${config.styles ?? ''}`;

  if (typeof CSSStyleSheet === 'function' && 'replaceSync' in CSSStyleSheet.prototype) {
    try {
      const sheet = new CSSStyleSheet();

      sheet.replaceSync(css);

      return sheet;
    } catch {
      return css;
    }
  }

  return css;
}

// The look is set by the `--cal-*` custom properties: their defaults on `:host` follow the design language (its `ui-*`
// values), and a host overrides them from outside (`date-picker { --cal-cell-selected-background-color: … }`).
const CSS = /* css */ `
  :host {
    display: inline-block;

    --cal-font-family: inherit;
    --cal-font-size: 0.875rem;
    --cal-color: inherit;
    --cal-background-color: transparent;
    --cal-border-color: light-dark(#dee2e6, #424242);

    --cal-header-background-color: transparent;
    --cal-header-hover-color: CanvasText;
    --cal-header-hover-background-color: light-dark(#f5f5f5, #1d1d1d);
    --cal-header-active-color: CanvasText;
    --cal-header-active-background-color: light-dark(#e9ecef, #262626);
    --cal-header-accentuated-color: light-dark(#fff, #111);
    --cal-header-accentuated-background-color: light-dark(#0a5cc2, #78b0ff);
    --cal-header-accentuated-hover-color: light-dark(#fff, #111);
    --cal-header-accentuated-hover-background-color: color-mix(in srgb, light-dark(#0a5cc2, #78b0ff) 85%, light-dark(#000, #fff));
    --cal-header-accentuated-active-color: light-dark(#fff, #111);
    --cal-header-accentuated-active-background-color: color-mix(in srgb, light-dark(#0a5cc2, #78b0ff) 70%, light-dark(#000, #fff));

    /* The header's title and its arrows. */
    --cal-nav-color: light-dark(#666, #bbb);
    --cal-focus-ring-color: light-dark(#0a5cc2, #78b0ff);

    --cal-cell-hover-color: CanvasText;
    --cal-cell-hover-background-color: light-dark(#f5f5f5, #1d1d1d);
    --cal-cell-disabled-color: light-dark(#adb5bd, #5c5f66);
    --cal-cell-highlighted-background-color: light-dark(#f7f7f7, #1a1a1a);
    --cal-cell-adjacent-color: light-dark(#666, #bbb);
    --cal-cell-adjacent-disable-color: light-dark(#ced4da, #424242);
    --cal-cell-current-highlighted-color: light-dark(#0a5cc2, #78b0ff);
    --cal-cell-selected-color: light-dark(#fff, #111);
    --cal-cell-selected-background-color: light-dark(#0a5cc2, #78b0ff);
    --cal-cell-selected-hover-background-color: color-mix(in srgb, light-dark(#0a5cc2, #78b0ff) 85%, light-dark(#000, #fff));
    --cal-cell-selection-range-background-color: color-mix(in srgb, light-dark(#0a5cc2, #78b0ff) 15%, transparent);

    /* The inactive From:/To: tab on hover. */
    --cal-tab-hover-background-color: light-dark(#f5f5f5, #1d1d1d);
    /* The radius of the cells, the hour and minute options and the header's buttons. */
    --cal-button-border-radius: 5px;
  }

  :host([hidden]) {
    display: none;
  }

  .cal-base {
    display: flex;
    flex-direction: column;
    color: var(--cal-color);
    background-color: var(--cal-background-color);
    font-family: var(--cal-font-family);
    font-size: var(--cal-font-size);
    user-select: none;
    min-width: 17.5em;
    min-height: 14.5em;
  }
  
  .cal-base * {
    box-sizing: border-box;
  }

  .cal-view--month .cal-sheet {
    min-height: 10em;
  }

  .cal-view--year .cal-sheet,
  .cal-view--decade .cal-sheet {
    min-height: 7em;
  }

  .cal-view--century .cal-sheet {
    min-height: 10em;
  }

  /* calendar sheet and sheet header */

  .cal-header {
    display: grid;
    grid-template-columns: min-content auto min-content;
    align-items: stretch;
    color: var(--cal-nav-color);
    background-color: var(--cal-header-background-color);
  }

  .cal-header--accentuated {
    color: var(--cal-header-accentuated-color);
    background-color: var(--cal-header-accentuated-background-color);
  }

  .cal-title:not(.cal-title--disabled),
  .cal-prev:not(.cal-prev--disabled),
  .cal-next:not(.cal-next--disabled) {
    cursor: pointer;
  }

  /* The picker's usual radius, so the hover and pressed fills below read as
     rounded chips like everything else here rather than square blocks. Set
     unconditionally rather than inside :hover — a radius with no background is
     invisible, and this way it covers the pressed state too, including the
     touch and keyboard cases where :active fires without :hover.
     Only the non-accentuated header: there the fills sit on a plain background,
     whereas an accentuated header is itself a filled bar edge to edge. */
  .cal-header:not(.cal-header--accentuated)
    > :where(
      .cal-title:not(.cal-title--disabled),
      .cal-prev:not(.cal-prev--disabled),
      .cal-next:not(.cal-next--disabled)
    ) {
    border-radius: var(--cal-button-border-radius);
  }

  .cal-header:not(.cal-header--accentuated)
    > :where(
      .cal-title:not(.cal-title--disabled),
      .cal-prev:not(.cal-prev--disabled),
      .cal-next:not(.cal-next--disabled)
    ):hover {
    color: var(--cal-header-hover-color);
    background-color: var(--cal-header-hover-background-color);
  }
  
  .cal-header:not(.cal-header--accentuated)
    > :where(
      .cal-title:not(.cal-title--disabled),
      .cal-prev:not(.cal-prev--disabled),
      .cal-next:not(.cal-next--disabled)
    ):active {
    color: var(--cal-header-active-color);
    background-color: var(--cal-header-active-background-color);
  }


  .cal-header--accentuated
    > :where(
      .cal-title:not(.cal-title--disabled),
      .cal-prev:not(.cal-prev--disabled),
      .cal-next:not(.cal-next--disabled)
    ):hover {
    color: var(--cal-header-accentuated-hover-color);
    background-color: var(--cal-header-accentuated-hover-background-color);
  }

  .cal-header--accentuated
    > :where(
      .cal-title:not(.cal-title--disabled),
      .cal-prev:not(.cal-prev--disabled),
      .cal-next:not(.cal-next--disabled)
    ):active {
    color: var(--cal-header-accentuated-active-color);
    background-color: var(--cal-header-accentuated-active-background-color);
  }

  .cal-title {
    text-align: center;
    text-transform: capitalize;
  }

  .cal-title,
  .cal-prev,
  .cal-next {
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 0.15em 0.5em;
  }

  .cal-prev--disabled,
  .cal-next--disabled {
    visibility: hidden;
  }

  .cal-sheet {
    display: grid;
    grid-template-rows: auto;
    align-items: stretch;
    flex-grow: 1;
  }

  .cal-column-name {
    text-align: center;
    padding: 0.3em 0.25em;
    font-size: 90%;
    text-transform: capitalize;
  }

  .cal-column-name--highlighted {
    background-color: var(--cal-cell-highlighted-background-color);
  }

  .cal-row-name {
    align-self: center;
    text-align: center;
    min-width: 2em;
    font-size: 75%;
    padding: 0.125em;
  }

  .cal-cell--highlighted {
    background-color: var(--cal-cell-highlighted-background-color);
  }

  .cal-cell {
    /* The four corner radii, as custom properties rather than applied here.
       Custom properties cascade independently of whichever rule ends up reading
       them, which is what lets .cal-cell--joined-* below zero a corner without
       having to out-specify the selected / in-range / :hover rules that apply
       it — those three have wildly different specificities, and the :hover one
       is the highest. Setting them on .cal-cell itself (rather than applying a
       radius here) also keeps the weekend column band square: it paints a
       background but never reads these. */
    --cal-cell-radius-start-start: var(--cal-button-border-radius);
    --cal-cell-radius-start-end: var(--cal-button-border-radius);
    --cal-cell-radius-end-start: var(--cal-button-border-radius);
    --cal-cell-radius-end-end: var(--cal-button-border-radius);
    /* Positioning context for the fill layer below. */
    position: relative;
    display: flex;
    flex-grow: 1;
    justify-content: center;
    align-items: center;
    justify-items: stretch;
    padding: 0.1em 0.45em;
    text-transform: capitalize;
    hyphens: auto;
  }

  /* Rounded to match the selected cell below — the two sit directly against
     each other in the grid, so a square hover next to a rounded selection reads
     as two different shape languages. The weekend and selection-range tints are
     deliberately left square: those are column and row *bands*, not cells, and
     the range already rounds its own outer ends. */
  .cal-cell:not(.cal-cell--disabled):not(.cal-cell--selected):hover {
    color: var(--cal-cell-hover-color);
  }

  .cal-cell:not(.cal-cell--disabled):not(.cal-cell--selected):hover::before {
    background-color: var(--cal-cell-hover-background-color);
  }

  /* The selection/hover fill is painted by this layer rather than by the cell's
     own background, because the two need different shapes: the weekend column
     tint is a full-bleed square that must run edge to edge, while the fill is a
     rounded chip. One element can't do both — border-radius clips every one of
     an element's background layers identically — so the tint stays on the cell
     and the fill sits on top of it here.
     Inherits the corner properties from the cell, so it rounds and joins
     exactly as the joined-edge rules dictate. */
  .cal-cell::before {
    content: '';
    position: absolute;
    inset: 0;
    border-start-start-radius: var(--cal-cell-radius-start-start);
    border-start-end-radius: var(--cal-cell-radius-start-end);
    border-end-start-radius: var(--cal-cell-radius-end-start);
    border-end-end-radius: var(--cal-cell-radius-end-end);
  }

  /* Above the fill layer. Both are positioned with z-index auto, so paint order
     is DOM order and ::before comes first — but the text needs a position for
     that to apply to it at all. */
  .cal-cell-text {
    position: relative;
  }

  .cal-cell:not(.cal-cell--disabled) {
    cursor: pointer;
  }

  .cal-cell--selected:not(.cal-cell--disabled) {
    color: var(--cal-cell-selected-color);
  }

  .cal-cell--selected:not(.cal-cell--disabled)::before {
    background-color: var(--cal-cell-selected-background-color);
  }

  .cal-cell--selected:not(.cal-cell--disabled):hover::before {
    background-color: var(--cal-cell-selected-hover-background-color);
  }

  .cal-cell--disabled {
    cursor: not-allowed;
    color: var(--cal-cell-disabled-color);
  }

  .cal-cell--disabled.cal-cell--adjacent > .cal-cell-text {
    opacity: 10%;
  }

  .cal-cell--adjacent:not(.cal-cell--disabled):not(.cal-cell--selected) {
    color: var(--cal-cell-adjacent-color);
  }

  .cal-cell--adjacent.cal-cell--disabled {
    color: var(--cal-cell-adjacent-disable-color);
  }

  .cal-cell--current {
    font-weight: 600;
  }
  
  .cal-cell--current:not(.cal-cell--selected):not(.cal-cell--disabled) {
    color: var(--cal-cell-current-highlighted-color);
  }

  /* Ink follows the fill, not the cell's other roles. Anything wearing the light
     fill — selection range, the range being proposed, or hover — takes the dark
     text colour, and anything wearing the dark fill takes the light one (see
     .cal-cell--selected above, the only rule that colours a selected cell).
     Four selector units deep so these outrank the adjacent and current rules
     above, which are three, rather than depending on source order to break a
     tie. Disabled cells are deliberately excluded: their low contrast is what
     marks them unavailable, and a disabled day can legitimately sit inside a
     range (disable-weekends plus a range spanning a weekend). */
  .cal-cell.cal-cell--in-selection-range:not(.cal-cell--selected):not(.cal-cell--disabled),
  .cal-cell.cal-cell--in-pending-range:not(.cal-cell--selected):not(.cal-cell--disabled),
  .cal-cell:not(.cal-cell--selected):not(.cal-cell--disabled):hover {
    color: var(--cal-cell-hover-color);
  }

  .cal-cell--in-selection-range:not(.cal-cell--selected)::before,
  .cal-cell--in-pending-range:not(.cal-cell--selected)::before {
    background-color: var(--cal-cell-selection-range-background-color);
  }

  /* Where a filled cell touches another one, the shared edge is squared off, so
     a run of them reads as a single region instead of a row of rounded tiles
     with notches between them. Both axes: horizontally along a week, and
     vertically between the same weekday in consecutive weeks. Applies to every
     fill — selected, selection range, and hover.
     These only set the corner variables; the rules that read them are above.
     Logical corners (start-start = top-left in LTR, top-right in RTL) so this
     holds in an RTL sheet, where the previous item in reading order sits to the
     visual right. */
  .cal-cell--joined-inline-start {
    --cal-cell-radius-start-start: 0;
    --cal-cell-radius-end-start: 0;
  }

  .cal-cell--joined-inline-end {
    --cal-cell-radius-start-end: 0;
    --cal-cell-radius-end-end: 0;
  }

  .cal-cell--joined-block-start {
    --cal-cell-radius-start-start: 0;
    --cal-cell-radius-start-end: 0;
  }

  .cal-cell--joined-block-end {
    --cal-cell-radius-end-start: 0;
    --cal-cell-radius-end-end: 0;
  }

  /* time rows: under the sheet (a mode with a date and a time), or alone (a time mode) */

  .cal-time-rows {
    display: flex;
    flex-direction: column;
    gap: 0.25em;
    margin-block-start: 0.5em;
    padding-block-start: 0.5em;
    border-block-start: 1px solid var(--cal-border-color);
  }

  .cal-view--time {
    min-height: auto;
  }

  .cal-view--time .cal-time-rows {
    margin: 0;
    padding: 0.5em;
    border: none;
  }

  .cal-time-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75em;
  }

  .cal-time-label {
    min-width: 3em;
    opacity: 0.75;
  }

  .cal-time-rows--side-by-side {
    flex-direction: row;
    justify-content: center;
    align-items: center;
    gap: 0.4em;
  }

  .cal-time-rows--side-by-side .cal-time-row {
    flex-direction: column;
    gap: 0.15em;
  }

  /* The dash in line with the boxes, not with the dates below them. */
  .cal-time-range-dash {
    align-self: flex-start;
    margin-block-start: 0.35em;
    opacity: 0.5;
  }

  .cal-time-date {
    font-size: 0.8em;
    opacity: 0.75;
    white-space: nowrap;
  }

  .cal-time-rows--compact :is(.cal-time-digits, .cal-time-separator) {
    font-size: 1.25em;
  }

  .cal-time-rows--compact .cal-time-selector {
    gap: 0.2em;
  }

  .cal-time-rows--compact .cal-time-meridiem {
    flex-direction: row;
    margin-inline-start: 0.2em;
  }

  .cal-time-rows--compact .cal-time-meridiem-option {
    padding: 0.1em 0.3em;
    font-size: 0.75em;
  }

  .cal-time-rows--compact .cal-time-meridiem-option + .cal-time-meridiem-option {
    border-block-start: none;
    border-inline-start: 1px solid var(--cal-border-color);
  }

  /* time selector: two digit boxes (hour, minute) and an AM/PM switch, see #renderTimeSelector; larger in a time mode */

  .cal-time-selector {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 0.4em;
  }

  /* A box with a tinted fill, the accent's when it has the focus. */
  .cal-time-digits {
    box-sizing: border-box;
    width: 2.2em;
    padding: 0.1em 0;
    border: none;
    border-radius: var(--cal-button-border-radius);
    background-color: var(--cal-cell-highlighted-background-color);
    color: inherit;
    font: inherit;
    font-size: 1.5em;
    font-variant-numeric: tabular-nums;
    text-align: center;
    caret-color: var(--cal-focus-ring-color);
  }

  .cal-time-digits:hover {
    background-color: var(--cal-cell-hover-background-color);
  }

  .cal-time-digits:focus {
    background-color: var(--cal-cell-selection-range-background-color);
  }

  .cal-time-digits:focus-visible {
    outline: 2px solid var(--cal-focus-ring-color);
    outline-offset: 1px;
  }

  .cal-time-separator {
    font-size: 1.5em;
    opacity: 0.5;
  }

  .cal-view--time :is(.cal-time-digits, .cal-time-separator) {
    font-size: 2.25em;
  }

  .cal-time-meridiem {
    display: flex;
    flex-direction: column;
    margin-inline-start: 0.4em;
    border: 1px solid var(--cal-border-color);
    border-radius: var(--cal-button-border-radius);
    overflow: hidden;
  }

  .cal-time-meridiem-option {
    padding: 0.1em 0.5em;
    border: none;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 0.85em;
    cursor: pointer;
  }

  .cal-time-meridiem-option + .cal-time-meridiem-option {
    border-block-start: 1px solid var(--cal-border-color);
  }

  .cal-time-meridiem-option:hover {
    background-color: var(--cal-cell-hover-background-color);
  }

  .cal-time-meridiem-option--selected,
  .cal-time-meridiem-option--selected:hover {
    background-color: var(--cal-cell-selected-background-color);
    color: var(--cal-cell-selected-color);
    cursor: default;
  }

  .cal-time-meridiem-option:focus-visible {
    outline: 2px solid var(--cal-focus-ring-color);
    outline-offset: -2px;
  }

  /* Room between the header and the sheet below it. */
  .cal-header {
    margin-block-end: 0.0625em;
  }
`;
