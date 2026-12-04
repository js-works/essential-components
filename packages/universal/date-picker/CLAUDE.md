# date-picker

A date picker without any framework and without a custom element (`createDatePicker()`): dates, weeks, months, quarters, years and times, one, several or
a range, in month, year, decade and century views, with a digital time input.

The main rule of this package: it stays vanilla JavaScript, without any runtime dependency (no Lit, no lit-html, no
framework) and without a custom element, so it can be embedded in any UI library, and it supports server-side rendering
(Declarative Shadow DOM: its virtual DOM renders to a string too). A change that breaks one of them is not an option.

## Conventions

The general rules (`packages/ai`, always copied along with this package):

@../../ai/instructions/common/general.md
@../../ai/instructions/common/typescript.md
@../../ai/instructions/frontend/general.md
@../../ai/instructions/frontend/css.md
@../../ai/instructions/frontend/i18n.md

This repository's rules for it (see the root's `CLAUDE.md`):

- Tier 1 (for any stack): no UI library, no i18n library (an `I18nAdapter`). A tier-2 package may depend on it, never
  the other way round.
- Its default look follows the design language (`ui.css`, its `ui-*` values; the cells and options `5px`, like
  buttons). The `--ui-*` tokens only in its demo, never in `src/main/`.

## Working rules

- Always add behavior details we decide (also small ones) to this file, in the same step as the code.
- `src/main/api/`: the API types only. `base.ts` (`DatePicker`, `DatePickerConfig`, `DatePickerProperties`,
  `DatePickerSelectionMode`, `DatePickerCalendarSize`), `texts.ts` (`DatePickerTextKey`, `DatePickerParams`),
  `i18n.ts` (a verbatim copy of the types in `frontend/i18n.md`). No theme yet (see the todo).
- The license: MIT (`LICENSE`).

## Stack

- TypeScript (strict), Vite (library mode), npm. Vanilla, in the shadow DOM of the app's container; no runtime
  dependencies.
- Its own small virtual DOM (`view/vdom.ts`): `render` into a container, `renderToString` without a DOM (server-side
  rendering: escaped texts and attributes, no handlers, `true` as an attribute without a value, void elements without
  an end tag). Children matched by their `key` prop where they have one (a moved child keeps its node and an input its
  focus), else by position. `DatePickerView.renderToString()` gives the whole picker.
- Tests: Vitest with jsdom (`src/test/`).
- `.npmrc`, `.editorconfig`, dprint (`dprint.json`, line width 120, single quotes) as in the other packages.
- `npm run loc`: the lines of code per part (`scripts/loc.ts`, with `sloc`); `npm run loc:files`: per file.

## Layout

- `src/main/core/`: no DOM.
  - `calendar.ts`: the `Calendar` type (the sheets of a calendar system); `gregorian-calendar.ts` its only one.
  - `calendar-locale.ts`: formatting by `Intl` (cached formatters), and the first day of the week and the weekend by
    region (CLDR's data: `Intl` has no week info in every browser yet). A locale without a region takes its likely one
    (`de` is `DE`, `Intl.Locale.maximize()`).
  - `selection-modes.ts`: per mode its select type (single, multi, range), first view, kind (calendar, time,
    calendar+time) and unit.
  - `value.ts`: the value's text read per mode (`parseValue`); `texts.ts`: the localizer.
- `src/main/view/`: `date-picker-view.ts` (`DatePickerView`: the state and the rendering), `vdom.ts`, `icons.ts`,
  `styles.ts`.
- `src/main/picker/`: `createDatePicker` (the properties, their checks, the render scheduling, the shadow root).
- `src/demo/`: `date-picker-demo.ts` (`DatePickerDemo`, a light DOM element, exported and not registered): the picker as a card with its value below, the controls in a column beside it (native
  selects and checkboxes; the weekend and week options only for the modes made of days). The min. and max. dates are
  date fields of the demo (`date-field.ts`, `DemoDateField`, registered as `<date-picker-demo-date-field>`): a
  read-only text box and a button that open this picker in a popover; not in a `<label>` (a click in the popup would
  reach the label, which clicks the input again). Its "Locale"
  select overrides the page's language for the picker (the demo's adapter, `setDemoLocale`; `ar-SA` right to left).
  `npm run dev` inside the package; on the root page under "Components".

## Behavior (decided)

