# forms

`@local/forms`: form-associated custom elements (the text field, the button, the select, combo and autocomplete fields,
the date field, the checkbox, the checkbox and radio groups) in the design language's look, and their React wrappers (`/react`).

## Conventions

The general rules (`packages/ai`, always copied along with this package). Read them before changing anything
here; they apply to this package:

@../../ai/instructions/common/general.md
@../../ai/instructions/common/typescript.md
@../../ai/instructions/frontend/general.md
@../../ai/instructions/frontend/css.md
@../../ai/instructions/frontend/i18n.md
@../../ai/instructions/frontend/react.md
@../../ai/instructions/frontend/custom-elements.md

This repository's rules for it (see the root's `AGENTS.md`):

- Tier 1 (for any stack): no UI library, no i18n library (an `I18nAdapter`). A tier-2 package may depend on it, never
  the other way round. The choice fields are built on `combo-kit`, the date field on `date-picker` (dependencies, `*`;
  resolved by their sources, the `source` condition); the fields to come on `menu-kit`.
- Its look is the design language's: the exceptions to the CSS rules below.

## Exceptions to the general rules

- The look comes from the design language's `--ui-*` tokens, read in the shadow root's CSS, not from a theme object:
  one page-wide look for every field. Each `var(--ui-…)` gets the token's default as its fallback by script
  (`core/ui-tokens.ts`, `withUiFallbacks`: the values of `design-language.css`; an unknown token throws), so a field
  looks right on a page without the design language. The package defines no custom property.
- The element classes are abstract, and take the `I18nAdapter` as their constructor's argument, not a factory's
  config (`createXyzClass({ i18n })`): the host subclasses them and registers the subclass under a tag of its choice:
  `class TextFieldElement extends AbstractTextField { constructor() { super(i18nAdapter); } }`.

## Names

- `Abstract<Field>` for the package's class (`AbstractTextField`, `AbstractButton`, `AbstractSelectField`,
  `AbstractComboField`, `AbstractAutocompleteField`, `AbstractDateField`, `AbstractCheckbox`, `AbstractCheckboxGroup`,
  `AbstractRadioGroup`); `<Field>Element` is left to the host's subclass.
- The i18n namespace `'forms'`; the validity's keys after the `ValidityState` flag they explain (`valueMissing`,
  `tooShort`, `tooLong`; `valueMissingCheckbox` and `valueMissingOption` for the checkbox and the groups), the buttons' labels by their part (`clearValue`, `chipRemove`).
- The React factory `create<Field>Component(config)`, its config `FormsComponentConfig`, its props `<Field>Props`.

## Layout

- `src/main/text-field/`: `abstract-text-field.ts` (the element), `styles.ts` (its stylesheet, one for all, made on
  first use).
- `src/main/field/field-parts.ts`: what every field has (the label, the description, the message: `FieldParts`; the
  user-invalid rule: `UserInvalid`; the focus on the first invalid field of a submit: `takeFocus`; their CSS).
