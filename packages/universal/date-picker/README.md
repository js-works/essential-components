# @local/date-picker

A date picker without a framework and without a custom element: dates, weeks, months, quarters, years and times; one,
several or a range. It renders into the shadow root of any container, and to a string on the server.

- No runtime dependencies; works with any UI library.
- Dates are Temporal's (`Temporal.PlainDate`); no `Date`.
- Keyboard and screen readers: WAI-ARIA's date picker pattern.
- Server-side rendering through Declarative Shadow DOM.

## Requirements

- The latest Chrome, Edge, Firefox or Safari (they have Temporal).
- For server-side rendering: Node 26 or newer, or another runtime with Temporal. There is no polyfill.

## Installation

The package is not on npm. Copy its folder (and `packages/ai`) into your monorepo; from then on the copy is yours.

## Quick start

```ts
import { createDatePicker } from '@local/date-picker';

const picker = createDatePicker({
  selectionMode: 'dateRange',
  onChange: (value) => console.log(value), // '2026-12-04,2026-12-11'
});

picker.render(document.querySelector('#calendar')!);
```

- `value` is text: `2026-12-04`, `2026-W49`, `2026-12`, `2026-Q4`, `2026`, `14:30`, `2026-12-04T14:30`. Several values
  (and a range's two ends) are comma-separated; `''` is none.
- Set `picker.value` to change the selection. `onChange` is only called for the user's changes.
- `picker.update({ … })` changes properties; `picker.destroy()` stops it.

## Selection modes

`selectionMode`: `date`, `dateTime`, `time`, `week`, `month`, `quarter`, `year`, each also as several (`dates`,
`weeks`, …) and as a range (`dateRange`, `dateTimeRange`, `timeRange`, `weekRange`, …). `date` by default.

## Options

| Property            | Default   | What it does                                                  |
| ------------------- | --------- | ------------------------------------------------------------- |
| `maxSheetCount`     | `1`       | Up to 3 months (years, …) side by side, as many as fit.       |
| `calendarSize`      | `minimal` | Days of the adjacent months: `minimal`, `default`, `maximal`. |
| `showWeekNumbers`   | `false`   | Week numbers before the rows.                                 |
| `highlightCurrent`  | `false`   | Today (this month, year) in the accent color.                 |
| `highlightWeekends` | `false`   | The weekend columns tinted (the locale's weekend).            |
| `disableWeekends`   | `false`   | Weekend days cannot be selected.                              |
| `accentuateHeader`  | `false`   | The header in the accent color.                               |
| `enableCenturyView` | `false`   | The decade's title leads to a century view.                   |
| `minuteStep`        | `1`       | The minutes' step for the arrow keys (1 to 60).               |
| `minDate`/`maxDate` | `null`    | The first and last selectable day (`Temporal.PlainDate`).     |

An invalid value throws a `RangeError`.

## Look

```ts
import { createDatePickerTheme, createMantineDatePickerTheme } from '@local/date-picker';

createDatePicker({ theme: createDatePickerTheme({ buttonBorderRadius: '4px' }) });
createDatePicker({ theme: createMantineDatePickerTheme() }); // inside a Mantine app
```

The theme is a plain object of CSS values (`DatePickerTheme`); the picker defines no CSS custom properties. Extra CSS
for its shadow root: `styles`.

## Languages

Without an adapter, English and `en-US` formatting. With one, the app's locale and texts:

```ts
createDatePicker({ i18n: myI18nAdapter });
```

The translations are MessageFormat 2 messages in `locales/en.json` and `locales/de.json`
(`@local/date-picker/locales/de.json`), under the namespace `datePicker`. `I18nAdapter` is the same type in every
package of this collection: one adapter for all.

## Server-side rendering

```ts
const html = `<div id="calendar">${createDatePicker({ value: '2026-12-04' }).renderToString()}</div>`;
```

On the client, `render()` on the same container takes over the shadow root the server created.

## API reference

Every exported function and type: [API.md](./API.md), generated from the code's TSDoc comments.
