# forms

`@local/forms`: form-associated custom elements (the text, textarea, email, password and number fields, the button, the menu button, the select, combo and autocomplete fields,
the date field, the checkbox, the switch, the checkbox and radio groups) in the design language's look, and their React wrappers (`/react`).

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
  the other way round. The choice fields are built on `combo-kit`, the date field on `date-picker`, the menu button on `menu-kit` (dependencies, `*`;
  resolved by their sources, the `source` condition); the fields to come on `menu-kit`.
- Its default look is the design language's: the exception to the CSS rules below.

## Exceptions to the general rules

- The default theme's values read the design language's `--ui-*` tokens, each with its value of `design-language.css`
  as the fallback (`borderColor: 'var(--ui-color-border, light-dark(#b2b8be, #696a6c))'`): one page-wide look where
  the page has the design language, the same look without it. Only there (`themes/default.ts`); the stylesheets read
  the theme. The package defines no custom property.
- The entries `@local/forms/all` and `@local/forms/<element>` register tags themselves (custom elements: "a package
  never registers a tag itself"): only when the app imports them; the main entry registers nothing.

## Registered elements

- `@local/forms/all`: all of them under the design language's prefix: `<ui-text-field>`, `<ui-textarea-field>`,
  `<ui-email-field>`, `<ui-password-field>`, `<ui-number-field>`,
  `<ui-select-field>`, `<ui-combo-field>`, `<ui-autocomplete-field>`, `<ui-date-field>`, `<ui-checkbox>`, `<ui-switch>`,
  `<ui-checkbox-group>`, `<ui-radio-group>`, `<ui-button>`, `<ui-menu-button>`, `<ui-forms-provider>`.
- `@local/forms/<element>` (`text-field`, …, `forms-provider`): only that one, and the provider (it configures
  every field); each imports its element's module, not the main entry, so a page loads only what it uses.
- Each registers a subclass (the app may still register the class itself), and skips a tag that is taken (a second
  import, a second bundle, the app's own). `HTMLElementTagNameMap` has each tag's type.
- `sideEffects` in `package.json`: only these files (and CSS), so a bundler keeps their imports and drops the rest.

## Theme

- `FormsTheme` (`api/theme.ts`): one theme for every field, CSS values (colors, radii, the popup's shadow, three text
  sizes). `createFormsTheme(theme?)` of the entry `@local/forms/themes`: the default with the given keys on top.
- The stylesheets' placeholders `var(--param-…)` are the theme's keys in kebab case (`--param-border-color`); an
  unknown one throws. One stylesheet per source and theme (`core/stylesheet.ts`, `themedStyleSheet`), shared by the
  fields of that theme.
- combo-kit's popup theme and the date picker's theme are made from it (`popupThemeOf`, `pickerThemeOf`), one per
  theme.
- The theme of a field is its provider's (see "The provider"), the default without one.
- A switch of the look at run time also works by CSS alone: a theme's values may follow the page (`light-dark()`, the
  page's tokens), with no new theme.

## Names

- `<Field>Element` for the element's class (`TextFieldElement`, `TextareaFieldElement`, `EmailFieldElement`, `PasswordFieldElement`,
  `NumberFieldElement`, `ButtonElement`, `MenuButtonElement`,
  `SelectFieldElement`, `ComboFieldElement`, `AutocompleteFieldElement`, `DateFieldElement`, `CheckboxElement`,
  `SwitchElement`, `CheckboxGroupElement`, `RadioGroupElement`): a plain class, no constructor arguments, no factory. The app registers
  it under a tag of its choice: `customElements.define('app-text-field', TextFieldElement)`; a second tag needs a
  subclass (`class extends TextFieldElement {}`: the browser registers a class once), as the React wrappers do.
- The i18n namespace `'forms'`; the validity's keys after the `ValidityState` flag they explain (`valueMissing`,
  `tooShort`, `tooLong`, `badInput`, `rangeUnderflow`, `rangeOverflow`, `typeMismatchEmail`; `valueMissingCheckbox`, `valueMissingSwitch` and `valueMissingOption` for the checkbox, the switch and the groups), the buttons' labels by their part (`clearValue`, `chipRemove`, `chipsMore`, `stepDown`, `stepUp`, `showPassword`).
