# @local/date-picker: API reference

## Functions

### createDatePicker()

```ts
function createDatePicker(config?): DatePicker;
```

A date picker without a custom element: it renders into the shadow root of any container (`render`), or as the
Declarative Shadow DOM of one (`renderToString`, on the server).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `config?` | [`DatePickerConfig`](#datepickerconfig) |

#### Returns

[`DatePicker`](#datepicker)

#### Throws

RangeError for an invalid property (e.g. a `maxSheetCount` of 4).

***

### createDatePickerTheme()

```ts
function createDatePickerTheme(theme?): DatePickerTheme;
```

The default theme (the design language's look) with the given keys on top (an `undefined` key hides nothing): a
new object each call.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `theme?` | `Partial`\<[`DatePickerTheme`](#datepickertheme)\> |

#### Returns

[`DatePickerTheme`](#datepickertheme)

***

### createMantineDatePickerTheme()

```ts
function createMantineDatePickerTheme(theme?): DatePickerTheme;
```

The theme for an app built on Mantine: the picker's values on Mantine's CSS variables (they follow Mantine's color
scheme), with the given keys on top (an `undefined` key hides nothing): a new object each call.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `theme?` | `Partial`\<[`DatePickerTheme`](#datepickertheme)\> |

#### Returns

[`DatePickerTheme`](#datepickertheme)

## Type Aliases

### DatePickerSelectionMode

```ts
type DatePickerSelectionMode = 
  | "date"
  | "dates"
  | "dateRange"
  | "dateTime"
  | "dateTimeRange"
  | "time"
  | "timeRange"
  | "week"
  | "weeks"
  | "weekRange"
  | "month"
  | "months"
  | "monthRange"
  | "quarter"
  | "quarters"
  | "quarterRange"
  | "year"
  | "years"
  | "yearRange";
```

What is picked: a date, a date and time, a time, a week, a month, a quarter or a year; one (`date`), several
(`dates`) or a range (`dateRange`).

***

### DatePickerCalendarSize

```ts
type DatePickerCalendarSize = "default" | "minimal" | "maximal";
```

The days of the adjacent months in a month's sheet: `minimal` none, `default` to the full weeks, `maximal` six
weeks.

***

### DatePickerProperties

```ts
type DatePickerProperties = object;
```

The picker's properties: given in the config, changed by `update()`.

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-selectionmode"></a> `selectionMode` | [`DatePickerSelectionMode`](#datepickerselectionmode) | What is picked, one, several or a range; `date` by default. |
| <a id="property-maxsheetcount"></a> `maxSheetCount` | `number` | The most sheets side by side (consecutive months, years, …), from 1 to 3, as many as fit; 1 by default. |
| <a id="property-calendarsize"></a> `calendarSize` | [`DatePickerCalendarSize`](#datepickercalendarsize) | The days of the adjacent months (`DatePickerCalendarSize`); `minimal` by default. |
| <a id="property-accentuateheader"></a> `accentuateHeader` | `boolean` | The header in the accent color. |
| <a id="property-showweeknumbers"></a> `showWeekNumbers` | `boolean` | The week numbers before the rows. |
| <a id="property-highlightcurrent"></a> `highlightCurrent` | `boolean` | Today (this month, year) in the accent color. |
| <a id="property-highlightweekends"></a> `highlightWeekends` | `boolean` | The weekend columns tinted (the locale's weekend). |
| <a id="property-disableweekends"></a> `disableWeekends` | `boolean` | The weekend days not selectable. |
| <a id="property-enablecenturyview"></a> `enableCenturyView` | `boolean` | The decade's title leads to a century view. |
| <a id="property-minutestep"></a> `minuteStep` | `number` | The step of the minutes by the arrow keys, from 1 to 60; 1 by default. |
| <a id="property-mindate"></a> `minDate` | `Temporal.PlainDate` \| `null` | The first selectable day; `null` for none. |
| <a id="property-maxdate"></a> `maxDate` | `Temporal.PlainDate` \| `null` | The last selectable day; `null` for none. |

***

### DatePickerConfig

```ts
type DatePickerConfig = Partial<DatePickerProperties> & object;
```

The config of `createDatePicker()`: the properties, the value at the start, the i18n, the look, the change
listener.

#### Type Declaration

| Name | Type | Description |
| ------ | ------ | ------ |
| `value?` | `string` | The value at the start; `''` by default. |
| `i18n?` | [`I18nAdapter`](#i18nadapter) | The locale and the texts; en-US and English without one. |
| `theme?` | [`DatePickerTheme`](#datepickertheme) | The look; the design language's by default (`createDatePickerTheme()`). |
| `styles?` | `string` | CSS after the picker's own, in its shadow root. |
| `onChange()?` | (`value`) => `void` | After a change by the user (never after `value` or `update`). |

***

### DatePicker

```ts
type DatePicker = object;
```

A date picker, made by `createDatePicker()`: rendered into a container, or to a string on the server.

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-value"></a> `value` | `string` | The selection as text (`2026-12-04`, `2026-W49`, `2026-12`, `2026-Q4`, `2026`, `14:30`, `2026-12-04T14:30`; several comma-separated; a range its two ends); `''` for none. |
| <a id="property-update"></a> `update` | (`properties`) => `void` | Changes properties (an undefined key changes nothing). |
| <a id="property-resetview"></a> `resetView` | () => `void` | Back to the month of today. |
| <a id="property-render"></a> `render` | (`container`) => `void` | Into the container's shadow root (the server's, else a new one); renders again by itself after every change. |
| <a id="property-rendertostring"></a> `renderToString` | () => `string` | The container's content as HTML: a Declarative Shadow DOM template with the styles (server-side rendering). |
| <a id="property-destroy"></a> `destroy` | () => `void` | Stops rendering (the i18n subscription); the shadow root stays. |

***

### TextParams

```ts
type TextParams<T> = { [K in keyof T]: T[K] extends (params: infer P, locale: string) => string ? P : never };
```

The values of each text of a library's English texts (functions of their values and the locale):
`TextParams<typeof EN>` gives `{ 'number.min': { min: number }, … }`.

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-t"></a> `T` |

***

### DatePickerTextKey

```ts
type DatePickerTextKey = keyof typeof EN;
```

The keys of the library's texts (the namespace `'datePicker'`).

***

### DatePickerParams

```ts
type DatePickerParams = TextParams<typeof EN>;
```

The values each text gets in the adapter's `translate`.

***

### DatePickerTheme

```ts
type DatePickerTheme = object;
```

The look of the picker: CSS values, put into its stylesheet. `header…`: the header's title and arrows
(`Accentuated`: with `accentuateHeader`); `cell…`: the items of a sheet; `button…`: the radius of the cells, the
header's buttons and the time's boxes and options. Ready ones: `createDatePickerTheme()`,
`createMantineDatePickerTheme()`.

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-backgroundcolor"></a> `backgroundColor` | `string` | - |
| <a id="property-bordercolor"></a> `borderColor` | `string` | The lines between the sheets and above the time rows, the frame of AM/PM. |
| <a id="property-buttonborderradius"></a> `buttonBorderRadius` | `string` | - |
| <a id="property-celladjacentdisabledtextcolor"></a> `cellAdjacentDisabledTextColor` | `string` | - |
| <a id="property-celladjacenttextcolor"></a> `cellAdjacentTextColor` | `string` | - |
| <a id="property-cellcurrenttextcolor"></a> `cellCurrentTextColor` | `string` | Today's. |
| <a id="property-celldisabledtextcolor"></a> `cellDisabledTextColor` | `string` | - |
| <a id="property-cellhighlightedbackgroundcolor"></a> `cellHighlightedBackgroundColor` | `string` | The weekend columns. |
| <a id="property-cellhoverbackgroundcolor"></a> `cellHoverBackgroundColor` | `string` | - |
| <a id="property-cellhovertextcolor"></a> `cellHoverTextColor` | `string` | - |
| <a id="property-cellinrangebackgroundcolor"></a> `cellInRangeBackgroundColor` | `string` | Inside a range, and inside the range the pointer proposes. |
| <a id="property-cellselectedbackgroundcolor"></a> `cellSelectedBackgroundColor` | `string` | - |
| <a id="property-cellselectedhoverbackgroundcolor"></a> `cellSelectedHoverBackgroundColor` | `string` | - |
| <a id="property-cellselectedtextcolor"></a> `cellSelectedTextColor` | `string` | - |
| <a id="property-focusringcolor"></a> `focusRingColor` | `string` | - |
| <a id="property-fontfamily"></a> `fontFamily` | `string` | - |
| <a id="property-fontsize"></a> `fontSize` | `string` | The base size: everything else is relative to it (`em`). |
| <a id="property-headeraccentuatedactivebackgroundcolor"></a> `headerAccentuatedActiveBackgroundColor` | `string` | - |
| <a id="property-headeraccentuatedactivetextcolor"></a> `headerAccentuatedActiveTextColor` | `string` | - |
| <a id="property-headeraccentuatedbackgroundcolor"></a> `headerAccentuatedBackgroundColor` | `string` | - |
| <a id="property-headeraccentuatedhoverbackgroundcolor"></a> `headerAccentuatedHoverBackgroundColor` | `string` | - |
| <a id="property-headeraccentuatedhovertextcolor"></a> `headerAccentuatedHoverTextColor` | `string` | - |
| <a id="property-headeraccentuatedtextcolor"></a> `headerAccentuatedTextColor` | `string` | - |
| <a id="property-headeractivebackgroundcolor"></a> `headerActiveBackgroundColor` | `string` | - |
| <a id="property-headeractivetextcolor"></a> `headerActiveTextColor` | `string` | - |
| <a id="property-headerbackgroundcolor"></a> `headerBackgroundColor` | `string` | - |
| <a id="property-headerhoverbackgroundcolor"></a> `headerHoverBackgroundColor` | `string` | - |
| <a id="property-headerhovertextcolor"></a> `headerHoverTextColor` | `string` | - |
| <a id="property-headertextcolor"></a> `headerTextColor` | `string` | - |
| <a id="property-textcolor"></a> `textColor` | `string` | - |

## Interfaces

### I18nAdapter

The app's i18n system, as a library sees it. The app writes one adapter and gives it to every library that has texts.

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-currentlocale"></a> `currentLocale` | () => `string` | The current locale, e.g. `'de-DE'`. |
| <a id="property-translate"></a> `translate` | (`namespace`, `key`, `params`) => `string` \| `null` | The translation of a key in the current language, or `null` when there is none: then the library uses its own English text. `namespace`: the library's (its name in camelCase, e.g. `'formValidation'`), one the app names for its own keys, or `null` for the app's default namespace. `params`: the raw values (numbers; a date the library formats), `null` for none; the translation formats them and picks the plural (by `count`). |
| <a id="property-onchange"></a> `onChange?` | (`listener`) => () => `void` | Reports a change of the language; returns the function that ends the subscription. |