- `src/main/button/`: `abstract-button.ts`, `styles.ts`.
- `src/main/choice-field/`: `choice-field-base.ts` (the internal base of the three; they give it their items through
  the symbol `CHOICE`, which no entry exports), `abstract-select-field.ts`, `abstract-combo-field.ts`,
  `abstract-autocomplete-field.ts`, `styles.ts` (the frame, the chips, combo-kit's popup theme on the tokens).
- `src/main/date-field/`: `abstract-date-field.ts`, `format-date-value.ts` (the value in the locale), `styles.ts` (the
  field, the popover, the date picker's theme on the tokens).
- `src/main/check-field/`: `abstract-checkbox.ts`, `option-group-base.ts` (the internal base of the two groups;
  they reach their values through the symbol `GROUP`, which no entry exports), `abstract-checkbox-group.ts`,
  `abstract-radio-group.ts`, `styles.ts` (the design language's `.ui-checkbox` and `.ui-radio`, the options).
- `src/main/core/`: `texts.ts` (the localizer), `ui-tokens.ts`, `utils.ts` (`constant`).
- `src/main/texts/en.ts`: the English texts (the master); the MF2 messages in `locales/en.json` and `de.json`.
- `src/main/api/`: `base.ts` (`ButtonType`, `ButtonVariant`, `ButtonSize`, `FieldOption`, `FieldOptionLoader`, `OptionsOrientation`), `i18n.ts` (a verbatim copy of
  `frontend/i18n.md`'s types), `texts.ts`.
- `src/main/react/`: `create-text-field-component.tsx`, `create-button-component.tsx`,
  `create-choice-field-components.tsx`, `create-date-field-component.tsx`, `create-check-field-components.tsx`, `registry.ts` (the tags per
  adapter), `assign-ref.ts`, `api.ts`.

## The text field (decided)

- Shadow DOM (`delegatesFocus`): a label (`label`, with a `*` when `required`), a description (`description`, between
  the label and the input), the input, the message. Each a part: `label`, `description`, `input`, `error`. An empty
  label or description is not rendered.
- Properties and attributes like an `<input>`: `value` (the property; the attribute `value` is `defaultValue`, the value
  until the user or the property changes it, and after a reset), `name`, `placeholder`, `autocomplete`, `required`,
  `disabled`, `readOnly` (`readonly`), `minLength` (`0`: none), `maxLength` (`Infinity`: none; the user cannot type
  more); a negative limit throws a `RangeError`. `form`, `labels`, `validity`, `validationMessage`, `willValidate`,
  `checkValidity()`, `reportValidity()`, `setCustomValidity()`.
- Form-associated: the value is submitted under `name`; a form's reset restores `defaultValue` and forgets the
  message; a disabled fieldset disables it; Enter submits the form (`requestSubmit()`).
- Validity: the app's error (`setCustomValidity`) first, then `valueMissing`, `tooShort` (only a value that is not
  empty), `tooLong`; computed by the field (not the inner input's), so also for a value set by script. A disabled or
  read-only field is not validated.
- The message shows like the browser's `:user-invalid`: nothing while untouched; a change that makes the field invalid
  marks it at once (`aria-invalid`, the danger border); the message shows on blur after a change, or on a submit
  (the `invalid` event), then follows the value. `checkValidity()` shows nothing.
- The browser's bubble is suppressed (`invalid` canceled): the field shows its message itself; the first invalid field
  of a submit takes the focus.
- Events: `input` (the input's, composed), `change` (fired by the field: the input's does not leave the shadow root).
- Its texts follow the adapter's `onChange` while connected.

## The button (decided)

- After the design language's `.ui-button`: a native `<button type="button">` in the shadow root (`delegatesFocus`, the
  part `button`) around the element's content (the default slot: text, icons).
- `type`: `submit` (the default, like a `<button>`), `reset`, `button`; `variant`: `secondary` (the default),
  `primary`, `danger`, `subtle`, `link`; `size`: `small`, `medium` (the default), `large` (only the text size, the
  padding in `em` follows it). A missing or invalid attribute is the default; an invalid property throws a
  `RangeError`. `disabled`; `form`, `labels`.
- No adapter in its constructor: it has no texts. Its React wrapper registers one class (`internal-button-<n>`).
- Form-associated: `submit` calls the form's `requestSubmit()` (so the form's fields are validated), `reset` its
  `reset()`; after the click's whole dispatch (a task), so a listener anywhere on the way (also React's on its root)
  cancels it with `preventDefault()`, like a `<button>`'s activation.
- The form's `submit` event has no `submitter`, and the button sends no `name` and `value`: the browser takes only its
  own buttons as submitters.
- Disabled (also by a disabled fieldset): no `click` at all (stopped before the app's listeners: a click on its
  slotted content is not stopped by the inner button's `disabled`).

## The choice fields (decided)

- Three kinds, by where the options come from: `AbstractSelectField` (a fixed list, `options`; the input read-only,
  typing jumps to an option), `AbstractComboField` (a fixed list, narrowed by typing: the label contains the text),
  `AbstractAutocompleteField` (loaded while typing: `load(query, signal)`, `null` for none; `minQueryLength`, `1` by
  default, `0` loads on opening, negative throws). The keys, the list, its placing and its texts are combo-kit's
  (`createCombo`, `comboPopup` with a theme on the `--ui-*` tokens; the namespace `comboKit`).
- An option: `FieldOption` (`value`, `label`, `description` as a second line, `disabled`). The options only as the
  property (no `<option>` children).
- One value, or several with `multiple` (chips, each with a remove button; Backspace removes the last).
  `value: string` (the first, `''` for none; setting it sets `values`) and `values: readonly string[]`.
  `selectedOptions`: the options of the values (a value without a known option has itself as its label); settable in
  the autocomplete only, where options come and go (a value set by the app needs its label). The labels of picks are
  remembered.
- Setting `value`, `values` or `selectedOptions` is no change by the user; a form's reset goes back to the values the
  app set last.
- A field that is not `required` has a clear button (×) once it has a value; a required one cannot be emptied. The
  select and combo fields have a chevron (opens and closes the list). Both buttons are out of the Tab order and keep
  the focus in the input.
- Like the text field: the label, the description, the message after the user-invalid rule, the custom validity,
  `valueMissing` for a required field without a value, form-associated (one entry per value under `name`; a single
  field's empty value `''`), a disabled fieldset.
- Events: `input` and `change` on every pick and removal by the user; the typed text's own events stay inside.

## The date field (decided)

- One field for every mode of the date picker (`selectionMode`, the picker's: `date` by default, `dates`,
  `dateRange`, `dateTime`, `week`, `month`, `quarter`, `year`, `time`, …; an invalid attribute is `date`, an invalid
  property throws), not a field per mode.
- Its value is the picker's text (`2026-12-04`, `2026-W49`, `2026-12-01,2026-12-14`, `14:30`), also in the form; set
  by the app, what does not fit the mode is left out (the picker's rule). `minDate`, `maxDate`: a day as text
  (`min-date="2026-01-01"`), `''` for none; an invalid attribute is none, an invalid property throws.
- A button (`part="input"`, named by the label and the value) shows the value in the adapter's locale
  (`formatDateValue`: "Dec 4, 2026", "Dec 1 – 14, 2026" by `Intl`'s `formatRange`, "Week 49, 2026", "Quarter 4,
  2026", "Dec 4, 2026, 2:30 PM"), or the placeholder; a calendar icon at its end.
- The picker (`createDatePicker`, rendered once into the popover, `highlightCurrent`, its texts from the adapter) in
  a `popover="auto"` (`role="dialog"`, the part `popup`): a click or ArrowDown on the button opens it; Escape or a
  click outside closes it (the browser's light dismiss), the focus back on the button. Placed below the button by
  anchor positioning (an anchor name per field, inline), above it when there is no room.
- A single mode closes it on the pick, a range with its end; several values and times keep it open.
- A field that is not `required` has a clear button once it has a value. Otherwise like the choice fields: the
  user-invalid rule (the message once the popover closes after a change, or on a submit), `valueMissing`, the custom
  validity, a form's reset back to the value the app set last, a disabled fieldset, `input` and `change` on the user's
  changes.
- `maxSheetCount` (`max-sheet-count`): the picker's, the most sheets side by side, 1 to 3 (as many as fit), `1` by
  default; an invalid attribute is `1`, an invalid property throws. The popover is only as wide as its content, so
  the field gives the picker's container the sheets' width (`count × 17.5em`, the picker's least width of a sheet,
  in its text size; at most the window's, less `3rem`): the picker then shows as many as fit.
- No more of the picker's properties (week numbers, weekends) until a field needs them.

## The checkbox and the groups (decided)

- `AbstractCheckbox`: like an `<input type="checkbox">`: `checked` (the property; the attribute `checked` is
  `defaultChecked`, which a form's reset restores and which changes `checked` until the user or the property did),
  `value` (`on` by default: what a checked box submits under `name`; nothing when not checked), `required` (it must
  be checked: `valueMissingCheckbox`). Its label beside the box (normal weight, the required mark after it), the
  description below the label, the message below, indented to the label. The parts `label`, `input`, `description`,
  `error`.
- `AbstractCheckboxGroup` (`values`, in the options' order; `required`: at least one) and `AbstractRadioGroup`
  (`value`, `''` for none; `required`: one): the options only as the property `options` (`FieldOption`: `description`
  a second line, `disabled`), like the choice fields; no child elements (so no radio button element). A label above
  (the group's name, `role="group"` or `radiogroup`, the part `options`), the description, the options in a column
  (each the part `option`), the message (`valueMissingOption`). `selectedOptions`: the options of the values.
- `orientation` (`OptionsOrientation`): `vertical` (the default) a column, `horizontal` a row that wraps (the labels'
  own widths, no grid); an invalid attribute is `vertical`, an invalid property throws. No columns.
- The radios are native inputs with one name in the group's shadow root: the browser's radio group (one tab stop, the
  arrow keys choose).
- The boxes are the design language's `.ui-checkbox` and `.ui-radio` (drawn by us); an invalid one has the danger
  border.
- Like the other fields: the user-invalid rule (the message after the focus left the field or the group, or on a
  submit), the custom validity, form-associated (a group: one entry per value under `name`; a reset back to the values
  the app set last), a disabled fieldset, `input` and `change` on the user's changes.

## React

- `createTextFieldComponent({ useI18n })` gives `TextField`. It registers one subclass per adapter (`useI18n` must
  give the same object while nothing changes), on its first render on the client, under the first free tag of
  `internal-text-field-<n>`; the cache is per factory call. On the server it renders nothing.
- `createSelectFieldComponent({ useI18n })`, `createComboFieldComponent(…)`, `createAutocompleteFieldComponent(…)`:
  the common props (`name`, `label`, `description`, `placeholder`, `required`, `disabled`, `multiple`), `values` (or
  `value`) set when given and different, the kind's own first (`options`; `load`, `minQueryLength`,
  `selectedOptions`), so the values find their labels; `onChange(values)` on `change`, `onBlur()`; `ref`.
- `createDateFieldComponent({ useI18n })`: `selectionMode`, `minDate`, `maxDate`, `maxSheetCount` and the common props, then `value`
  (set when given and different: read in the mode); `onChange(value)` on `change`, `onBlur()`; `ref`.
- `createCheckboxComponent({ useI18n })`: `value`, `defaultChecked`, `checked` (when given) and the common props;
  `onChange(checked)`. `createCheckboxGroupComponent(…)`: `options`, `orientation`, `values` (when given); `onChange(values)`.
  `createRadioGroupComponent(…)`: `options`, `orientation`, `value` (when given); `onChange(value)`. `onBlur()`, `ref`.
- `createButtonComponent()` gives `Button`: `type`, `variant`, `size`, `disabled` as properties, `children` its
  content, `onClick` React's own (the click is composed); `ref` the element.
- The text field's props set the element's properties (in a layout effect, only those that changed; a prop that goes gets its
  default); `value` only when given (controlled), `defaultValue` for the start; `autoComplete` sets `autocomplete`.
  `onChange(value)` on every `input`, `onBlur()` on `focusout`; `ref` the element.

## Stack

- TypeScript (strict), Vite (library mode), vanilla DOM, no runtime dependencies; React an optional peer (`/react`).
- Tests: Vitest; jsdom (`npm test`; `setup.ts` stubs `setFormValue` and `setValidity`: jsdom has no form association)
  and Chromium (`npm run test:browser`, `*.browser.test.ts`: the form's data, submit, reset, a disabled fieldset).
- `.npmrc`, `.editorconfig`, dprint (`dprint.json`) as in the other packages. License: MIT.

## Demo

- `src/demo/forms-demo.ts` (`FormsDemo`, a light DOM element, exported and not registered), two tabs (`ui.ts`, the
  design language's tabs): "Universal", the host's own subclasses (`<ui-text-field>`, …, `<ui-button>`), and "React",
  the React wrappers (`react/react-demo.tsx`).
- Each page has the same vertical tabs (`.ui-tabs--vertical` in a `.ui-split`), one per component: Text field, Select,
  Combo, Autocomplete, Date field, Checkbox, Checkbox group, Radio group, Button. Each tab is a small form of its own with Submit (and Reset on "Universal")
  and its submitted data below; the Button tab shows every variant in every size, and disabled.
  - "Universal": a plain `<form>` per tab; the text field required with a minimum, a description and a maximum,
    read-only, in a disabled fieldset; the date fields in several modes (the range with two sheets).
  - "React": the markup of the tabs is the page's; each panel is a React root of its own (`data-react-demo`, the
    tab's id, `REACT_TABS`); a controlled field in most tabs (the email with a live description, the language, the
    skills, the period).
- The choices: `choices.ts` (made-up options, people loaded after 400 ms, "fail" fails). `i18n.ts`: the demo's
  adapter, the page's `<html lang>` with German texts written out.
- `npm run dev` inside the package; on the root page under Internals › Data › "Forms".

## Later

- The `bind` prop (the form engine).
- The other fields (on `menu-kit`).
- `<option>` children of the choice fields (for HTML without script).
- The button's accessible name when it has only an icon (the host's `aria-label` does not reach the inner button).