- `createDatePicker(config)`: the config has the properties, `value` (the start), `i18n`, `styles` (CSS after the
  picker's own) and `onChange(value)`. No custom element: the app renders it into any container (a `<div>`), and the
  picker brings no tag of its own.
- `render(container)`: into the container's shadow root (the one the server's Declarative Shadow DOM created, else a
  new open one), with the stylesheet adopted (one per `styles`, shared); then again by itself after every change.
  `renderToString()`: the container's content, `<template shadowrootmode="open"><style>…</style>…</template>`, which
  the app puts into its container's tag on the server. `destroy()` ends the renders and the i18n subscription.
- `update(properties)`: changes properties, an `undefined` changes nothing. An invalid one throws a `RangeError` (also
  in the config): a selection mode or calendar size not known, a minute step not a whole number from 1 to 60, an
  invalid `Date`.
- `minDate`, `maxDate`: `Date | null`, the days in local time.
- `minuteStep`: a whole number from 1 to 60, `1` by default.
- `value`: a text, read and set.
  - Per unit: `2026-12-04`, `2026-W49`, `2026-12`, `2026-Q4`, `2026`; a time `14:30`; a date with its time
    `2026-12-04T14:30`. Several comma-separated: a multi mode all (sorted, each once), a range its two ends in order.
  - A complete one-day range has both ends (`A,A`); a range with only its start has one.
  - A time mode always has a value (`00:00` before a choice).
  - Setting it: what does not fit the mode is left out (a range keeps a valid start); the view shows the month (or
    year) of its first key.
  - A new selection mode reads the value's text again (as last set or changed): what does not fit is dropped.
- `onChange` only on a change by the user; never on setting the value or `update`.
- `resetView()`: back to the mode's first view, in the month of today.
- Locale and texts only from the adapter (`en-US` and English without one). Its `onChange` renders again. Month and
  weekday names, the first day of the week, the weekend and the 12- or 24-hour clock follow the locale.
- The texts (namespace `datePicker`): `src/main/texts/en.ts`, the MF2 messages in `locales/en.json` and `de.json`.
- The time rows: a mode with a date and a time has them under the sheet (no view of its own): "Time" for one, "From"
  and "To" for a range (under the sheet side by side with a dash between, the labels only for assistive tech, so the
  two fit with AM/PM in the picker's width; each time with its date small below it, the label until the date is
  chosen, so it is clear which time belongs to which date; weighed: the labels above the boxes, the dash alone (which
  time is whose is unclear before the second date), two rows with the date on the left (one row taller)); under the
  sheet the boxes are smaller and AM/PM horizontal; a time mode shows only its rows (no label for one time), with larger boxes. The rows can be
  used before a date is chosen: the time is kept and enters the value with the date. Chosen over a time view of its own
  behind a link (more clicks, date and time never seen together) and over the time beside the sheet (much wider).
- The time: two digit boxes, hour and minute (Material's digital input), and an AM/PM switch for a 12-hour
  locale. A box accepts digits only (typed, pasted or dropped; anything else is not inserted) and takes them on `change` (Enter or leaving it; an out-of-range number is put back, a 12-hour hour
  keeps the half of the day) and the arrow keys Up and Down (both ends wrap; the minutes by `minuteStep`, to the next
  value on its grid, also from a minute off it), and the mouse wheel like them, only while the box has the focus (so
  scrolling the page never changes the time; one step per 50px, about a notch; a trackpad's small deltas add up). Every
  change of the time calls `onChange`. Chosen over scroll wheels
  (about 250 lines more: looping, centring, resize) and native selects (the operating system's look).
- Renders are batched in a microtask; the one of `render` is synchronous.

## Todo (later)

- The look by a theme (`DatePickerTheme`, `createDatePickerTheme()`, the stylesheet's `var(--param-…)` placeholders):
  the look is still set by `--cal-*` custom properties (their defaults on `:host`, the container), against the CSS rules (no custom
  properties in a package). Also the internal ones (`--cal-cell-radius-*`).
- Keyboard and screen readers for the calendar: the cells are `<a>`s without `href` (not focusable), the header's
  arrows and title `<div>`s. Only the time's boxes and AM/PM have keyboard support.
- Form integration (a name and a hidden input, required, validity): no form-associated element does it.
- Hydration: `render` adopts the server's DOM (Declarative Shadow DOM) instead of rendering it once more (it looks the
  same; about 40 lines more).
- AM/PM are fixed English labels.
