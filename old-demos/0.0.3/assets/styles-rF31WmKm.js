function e(e,t,n){return Math.min(n,Math.max(t,e))}function t(e){if(typeof e==`object`&&e){for(let n of Object.values(e))t(n);Object.freeze(e)}return e}function n(e){return Object.fromEntries(Object.entries(e).filter(([,e])=>e!==void 0))}var r=t({badgeIconColor:`#fff`,borderColor:`light-dark(#b2b8be, #696a6c)`,borderRadius:`4px`,buttonBorderColor:`light-dark(#b2b8be, #696a6c)`,buttonBorderRadius:`5px`,buttonHoverBackgroundColor:`light-dark(#f5f5f5, #1d1d1d)`,dangerColor:`light-dark(#e03131, #ff6b6b)`,dividerColor:`light-dark(#dee2e6, #424242)`,dragOverBackgroundColor:`color-mix(in srgb, light-dark(#1a1a1a, #f0f0f0) 10%, transparent)`,dragOverBorderColor:`light-dark(#1a1a1a, #f0f0f0)`,focusRingColor:`light-dark(#1a1a1a, #f0f0f0)`,focusRingOffset:`2px`,focusRingWidth:`2px`,fontFamily:`inherit`,fontSize:`0.875rem`,iconButtonColor:`light-dark(#666, #bbb)`,mutedTextColor:`light-dark(#666, #bbb)`,previewBackgroundColor:`light-dark(#fff, #111)`,previewBorderRadius:`6px`,progressColor:`light-dark(#1a1a1a, #f0f0f0)`,progressTrackColor:`light-dark(#dee2e6, #424242)`,successColor:`light-dark(#2f9e44, #51cf66)`,textColor:`inherit`,thumbnailBackgroundColor:`light-dark(#f7f7f7, #1a1a1a)`,thumbnailBorderRadius:`2px`,thumbnailIconColor:`light-dark(#666, #bbb)`,tooltipBackgroundColor:`light-dark(#212529, #f1f3f5)`,tooltipBorderRadius:`2px`,tooltipTextColor:`light-dark(#fff, #212529)`});function i(e={}){return{...r,...n(e)}}var a=t({compact:{row:.286,drop:.571},normal:{row:.571,drop:.857},comfortable:{row:1.143,drop:1.429}});function o(e){let t=`${s(e.theme??r)}\n${e.styles??``}`;if(typeof CSSStyleSheet==`function`&&`replaceSync`in CSSStyleSheet.prototype)try{let e=new CSSStyleSheet;return e.replaceSync(t),e}catch{return t}return t}function s(e){let t=e.mutedTextColor,n=e.borderColor,r=e.dividerColor,i=e.buttonHoverBackgroundColor,o=e.progressColor,s=e.progressTrackColor,c=e.previewBackgroundColor;return`
:host {
  /* A column: our label (if any) and the frame. With a height limit on the element (e.g. \`max-height\`), the frame
     shrinks and its list scrolls, so the line below the list stays visible. Without one, it is as high as its content. */
  display: flex;
  flex-direction: column;
  color: ${e.textColor};
  font-family: ${e.fontFamily};
  /* The base size. All sizes and spacings are relative to it (\`em\`), so it scales the whole element. The small texts
     are 6/7 of it: their spacings are relative to their own size. */
  font-size: ${e.fontSize};
  /* Nothing is selectable except the file names (see \`.name\`). Safari still needs the prefix. */
  -webkit-user-select: none;
  user-select: none;
}

:host([hidden]) {
  display: none;
}

/* A table with one line per file, and below it one line with the prompt, "Browse", the hints and "Upload all". The
   whole element is the drop target. The columns of all rows line up (subgrid). */
/* Our own label, above the element (only when it has one). */
.label {
  margin-block-end: 0.429em;
  font-weight: 500;
}

/* The error text below the frame (only when there is one): the app's, or our own message of an invalid element. The
   frame turns to the danger color with it. */
.error {
  margin-block-start: 0.5em;
  color: ${e.dangerColor};
  font-size: 0.857em;
  font-weight: 500;
}

.root {
  display: grid;
  /* The list grows with its files, up to the space the element leaves it (see \`:host\`). */
  grid-template-rows: minmax(0, auto) auto;
  grid-template-columns: minmax(0, 1fr) auto;
  grid-template-areas: 'list list' 'drop action';
  min-height: 0;
  /* For the narrow layout (see \`@container\` below). The element takes its width from outside. */
  container: file-upload / inline-size;
  border: 1px solid ${n};
  border-radius: ${e.borderRadius};

  &[data-invalid] {
    border-color: ${e.dangerColor};
  }

  &[inert] {
    opacity: 0.6;
  }

  &[data-dragging] {
    border-color: ${e.dragOverBorderColor};
    background-color: ${e.dragOverBackgroundColor};
  }
}

.drop-area {
  display: flex;
  flex-wrap: wrap;
  grid-area: drop;
  align-items: center;
  gap: 0.571em;
  padding: ${a.normal.drop}em 0.857em;

  :where(.root[data-density='compact']) & {
    padding-block: ${a.compact.drop}em;
  }

  :where(.root[data-density='comfortable']) & {
    padding-block: ${a.comfortable.drop}em;
  }
}

.prompt {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.571em;
}

/* In the text color, like the prompt next to it. */
.drop-icon {
  width: 1.143em;
  height: 1.143em;
}

.limits {
  margin-inline-start: auto;
  color: ${t};
  font-size: 0.857em;
}

button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  border: 1px solid transparent;
  border-radius: ${e.buttonBorderRadius};
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;

  &:focus-visible {
    outline: ${e.focusRingWidth} solid ${e.focusRingColor};
    outline-offset: ${e.focusRingOffset};
  }
}

.text-button {
  gap: 0.5em;
  padding: 0.333em 1em;
  /* Darker than the other borders, so the button stands out as a control. All text buttons look the same, none in the
     accent color: as harmless as possible, because they rarely match the buttons of the app exactly. */
  border-color: ${e.buttonBorderColor};
  /* The size of the prompt next to it (it was 0.857em, too small). */
  font-size: 1em;
  font-weight: 600;

  &:hover {
    background-color: ${i};
  }

  & svg {
    width: 1.167em;
    height: 1.167em;
  }
}

.list-header {
  display: flex;
  grid-area: action;
  gap: 0.571em;
  align-items: center;
  padding-inline-end: 0.857em;
}

.list {
  display: grid;
  grid-area: list;
  grid-template-columns: auto minmax(0, 1fr) auto auto auto auto;
  /* The rows keep their own height when the list has less space than it needs: it scrolls. */
  grid-auto-rows: max-content;
  align-content: start;
  column-gap: 0.857em;
  min-height: 0;
  overflow: auto;
  /* No bounce at its ends (Firefox's elastic overscroll), and the page does not scroll on (2026-10-08). */
  overscroll-behavior: none;
  margin: 0;
  padding: 0;
  border-bottom: 1px solid ${r};
  list-style: none;
}

.row {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: subgrid;
  align-items: center;
  padding: ${a.normal.row}em 0.857em;

  :where(.root[data-density='compact']) & {
    padding-block: ${a.compact.row}em;
  }

  :where(.root[data-density='comfortable']) & {
    padding-block: ${a.comfortable.row}em;
  }

  /* With \`removeDone\`: a done file fades out before it leaves the list (the element's \`LEAVE_TIME\`). */
  &[data-leaving] {
    opacity: 0;
    transition: opacity 0.3s ease-in;
  }

  & + & {
    border-top: 1px solid ${r};
  }
}

.info,
.name-line,
.progress-line {
  display: contents;
}

.thumbnail {
  display: flex;
  position: relative;
  grid-column: 1;
  align-items: center;
  justify-content: center;
  width: 1.714em;
  height: 1.714em;
  border-radius: ${e.thumbnailBorderRadius};
  background-color: ${e.thumbnailBackgroundColor};
  color: ${e.thumbnailIconColor};

  & img {
    width: 100%;
    height: 100%;
    border-radius: inherit;
    object-fit: cover;
  }

  /* A preview opens large in a dialog. The thumbnail does not clip, so the focus outline stays visible. */
  & .preview-button {
    display: block;
    width: 100%;
    height: 100%;
    padding: 0;
    border: none;
    border-radius: inherit;
    cursor: zoom-in;
  }

  & svg {
    width: 1.143em;
    height: 1.143em;
  }

  /* The icon of the status (without a preview). */
  .row[data-status='done'] & {
    color: ${e.successColor};
  }

  .row:is([data-status='error'], [data-status='rejected']) & {
    color: ${e.dangerColor};
  }

  & [data-icon='spinner'] {
    animation: spin 1s linear infinite;
  }

  /* The status on a preview, in its corner. */
  & .badge {
    display: flex;
    position: absolute;
    inset-block-end: 0;
    inset-inline-end: 0;
    align-items: center;
    justify-content: center;
    width: 0.75em;
    height: 0.75em;
    border-radius: 50%;
    background-color: ${e.successColor};
    color: ${e.badgeIconColor};
    pointer-events: none;

    .row:is([data-status='error'], [data-status='rejected']) & {
      background-color: ${e.dangerColor};
    }

    /* While uploading: a dot with a ring that grows and fades. */
    &[data-badge='pulse'] {
      background-color: ${o};
      animation: pulse 1.2s ease-out infinite;
    }

    & svg {
      width: 0.5em;
      height: 0.5em;
      stroke-width: 3;
    }
  }
}

@keyframes spin {
  to {
    rotate: 1turn;
  }
}

@keyframes pulse {
  from {
    box-shadow: 0 0 0 0 color-mix(in srgb, ${o} 60%, transparent);
  }

  to {
    box-shadow: 0 0 0 0.3em transparent;
  }
}

@media (prefers-reduced-motion: reduce) {
  .thumbnail :is([data-icon='spinner'], [data-badge='pulse']) {
    animation: none;
  }

  .row[data-leaving] {
    transition: none;
  }
}

.name {
  grid-column: 2;
  overflow: hidden;
  font-weight: 400;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.size {
  grid-column: 3;
  color: ${t};
  font-size: 0.857em;
}

.progress {
  grid-column: 4;
  width: 4.571em;
  height: 0.286em;
  overflow: hidden;
  border: none;
  border-radius: 999px;
  appearance: none;
  background-color: ${s};
  color: ${o};

  &::-webkit-progress-bar {
    background-color: ${s};
  }

  &::-webkit-progress-value {
    background-color: ${o};
  }

  &::-moz-progress-bar {
    background-color: ${o};
  }
}

.status {
  grid-column: 5;
  color: ${t};
  font-size: 0.857em;
  font-weight: 500;

  .row[data-status='done'] & {
    color: ${e.successColor};
  }

  .row:is([data-status='error'], [data-status='rejected']) & {
    color: ${e.dangerColor};
  }
}

.actions {
  display: flex;
  grid-column: 6;
  /* Right-aligned, so "Remove" (always the last one) lines up in every row. */
  justify-content: flex-end;
  gap: 0.286em;
}

/* Narrow: two lines per file. The first one with the thumbnail, the name, the size and the buttons, the second one with
   the progress bar (filling the line) and the status. */
@container file-upload (width < 60em) {
  .list {
    grid-template-columns: auto minmax(0, 1fr) auto auto;
  }

  .row {
    row-gap: 0.143em;
  }

  .thumbnail,
  .name,
  .size,
  .actions {
    grid-row: 1;
  }

  .actions {
    grid-column: 4;
  }

  .progress-line {
    display: flex;
    grid-row: 2;
    grid-column: 2 / -1;
    align-items: center;
    gap: 0.857em;
  }

  .progress {
    flex: 1;
    width: auto;
    min-width: 0;
  }
}

.icon-button {
  width: 2em;
  height: 2em;
  padding: 0;
  color: ${e.iconButtonColor};

  & svg {
    width: 1.143em;
    height: 1.143em;
  }

  &:hover {
    background-color: ${i};
    color: inherit;
  }
}

/* The button whose tooltip is shown (an icon button or a preview). */
[data-tooltip-anchor] {
  anchor-name: --tooltip-anchor;
}

.tooltip {
  position-anchor: --tooltip-anchor;
  position-area: top;
  position-try-fallbacks: flip-block;
  inset: auto;
  margin: 0.5em;
  padding: 0.333em 0.667em;
  border: none;
  border-radius: ${e.tooltipBorderRadius};
  background-color: ${e.tooltipBackgroundColor};
  color: ${e.tooltipTextColor};
  font-size: 0.857em;
  pointer-events: none;
}

/* A preview, large, in a modal dialog. */
.preview-dialog {
  max-width: 90vw;
  max-height: 90vh;
  padding: 0;
  overflow: hidden;
  border: 1px solid ${n};
  border-radius: ${e.previewBorderRadius};
  background-color: ${c};
  color: ${e.textColor};
  /* Fades in and grows a little when it opens (\`@starting-style\` below). When it closes, \`data-closing\` plays the
     same the other way round, and the dialog is closed when that has ended. */
  transition:
    opacity 0.3s ease-out,
    scale 0.3s ease-out;

  &[data-closing] {
    opacity: 0;
    scale: 0.95;
  }

  &::backdrop {
    background-color: rgb(0 0 0 / 60%);
    transition: background-color 0.3s ease-out;
  }

  &[data-closing]::backdrop {
    background-color: transparent;
  }

  & img {
    display: block;
    max-width: calc(90vw - 2px);
    max-height: calc(90vh - 2px);
    object-fit: contain;
  }

  /* Flush in the top corner, without a gap: the dialog clips the outer corner, only the inner one is rounded. The focus
     ring goes inside, where the dialog does not clip it. */
  & .dialog-close {
    position: absolute;
    inset-block-start: 0;
    inset-inline-end: 0;
    border-radius: 0;
    border-end-start-radius: ${e.previewBorderRadius};
    background-color: ${c};
    color: inherit;

    &:focus-visible {
      outline-offset: calc(-1 * ${e.focusRingWidth});
    }
  }
}

@starting-style {
  .preview-dialog[open] {
    opacity: 0;
    scale: 0.95;
  }

  .preview-dialog[open]::backdrop {
    background-color: transparent;
  }
}

@media (prefers-reduced-motion: reduce) {
  .preview-dialog,
  .preview-dialog::backdrop {
    transition: none;
  }
}

/* Without anchor positioning the tooltip could not be placed next to its button. The buttons keep their accessible
   names. */
@supports not (anchor-name: --tooltip-anchor) {
  .tooltip {
    display: none;
  }
}

/* The rules above set \`display\`, which would win over the \`hidden\` attribute. */
.root [hidden] {
  display: none;
}
`}export{e as a,i,o as n,t as o,r,a as t};