- `FormsProviderElement`: the provider element (its suggested tag `<forms-provider>`).
- The React components `<Field>` (`TextField`, `Button`, …), their props `<Field>Props`; `FormsProvider`, its props
  `FormsProviderProps`.

## Layout

- Each field's folder has its element in `<field>-element.ts` and its stylesheet source in `styles.ts`
  (a function of the theme).
- `src/main/text-field/`: `text-field-base.ts` (the internal base of the four, by its kind: `text`, `email`,
  `password`, `textarea`), `text-field-element.ts`, `email-field-element.ts`, `password-field-element.ts`, `textarea-field-element.ts`, `styles.ts` (with the
  textarea, and what sits at the input's end: the password's button, the email's envelope).
- `src/main/number-field/`: `number-field-element.ts`, `styles.ts` (the text field's CSS and the step buttons),
  `locale-number.ts` (`parseNumber`, `formatNumber`, `isNumberDraft`: a number in the locale).
- `src/main/field/field-parts.ts`: what every field has (the label, the description, the message: `FieldParts`; the
  user-invalid rule: `UserInvalid`; the focus on the first invalid field of a submit: `takeFocus`; their CSS).
- `src/main/button/`: `button-element.ts`, `menu-button-element.ts`, `attributes.ts` (their enum attributes),
  `menu-theme.ts` (menu-kit's popup theme from the forms' theme), `styles.ts` (the button, and the menu button's
  chevron).
- `src/main/choice-field/`: `choice-field-base.ts` (the internal base of the three; they give it their items through
  the symbol `CHOICE`, which no entry exports), `select-field-element.ts`, `combo-field-element.ts`,
  `autocomplete-field-element.ts`, `styles.ts` (the frame, the chips, combo-kit's popup theme).
- `src/main/date-field/`: `date-field-element.ts`, `format-date-value.ts` (the value in the locale), `styles.ts` (the
  field, the popover, the date picker's theme).
- `src/main/check-field/`: `checkbox-base.ts` (the internal base of the checkbox and the switch, by its kind),
  `checkbox-element.ts`, `switch-element.ts`, `option-group-base.ts` (the internal base of the two groups;
  they reach their values through the symbol `GROUP`, which no entry exports), `checkbox-group-element.ts`,
  `radio-group-element.ts`, `styles.ts` (the design language's `.ui-checkbox` and `.ui-radio`, the switch, the options).
- `src/main/core/`: `texts.ts` (the localizer), `stylesheet.ts` (`themedStyleSheet`), `utils.ts` (`constant`),
  `forms-context.ts` (the context protocol: `requestFormsConfig`, the internal key), `forms-config.ts`
  (`FormsConfigLink`: an element's adapter and theme, from the provider, and their changes).
- `src/main/provider/`: `forms-provider-element.ts`.
- `src/main/ui/`: `index.ts` (the entry `@local/forms/all`), one file per element (`text-field.ts`, …: the entry
  `@local/forms/text-field`, …), `define.ts`
  (`defineUiElement`).
- `src/main/themes/`: `index.ts` (the entry `@local/forms/themes`), `default.ts` (`createFormsTheme`, the internal
  `DEFAULT_THEME`).
- `src/main/texts/en.ts`: the English texts (the master); the MF2 messages in `locales/en.json` and `de.json`.
- `src/main/api/`: `base.ts` (`ButtonType`, `ButtonVariant`, `ButtonSize`, `FieldOption`, `FieldOptionLoader`, `OptionsOrientation`, `RadioGroupAppearance`), `i18n.ts` (a verbatim copy of
  `frontend/i18n.md`'s types), `texts.ts`, `theme.ts` (`FormsTheme`).
- `src/main/react/`: `forms-provider.tsx` (`FormsProvider`), `text-field.tsx` (the four fields of text), `number-field.tsx`, `button.tsx`,
  `choice-fields.tsx`, `date-field.tsx`, `check-fields.tsx`, `menu-button.tsx`, `registry.ts` (a component's tag), `bind.ts` (`withBinding`: a binding's props beneath the given ones), `assign-ref.ts`, `api.ts`.

## The provider (decided)

- The only way to give the fields an adapter and a theme: no class config, no page-wide default. Without a provider,
  English texts and the default theme; an overlay outside the page's provider (appended to `body`) has one of its own.
- `FormsProviderElement` (registered by the app; `display: contents`, its content in a slot): `i18n: I18nAdapter |
  null` and `theme: FormsTheme | null`, properties only. `null` (the default): the outer provider's, else none. The theme is compared by its values (a new object with the
  same values changes nothing), the adapter by its identity (a language switch is its `onChange`).
- Every field and the button ask the nearest provider when connected (the Web Components Community Group's context
  protocol: a `context-request` event, bubbling and composed, so it crosses shadow roots; the key internal), and
  follow its changes; on disconnect they end it, so a moved field takes the provider it lands in. No public
  `i18n` or `theme` on the fields: only the provider sets them.
- A provider defined or connected after its fields announces itself (`context-provider`): the fields without one ask
  again. A provider is itself a consumer of the outer one.
- A change applies in place (no new element): the stylesheet, the texts; the choice fields' popup made anew, the date
  field's picker made anew (it takes its theme and adapter only when made) with its value and properties.

## The error of the app's form (decided)

- Every field element (not the button) has `error: string` (the attribute `error`, `''` for none): the message of the
  app's form (its schema's, the server's), shown at once, not after the user-invalid rule (`FieldValidity.shown`),
  marked invalid too. It is the field's first error, a custom error (an invalid form is not submitted), before the
  one of `setCustomValidity()`, until the app sets `''`. A disabled or read-only field is not validated, so shows it
  not either.
- In a form with `novalidate` the app validates: a field's own checks (`required`, the limits, the email's format,
  `setCustomValidity()`) still make it invalid (`:invalid`, `checkValidity()`), but are neither marked nor shown; only
  `error` is (its `required` keeps the mark `*`). Except a bad input (the number field's text that is no number): no
  schema knows of it, so it shows as without `novalidate`. Tested in the browser (`field/error.browser.test.ts`: jsdom
  has no form association).
- The form engine stays outside the package (no schema library: tier 1). A React field takes a binding to the
  engine's field (see React).

## The text field (decided)

- Shadow DOM (`delegatesFocus`): a label (`label`, with a `*` when `required`), a description (`description`, between
  the label and the input), the input, the message. Each a part: `label`, `description`, `input`, `error`. An empty
  label or description is not rendered.
- Properties and attributes like an `<input>`: `value` (the property; the attribute `value` is `defaultValue`, the value
  until the user or the property changes it, and after a reset), `name`, `placeholder`, `autocomplete`, `required`,
  `disabled`, `readOnly` (`readonly`), `minLength` (`0`: none), `maxLength` (`Infinity`: none; the user cannot type
  more); a negative limit throws a `RangeError`. `form`, `labels`, `validity`, `validationMessage`, `willValidate`,
  `checkValidity()`, `reportValidity()`, `setCustomValidity()`, `setSelectionRange(start, end)` (e.g. a file's name
  without its extension; the demo's "File name").
- `autocomplete`: `off` by default in all four fields of text (also the email and the password field), and for an
  empty attribute: business forms do not want the browser's old entries. Suggestions only with a value the app gives
  (`on`, `name`, `email`, `current-password`, `new-password`, …); a login form gives `current-password`, or a
  password manager may not offer its password.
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
- The text field (not the email, password or textarea field): the input in a frame (the part `frame`, with the
  border, the focus ring and the invalid border; the input inside it without its own), the slot `start` before the
  input (e.g. a select of how a search matches, a currency; as high as the frame, its content centered) and, with
  `clearable` (a boolean attribute), a clear button (×, `clearValue`) at its end while it has a value, not while it is
  required, disabled or read-only. The button empties it like the user (`input` and `change`, the user-invalid rule),
  out of the Tab order, a press keeps the focus in the input.
- Events: `input` (the input's, composed), `change` (fired by the field: the input's does not leave the shadow root).
- Its texts follow the adapter's `onChange` while connected.

## The textarea, the email and the password field (decided)

- `TextareaFieldElement`: the text field (its properties, validity, messages, form) with a `<textarea>`. It always
  grows with its text (no switch): `rows` (`2` by default) the least lines, `maxRows` (`max-rows`, `Infinity`: none)
  the most, then it scrolls (`data-scrolls`); a whole number of at least 1, else a `RangeError` (an invalid attribute
  is the default). The height by script (`field-sizing: content` is not in every browser), measured on every change
  and when its width changes (a `ResizeObserver`); no resize handle. Enter starts a new line: no submit.
- `PasswordFieldElement`: the text field with a password input and a button at its end that shows the password
  (`aria-pressed`, one label `showPassword`: "Show password"; out of the Tab order, a press keeps the focus in the
  input; off while disabled). Hidden again on a form's reset.
- `EmailFieldElement`: the text field with an `<input type="email">` (a phone's keyboard for addresses) and an
  envelope at its end (decorative, inside its frame). Its value has no spaces at its ends (dropped, also from a value
  set by the app: the browser's email input drops them too). An address that is none is `typeMismatch`
  (`typeMismatchEmail`: "Please enter an email address."), after `valueMissing`, before `tooShort` and `tooLong`; the
  rule is the HTML standard's (the browser's own; `admin@localhost` is valid), checked by the field, so also in jsdom
  and for a value set by script. An empty field is no mismatch. One address: no `multiple`.
- An element each, not a `type` of the text field: each kind has what it needs (the button, the envelope, the
  growing), and finds by its name.

## The switch (decided)

- `SwitchElement`: the checkbox (its properties, validity, messages, form) drawn as a track with a thumb, the thumb
  at the end and the track in the accent when on; a native checkbox input with `role="switch"`. `required`: it must be
  on (`valueMissingSwitch`: "Please turn this on."). Its message indented to the label (the track is wider than a
  box). The thumb moves without a transition under reduced motion.

## The number field (decided)

- A text input, not `<input type="number">`: the number is read and shown in the adapter's locale (`1,234.5`, German
  `1.234,5`), never the browser's language. `inputmode="decimal"` while `min` is at least 0 (a phone's keypad has no
  minus), else `text`; `autocomplete="off"`; not the browser's spin buttons.
- Typing (`isNumberDraft`): only what may become a number gets in: the locale's digits or `0`-`9`, its decimal
  separator (once) and its group separator (before it, and its stand-ins), a minus (`-`, `−`) only at the start and
  only where `min` is below 0 (or the text has one: a value set so); never `+`. Checked before an insertion
  (`beforeinput`: typed, pasted, a correction), which is canceled as a whole (a paste of `12 €` gets nothing in); a
  drop and a composition when they are done (put back to the last text). Where the groups are is not checked (German
  `1.5` may still become `1.500`): that stays `badInput`.
- Reading (`parseNumber`): the locale's digits or `0`-`9`, its decimal separator, its group separator only between
  groups of three digits (German `1.5` is no number, not 15), a plain space for a space separator (French) and `'` for
  Swiss German's `’`, a leading `-`, `+` or `−`. Shown (`formatNumber`): grouped, with all fraction digits (no
  rounding).
- While the user types, the input keeps their text (a draft); on `change` (leaving the field, Enter) a text that is a
  number is shown in the locale's form; one that is not stays as typed. A change of the language shows the value in
  the new locale (not a draft).
- `value: number | null` (`null`: empty, or a text that is no number; a value that is not finite throws), the attribute
  `value` is `defaultValue` (a plain number, `1234.5`); the form gets the plain number (`String(value)`, `''` for none).
- `min` (`-Infinity`: none), `max` (`Infinity`: none), attributes as plain numbers; `step: number | null` (`null`,
  no attribute, by default; zero or negative throws, an invalid attribute is none): what the step buttons, ArrowUp and
  ArrowDown add or take away (rounded to the step's decimals; within `min` and `max`; from 0, or the minimum when it
  is above 0), never a rule for the value: no `stepMismatch` (a default step would make every decimal invalid, like
  the browser's `step` of 1). Without a step the arrows step by 1. A step fires `input` and `change`; at a limit,
  nothing.
- The step buttons, only with a step: `−` and `+` at the input's end (inside its frame, `.steps`), each off at its
  limit and both while the field is disabled or read-only; out of the Tab order, a press keeps the focus where it is;
  held, the step repeats (after 400 ms, then every 60 ms); a click without a pointer (a screen reader's) steps once.
  Labeled by `stepDown` and `stepUp` ("Decrease", "Increase"). Its own stylesheet (`number-field/styles.ts`: the text
  field's and the buttons).
- Validity, in this order: the custom one, `badInput` (a text that is no number), `valueMissing`, `rangeUnderflow`,
  `rangeOverflow` (their limits formatted by the translation, raw numbers as params). Otherwise like the text field
  (`readOnly`, `placeholder`, Enter submits, the user-invalid rule, the reset, a disabled fieldset).

## The button (decided)

- After the design language's `.ui-button`: a native `<button type="button">` in the shadow root (`delegatesFocus`, the
  part `button`) around the element's content (the default slot: text, icons).
- `type`: `submit` (the default, like a `<button>`), `reset`, `button`; `variant`: `secondary` (the default),
  `primary`, `danger`, `subtle`, `link`; `size`: `small`, `medium` (the default), `large` (only the text size, the
  padding in `em` follows it). A missing or invalid attribute is the default; an invalid property throws a
  `RangeError`. `disabled`; `form`, `labels`.
- No adapter in its config: it has no texts; a provider gives it only the theme. Its React component registers one class (`internal-button-<n>`).
- Form-associated: `submit` calls the form's `requestSubmit()` (so the form's fields are validated), `reset` its
  `reset()`; after the click's whole dispatch (a task), so a listener anywhere on the way (also React's on its root)
  cancels it with `preventDefault()`, like a `<button>`'s activation.
- The form's `submit` event has no `submitter`, and the button sends no `name` and `value`: the browser takes only its
  own buttons as submitters.
- Disabled (also by a disabled fieldset): no `click` at all (stopped before the app's listeners: a click on its
  slotted content is not stopped by the inner button's `disabled`).

## The menu button (decided)

- `MenuButtonElement`: the button's look (`variant`, `size`, `disabled`, its content in the slot) with a chevron at
  its end (turned while open), and a menu: menu-kit's popup menu (`createPopupMenu()`, in its shadow root). No form
  association and no `type`: it only opens the menu.
- `items: readonly MenuEntry[]` (menu-kit's: actions with their `onSelect`, icons, shortcuts, checkbox and radio
  items, sections, submenus, `danger`, `disabled`; their state is the app's, new items for a change, also while open),
  `placement` (`MenuPlacement`, `bottom-start` by default; an invalid attribute is the default, an invalid property
  throws). What a choice does is the item's `onSelect`: no event of the element. The forms' entries re-export
  menu-kit's types (`MenuEntry`, `MenuItem`, `MenuSection`, `SubmenuItem`, `MenuPlacement`).
- The keys, the focus and the ARIA are menu-kit's (`aria-haspopup`, `aria-expanded`; a click, Enter, Space or ↓
  open it, ↑ at its last item; Escape back to the button).
- Its theme from the provider: menu-kit's theme made from the forms' theme (`menuThemeOf`, one per theme), the
  provider's adapter for menu-kit's one text (namespace `menuKit`). A change makes the menu anew (it takes both only
  when made), also a change of the language (menu-kit does not follow the adapter itself).
- Disabled: no click (also not one on its content), an open menu closes. Disconnected: the menu closes.
- No icon-only menu button (⋯ without the chevron) until one is needed.

## The choice fields (decided)

- Three kinds, by where the options come from: `SelectFieldElement` (a fixed list, `options`; the input read-only,
  typing jumps to an option), `ComboFieldElement` (a fixed list, narrowed by typing: the label contains the text),
  `AutocompleteFieldElement` (loaded while typing: `load(query, signal)`, `null` for none; `minQueryLength`, `1` by
  default, `0` loads on opening, negative throws). The keys, the list, its placing and its texts are combo-kit's
  (`createCombo`, `comboPopup` with a theme from the forms' theme; the namespace `comboKit`).
- An option: `FieldOption` (`value`, `label`, `description` as a second line, `disabled`). The options only as the
  property (no `<option>` children).
- One value, or several with `multiple` (chips, each with a remove button; Backspace removes the last).
  - `maxChips` (`max-chips`): how many values show as chips, the rest as one chip `+N` (no remove button; read as
    "N more", `chipsMore`, the part `chip chip-more`); `0`: the values as text, separated by commas, on one line, cut
    off with an ellipsis (the part `values`). `Infinity` (the default, no attribute): every value a chip.
  - The chips and the input are in a box of their own (`.values`) that wraps onto more lines; the clear button and the
    chevron stay at the end of the frame, beside it. As text (`maxChips` 0) the box does not wrap: the text gives way. A negative
    number throws a `RangeError`, a missing or invalid attribute is the default.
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
- A range mode (`…Range`) has a footer below the picker (the part `footer`, as high as its button, the small text
  size): what is picked so far on the left (the range as on the button, or its start alone while the end is still to
  come, "Dec 4, 2026 – …"; announced politely), and while something is picked a Clear button on the right
  (`clearValue`): it empties the field like the user and closes the popover.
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

- `CheckboxElement`: like an `<input type="checkbox">`: `checked` (the property; the attribute `checked` is
  `defaultChecked`, which a form's reset restores and which changes `checked` until the user or the property did),
  `value` (`on` by default: what a checked box submits under `name`; nothing when not checked), `required` (it must
  be checked: `valueMissingCheckbox`). Its label beside the box (normal weight, the required mark after it), the
  description below the label, the message below, indented to the label. The parts `label`, `input`, `description`,
  `error`.
- `CheckboxGroupElement` (`values`, in the options' order; `required`: at least one) and `RadioGroupElement`
  (`value`, `''` for none; `required`: one): the options only as the property `options` (`FieldOption`: `description`
  a second line, `disabled`), like the choice fields; no child elements (so no radio button element). A label above
  (the group's name, `role="group"` or `radiogroup`, the part `options`), the description, the options in a column
  (each the part `option`), the message (`valueMissingOption`). `selectedOptions`: the options of the values.
- `orientation` (`OptionsOrientation`): `vertical` (the default) a column, `horizontal` a row that wraps (the labels'
  own widths, no grid); an invalid attribute is `vertical`, an invalid property throws. No columns.
- `appearance` of the radio group (`RadioGroupAppearance`, the attribute reflected): `radios` (the default) or
  `segmented`: the options as the segments of one control in the controls' frame, side by side (whatever the
  `orientation`), the chosen one in the accent, the options' descriptions not shown. The radios stay, out of sight
  (the browser's group and keys; the focus ring on the segment). An invalid attribute is `radios`, an invalid
  property throws. On the part `options` as `data-appearance` (`default` in the checkbox group, which has none).
- The radios are native inputs with one name in the group's shadow root: the browser's radio group (one tab stop, the
  arrow keys choose).
- The boxes are the design language's `.ui-checkbox` and `.ui-radio` (drawn by us); an invalid one has the danger
  border.
- Like the other fields: the user-invalid rule (the message after the focus left the field or the group, or on a
  submit), the custom validity, form-associated (a group: one entry per value under `name`; a reset back to the values
  the app set last), a disabled fieldset, `input` and `change` on the user's changes.

## React

- `bind` (`FieldBinding<V>`, every field component; not the button): a plain object of the app's form engine:
  `value`, `onChange(value)`, `onBlur()`, `name`, `label`, `error`, `required`, and the schema's limits (`min`, `max`
  for the number field, `minLength`, `maxLength` for the text field). Its value is the component's: `string` (text,
  date, radio group), `number | null` (number), `boolean` (checkbox), `readonly string[]` (checkbox group), a choice
  field `string` or `readonly string[]` (several, with `multiple`, which must match: a `tsc` error, else an `Error` on
  render). A prop given explicitly wins; the binding's `onChange` and `onBlur` are called before the props'. `error` is
  a prop too (the element's).

- The components are plain exports (`TextField`, `TextareaField`, `EmailField`, `PasswordField`, `NumberField`, `SelectField`, `ComboField`, `AutocompleteField`,
  `DateField`, `Checkbox`, `Switch`, `CheckboxGroup`, `RadioGroup`, `Button`, `MenuButton`), no factories. `<FormsProvider i18n theme>`
  renders an internal provider element (`internal-forms-provider-<n>`) with them as its properties (React sets them
  before the element is connected, so the fields get them at once), and sets a React context with them; a change
  applies in place, nothing remounts. A prop left out is the outer provider's; without any provider, English and the
  default theme. The theme is kept while its values stay the same. On the server it renders only its children.
- Across a portal (the field elsewhere in the DOM, below the provider in React): each component answers its own
  element's request from the React context, and asks it again once mounted and after every change (an internal
  method, `[askFormsConfig]()`, which no entry exports): the first request, on connect, came before React's effects.
  Outside a portal it gets the same objects, so nothing changes; in a portal the field switches once, before the
  first paint. Without React's provider the component does not answer: a provider element above its React root
  counts.
- Each component registers one subclass of its element on its first render on the client, under the first free tag
  of `internal-text-field-<n>`. On the server it renders nothing.
- `SelectField`, `ComboField`, `AutocompleteField`: the common props (`name`, `label`, `description`, `placeholder`,
  `required`, `disabled`, `multiple`, `maxChips`), `values` (or `value`) set when given and different, the kind's own first
  (`options`; `load`, `minQueryLength`, `selectedOptions`), so the values find their labels; `onChange(values)` on
  `change`, `onBlur()`; `ref`.
- `NumberField`: like the text field's (`defaultValue` before `value`; `value` when given, `number | null`), with
  `min`, `max`, `step`; `onChange(value)` on every `input`.
- `DateField`: `selectionMode`, `minDate`, `maxDate`, `maxSheetCount` and the common props, then `value` (set when
  given and different: read in the mode); `onChange(value)` on `change`, `onBlur()`; `ref`.
- `Checkbox` and `Switch`: `value`, `defaultChecked`, `checked` (when given) and the common props; `onChange(checked)`.
  `CheckboxGroup`: `options`, `orientation`, `values` (when given); `onChange(values)`. `RadioGroup`: `options`,
  `orientation`, `appearance`, `value` (when given); `onChange(value)`. `onBlur()`, `ref`.
- `MenuButton`: `variant`, `size`, `placement`, `disabled`, `items` (a new array is a change; none: no items),
  `children` its content; `ref` the element. The React entry re-exports menu-kit's types too.
- `Button`: `type`, `variant`, `size`, `disabled` as properties, `children` its content, `onClick` React's own (the
  click is composed); `ref` the element.
- The text field's props set the element's properties (in a layout effect, only those that changed; a prop that goes gets its
  default); `value` only when given (controlled), `defaultValue` for the start; `autoComplete` sets `autocomplete` (`'off'` when left out).
  `onChange(value)` on every `input`, `onBlur()` on `focusout`; `ref` the element. `TextField` also `clearable` and `start` (a
  `ReactNode`, rendered into the slot `start` in a `<span slot="start">`). `EmailField` and `PasswordField` have the
  same props without these two, `TextareaField` also `rows` and `maxRows`.

## Stack

- TypeScript (strict), Vite (library mode), vanilla DOM, no runtime dependencies; React an optional peer (`/react`).
- Tests: Vitest; jsdom (`npm test`; `setup.ts` stubs `setFormValue` and `setValidity`: jsdom has no form association)
  and Chromium (`npm run test:browser`, `*.browser.test.ts`: the form's data, submit, reset, a disabled fieldset).
- `npm run loc`: the lines of code per part (`scripts/loc.ts`, with `sloc`: tests, demo, each field's folder, the
  provider, the registered entries, React; the library with and without React); `npm run loc:files`: per file. The
  script is checked by `tsconfig.scripts.json` (`npm run typecheck`).
- `.npmrc`, `.editorconfig`, dprint (`dprint.json`) as in the other packages. License: MIT.

## Demo

- `src/demo/forms-demo.ts` (`FormsDemo`, a light DOM element, exported and not registered), two tabs (`ui.ts`, the
  design language's tabs): "Universal", the elements of `@local/forms/all`
  (`<ui-text-field>`, …, `<ui-button>`, `<ui-forms-provider>` with the demo's adapter), and "React",
  the React wrappers (`react/react-demo.tsx`).
- Both pages always show the same content: the same tabs, fields (names, labels, descriptions, values, limits),
  notes and results; only the note's element or component name differs (`<ui-text-field>`, `TextField`). The tabs
  and the notes are shared (`content.ts`: `DEMO_TABS`, `noteHtml(note, page)`); the fields are each page's markup,
  and a change of one page's fields is made on the other in the same step. What a page does by its own means looks
  the same (the username's error: a script on "Universal", `bind` on "React").
- The vertical tabs (`.ui-tabs--vertical` in a `.ui-split`): Inputs (Text field, Textarea, Email, Password, Number
  field), Choices (Select, Combo, Autocomplete), Date field, Checkbox, Switch, Checkbox group, Radio group, Buttons.
  A tab with several kinds has a heading and a note per kind. Each tab is a form of its own with Submit and Reset and
  its submitted data below; the Buttons tab shows every variant in every size, and disabled, then the menu buttons
  (`menus.ts`: their items; what is chosen shown below).
- The theme switch above both pages (Default, Round): the Universal page's `<ui-forms-provider>` and every React
  root's `FormsProvider` change in place.
  - "Universal": all inside a `<ui-forms-provider>` with the demo's adapter; a plain `<form>` per tab.
  - "React": the markup of the tabs is the page's; each panel is a React root of its own (`data-react-demo`, the
    tab's id), inside a `FormsProvider` with the demo's adapter (`mountReactDemo`: `setTheme`, `unmount`); the
    username bound to a made-up form engine's field (`bind`, `useDemoBinding`).
- The choices: `choices.ts` (made-up options, people loaded after 400 ms, "fail" fails; the team's start, the
  username's error). `i18n.ts`: the demo's
  adapter, the page's `<html lang>` with German texts written out.
- `npm run dev` inside the package; on the root page under Internals › Data › "Forms".

## Later

- The other fields (on `menu-kit`).
- `<option>` children of the choice fields (for HTML without script).
- The button's accessible name when it has only an icon (the host's `aria-label` does not reach the inner button).
