# ui-elements

`@local/ui-elements`: the repository's UI elements for any stack, one provider (`<ui-elements-provider>`: the theme, the
texts) for all of them: form-associated custom elements (the text, textarea, email, password and number fields, the button, the menu button, the select, combo and autocomplete fields,
the date field, the checkbox, the switch, the checkbox and radio groups), the tabs, the context menu, the form layout and the form section, in the design language's look, and their React wrappers (`/react`);
the file upload, in a folder of its own (see "The file upload"); and the date picker, in a folder of its own beside the
date field (see "The date picker").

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
  the other way round. The choice fields are built on the combo (`src/main/components/shared/combo/`, internal), the menu button and the context menu on the menu (`src/main/components/shared/menu/`), the date field on the date picker
  (`src/main/components/date-field/date-picker/`, see "The date picker").
- Its default look is the design language's: the exception to the CSS rules below.

## The file upload (decided)

- In its own folder, as it is: `src/main/components/file-upload/` (its tests `src/test/components/file-upload/`, its demo
  `src/demo/file-upload/`, its texts `locales/file-upload/`, its docs page `docs/file-upload.mdx`). Its own factory
  (`createFileUploadClass`), theme (`FileUploadTheme`), i18n (namespace `fileUpload`) and entries
  (`@local/ui-elements/file-upload`, `/file-upload/react`, `/file-upload/themes`); nothing of the provider, the theme or the
  texts of the rest of ui-elements. Its spec: `src/main/components/file-upload/AGENTS.md`.

## The date picker (decided)

- In its own folder beside the date field, its only user here: `src/main/components/date-field/date-picker/` (its tests
  `src/test/components/date-field/date-picker/`, its demo `src/demo/date-picker/`, its texts `locales/date-picker/`,
  its docs page `docs/date-picker.mdx`). Its own factory (`createDatePicker`), theme (`DatePickerTheme`), i18n
  (namespace `datePicker`) and entry (`@local/ui-elements/date-picker`); nothing of the provider, the theme or the
  texts of the rest of ui-elements. Its spec: `src/main/components/date-field/date-picker/AGENTS.md`.
- Extractable as a package of its own again: its folder imports nothing outside itself (not even `shared/`), and the
  rest of the package (the date field, the main entry's `DatePickerSelectionMode`) uses only its `index.ts`; a test
  checks both (`boundary.server.test.ts`).

## Exceptions to the general rules

- The default theme's values read the design language's `--ui-*` tokens, each with its value of `design-language.css`
  as the fallback (`borderColor: 'var(--ui-color-border, light-dark(#b2b8be, #696a6c))'`): one page-wide look where
  the page has the design language, the same look without it. Only there (`themes/default.ts`); the stylesheets read
  the theme. The package defines no custom property.
- The entries `@local/ui-elements/all` and `@local/ui-elements/<element>` register tags themselves (custom elements: "a package
  never registers a tag itself"): only when the app imports them; the main entry registers nothing.

## Registered elements

- `@local/ui-elements/all`: all of them under the design language's prefix: `<ui-text-field>`, `<ui-textarea-field>`,
  `<ui-email-field>`, `<ui-password-field>`, `<ui-number-field>`,
  `<ui-select-field>`, `<ui-combo-field>`, `<ui-autocomplete-field>`, `<ui-date-field>`, `<ui-checkbox>`, `<ui-switch>`,
  `<ui-checkbox-group>`, `<ui-radio-group>`, `<ui-button>`, `<ui-menu-button>`, `<ui-context-menu>`, `<ui-form-layout>`, `<ui-form-section>`, `<ui-tabs>`, `<ui-tab>`, `<ui-tab-panel>`,
  `<ui-elements-provider>`.
- `@local/ui-elements/<element>` (`text-field`, …, `tabs` (the three tab elements), `ui-elements-provider`): only that one, and the provider (it configures
  every field); each imports its element's module, not the main entry, so a page loads only what it uses.
- Each registers a subclass (the app may still register the class itself), and skips a tag that is taken (a second
  import, a second bundle, the app's own). `HTMLElementTagNameMap` has each tag's type.
- `sideEffects` in `package.json`: only these files (and CSS), so a bundler keeps their imports and drops the rest.

## Theme

- `UiElementsTheme` (`api/theme.ts`): one theme for every field, CSS values (colors, radii, the popup's shadow, three text
  sizes). `createUiElementsTheme(theme?)` of the entry `@local/ui-elements/themes`: the default with the given keys on top.
- The stylesheets' placeholders `var(--param-…)` are the theme's keys in kebab case (`--param-border-color`); an
  unknown one throws. One stylesheet per source and theme (`components/shared/stylesheet.ts`, `themedStyleSheet`), shared by the
  fields of that theme.
- The combo's popup theme and the date picker's theme are made from it (`popupThemeOf`, `pickerThemeOf`), one per
  theme.
- The theme of a field is its provider's (see "The provider"), the default without one.
- A switch of the look at run time also works by CSS alone: a theme's values may follow the page (`light-dark()`, the
  page's tokens), with no new theme.

## Names

- `<Field>Element` for the element's class (`TextFieldElement`, `TextareaFieldElement`, `EmailFieldElement`, `PasswordFieldElement`,
  `NumberFieldElement`, `ButtonElement`, `MenuButtonElement`,
  `SelectFieldElement`, `ComboFieldElement`, `AutocompleteFieldElement`, `DateFieldElement`, `CheckboxElement`,
  `SwitchElement`, `CheckboxGroupElement`, `RadioGroupElement`, `ContextMenuElement`, `FormLayoutElement`, `FormSectionElement`, `TabsElement`, `TabElement`, `TabPanelElement`): a plain class, no constructor arguments, no factory. The app registers
  it under a tag of its choice: `customElements.define('app-text-field', TextFieldElement)`; a second tag needs a
  subclass (`class extends TextFieldElement {}`: the browser registers a class once), as the React wrappers do.
- The i18n namespace `'uiElements'`; the validity's keys after the `ValidityState` flag they explain (`valueMissing`,
  `tooShort`, `tooLong`, `badInput`, `rangeUnderflow`, `rangeOverflow`, `typeMismatchEmail`; `valueMissingCheckbox`, `valueMissingSwitch` and `valueMissingOption` for the checkbox, the switch and the groups), the buttons' labels by their part (`clearValue`, `chipRemove`, `chipsMore`, `stepDown`, `stepUp`, `showPassword`).
- `UiElementsProviderElement`: the provider element (its suggested tag `<ui-elements-provider>`).
- The React components `<Field>` (`TextField`, `Button`, …), their props `<Field>Props`; `UiElementsProvider`, its props
  `UiElementsProviderProps`.

## Layout

- `src/main/components/`: one folder per component, named like it in kebab-case (the tag without `ui-`), with its
  element in `<component>-element.ts`; its tests in the same folder under `src/test/components/` (a test of several
  components in `src/test/components/` itself: `check-fields.test.ts`, `choice-fields.test.ts`, `text-kinds.browser.test.ts`).
  - `text-field/`, `textarea-field/`, `email-field/`, `password-field/`, `select-field/`, `combo-field/`,
    `autocomplete-field/`, `checkbox/`, `switch/`, `checkbox-group/`, `radio-group/`, `button/`, `menu-button/`,
    `context-menu/`, `form-layout/`, `form-section/`, `ui-elements-provider/`: only the element.
  - `number-field/`: also `styles.ts` (the text field's CSS and the step buttons), `locale-number.ts` (`parseNumber`,
    `formatNumber`, `isNumberDraft`: a number in the locale).
  - `date-field/`: also `format-date-value.ts` (the value in the locale), `styles.ts` (the field, the popover, the date
    picker's theme), `date-picker/` (the date picker, see "The date picker").
  - `tabs/`: `tabs-element.ts`, `tab-element.ts`, `tab-panel-element.ts`, `tab-channel.ts` (`syncTabs`, the owner's
    internal method a tab or panel calls on a change), `styles.ts` (the tablist, and the tabs and panels through
    `::slotted`).
  - `file-upload/`: the file upload (see "The file upload").
  - `shared/`: the code of several components, never of one, and it never imports a component's folder; public or
    internal is decided by the entries' exports (`createMenu()` of `menu/` is public), not by the folder:
    - `utils.ts` (`constant`; `react/` and `themes/` use it too).
    - `texts.ts` (the localizer), `stylesheet.ts` (`themedStyleSheet`), `ui-elements-context.ts` (the context
      protocol: `requestUiElementsConfig`, the internal key; the React components use it too), `ui-elements-config.ts`
      (`UiElementsConfigLink`: an element's adapter and theme, from the provider, and their changes).
    - `field-parts.ts`: what every field has (the label, the description, the message: `FieldParts`; the
      user-invalid rule: `UserInvalid`; the focus on the first invalid field of a submit: `takeFocus`; their CSS).
    - `text-field-base.ts` (the internal base of the four fields of text, by its kind: `text`, `email`, `password`,
      `textarea`), `text-field-styles.ts` (with the textarea, and what sits at the input's end: the password's
      button, the email's envelope).
    - `choice-field-base.ts` (the internal base of the three choice fields; they give it their items through the
      symbol `CHOICE`, which no entry exports), `choice-field-styles.ts` (the frame, the chips, the combo's popup
      theme).
    - `checkbox-base.ts` (the internal base of the checkbox and the switch, by its kind), `option-group-base.ts` (the
      internal base of the two groups; they reach their values through the symbol `GROUP`, which no entry exports),
      `check-field-styles.ts` (the design language's `.ui-checkbox` and `.ui-radio`, the switch, the options).
    - `button-styles.ts` (the button, and the menu button's chevron), `attributes.ts` (enum attributes),
      `menu-theme.ts` (the popup menu's theme from the package's theme: the menu button's and the context menu's),
      `form-layout-channel.ts` (the form layout's placement of the labels, which its fields show as custom states).
    - `combo/`: the combo, internal (no entry exports it; its tests in `src/test/components/shared/combo/`): `create-combo.ts`
      (`createCombo`: the state, the keys, loading, picking, the popup), `combo-popup.ts` (`comboPopup`, the ready popup),
      `options.ts` (the order by group, the highlight's steps, the type-ahead's match; no DOM), `placement.ts` (the popup's
      placement, adopting a stylesheet), `popup-styles.ts`, `combo-theme.ts` (`createComboTheme`), `types.ts`.
    - `menu/`: the menu: `create-menu.ts` (`createMenu`, public: the state, the trigger, the keys, submenus, the
      point, the popup; its types in `api/menu.ts`), `create-popup-menu.ts` (`createPopupMenu`, internal: the menu
      button's popup menu), `items.ts` (the highlight's steps, the type-ahead's match; no DOM), `placement.ts`,
      `popup-styles.ts`, `default-theme.ts` (`createMenuTheme`, internal), `types.ts` (the popup menu's, internal); its tests in
      `src/test/components/shared/menu/`.
- `src/main/ui/`: `index.ts` (the entry `@local/ui-elements/all`), one file per element (`text-field.ts`, …: the entry
  `@local/ui-elements/text-field`, …), `define.ts` (`defineUiElement`).
- `src/main/themes/`: `index.ts` (the entry `@local/ui-elements/themes`), `default.ts` (`createUiElementsTheme`, the internal
  `DEFAULT_THEME`).
- `src/main/texts/en.ts`: the English texts (the master); the MF2 messages in `locales/en.json` and `de.json`.
- `src/main/api/`: `menu.ts` (`Menu`, `MenuConfig`, `MenuSettings`, `MenuState`, `MenuHandle`, `MenuPlacement`,
  `MenuEntry`, `MenuItem`, `MenuSection`, `SubmenuItem`), `base.ts` (`ButtonType`, `ButtonVariant`, `ButtonSize`,
  `FieldOption`, `FieldOptionLoader`, `FormLayoutLabels`, `OptionsOrientation`, `RadioGroupAppearance`, `TabsOrientation`, `TabsAlign`),
  `i18n.ts` (a verbatim copy of `frontend/i18n.md`'s types), `texts.ts`, `theme.ts` (`UiElementsTheme`).
- `src/main/react/`: the React add-on, in one piece (removable as a whole): `ui-elements-provider.tsx` (`UiElementsProvider`),
  `text-field.tsx` (the four fields of text), `number-field.tsx`, `button.tsx`, `choice-fields.tsx`, `date-field.tsx`,
  `check-fields.tsx`, `menu-button.tsx`, `context-menu.tsx`, `form-layout.tsx`, `form-section.tsx`, `tabs.tsx`, `registry.ts` (a component's tag), `bind.ts`
  (`withBinding`: a binding's props beneath the given ones), `assign-ref.ts`, `api.ts`.

## The provider (decided)

- The only way to give the fields an adapter and a theme: no class config, no page-wide default. Without a provider,
  English texts and the default theme; an overlay outside the page's provider (appended to `body`) has one of its own.
- `UiElementsProviderElement` (registered by the app; `display: contents`, its content in a slot): `i18n: I18nAdapter |
  null` and `theme: UiElementsTheme | null`, properties only. `null` (the default): the outer provider's, else none. The theme is compared by its values (a new object with the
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
  its end (turned while open), and a menu: the popup menu (`createPopupMenu()`, in its shadow root). No form
  association and no `type`: it only opens the menu.
- `items: readonly MenuEntry[]` (actions with their `onSelect`, icons, shortcuts, checkbox and radio
  items, sections, submenus, `danger`, `disabled`; their state is the app's, new items for a change, also while open),
  `placement` (`MenuPlacement`, `bottom-start` by default; an invalid attribute is the default, an invalid property
  throws). What a choice does is the item's `onSelect`: no event of the element. Both entries export
  the types (`MenuEntry`, `MenuItem`, `MenuSection`, `SubmenuItem`, `MenuPlacement`).
- The keys, the focus and the ARIA are the menu's (`aria-haspopup`, `aria-expanded`; a click, Enter, Space or ↓
  open it, ↑ at its last item; Escape back to the button).
- Its theme from the provider: the popup menu's theme made from the package's theme (`menuThemeOf`, one per theme), the
  provider's adapter for the menu's one text (`menuBackTo`). A change makes the menu anew (it takes both only
  when made), also a change of the language (the popup menu does not follow the adapter itself).
- Disabled: no click (also not one on its content), an open menu closes. Disconnected: the menu closes.
- No icon-only menu button (⋯ without the chevron) until one is needed.

## The context menu (decided)

- `ContextMenuElement`: the context menu of its content, the area it wraps (`display: contents`: it adds no box).
  `items: readonly MenuEntry[]` (the menu button's entries), `disabled`. The popup menu of the menu button
  (`createPopupMenu()` in its shadow root, its theme and its one text from the provider, made anew on a change).
- A right click inside opens it at the pointer; the ContextMenu key (a `contextmenu` without a pointer) and Shift+F10
  at the focused element's top start corner (8px inside), at its first item. The browser's own menu is suppressed;
  it shows without items, while disabled, and the element does nothing for a `contextmenu` canceled already (an
  inner context menu's: the innermost wins). Disabled or disconnected, an open menu closes.
- Entries per clicked element: no API of its own; the app's `contextmenu` listener on that element runs first and
  sets `items`. A long press on Android fires `contextmenu`; iOS does not.
- React: `ContextMenu` (`items`, `disabled`, `children`, `ref`); on the server only its children.

## The tabs (decided)

- Three elements: `TabsElement` (the owner), `TabElement` and `TabPanelElement`, its direct children, paired by
  their `value` (any order; a panel sets its slot `panel` itself). The tab and the panel have no shadow root: the
  tab is the element itself (`role="tab"`, its content the label), styled by the owner through `::slotted` (one
  theme, the owner's, from the provider), so the ids that link them (`aria-controls`, `aria-labelledby`; made where
  missing) are in one tree.
- `value`: the selected tab's; the attribute's while it names a tab, else the first enabled tab's (the attribute
  stays: a tab added or upgraded later is still found). `orientation` (`TabsOrientation`): `horizontal` (the
  default) a row above the panel with a divider below, `vertical` a column beside it with the divider at its end.
  `tabAlign` (`tab-align`, `TabsAlign`, `null` by default: `start` for a row, `end` for a column, next to the panel):
  a row at its start or end, a column's labels at theirs. `label`: the tablist's accessible name. Invalid attributes
  are the default, invalid properties throw. A tab's `disabled` (`aria-disabled`) and its `selected` (read only).
- The ARIA tabs pattern: one tab stop (the selected tab, else the first enabled one); the arrow keys of the
  orientation (left and right swapped right-to-left) move and choose at once (automatic activation), around the
  ends, past disabled tabs; Home and End. Only on the owner's own tabs: a nested tabs' or a field's keys in a panel
  stay theirs. A click chooses. `change` (bubbling, composed) only for the user's choice.
- Only the selected tab's panel shows (`hidden` on the others, which stay in the DOM: their content keeps its state);
  a panel is in the Tab order (`tabindex="0"`).
- The look, after the design language's `.ui-tabs`: muted labels, the selected one in the text color with a line
  in the accent on the divider's side and a stronger label (a text shadow, not a bolder font: the tab keeps its
  width); a vertical selected tab also on `highlightBackgroundColor`. No new theme keys.
- React: `Tabs` (`value` when given, `orientation`, `tabAlign`, `label`, `onChange(value)`, `ref`), `Tab` (`value`,
  `disabled`, its label as children) and `TabPanel` (`value`, children); each registers its own internal tag.

## The form layout (decided)

- `FormLayoutElement` (`<ui-form-layout>`): a grid of its direct children, one below the other. `labels`
  (`FormLayoutLabels`, reflected): `above` (the default) the labels above their fields; `aside` beside them, in a
  column of their own as wide as the longest label (each field a subgrid of the layout's two columns: no fixed label
  width), aligned to its end, next to the fields; `aside-start` aligned to its start. One property, so no setting does
  nothing (an alignment with the labels above). An invalid attribute is `above`, an invalid property throws.
- Narrower than 20em (in its own text size, a `ResizeObserver`), the labels go above their fields.
- Aside, a field's label is on the control's baseline (in the label column, also when empty), its description and
  message below the control; a checkbox or switch keeps its label after its box, in the fields' column; a group's
  label goes in the label column; any other child spans both columns.
- Only direct children are laid out, and the children of its sections (a `<fieldset>`, a form section), as deep as
  they nest. A `<fieldset>` that is a direct child has no box (`display: contents`: a grid's columns do not reach through a fieldset), its legend the
  app's to place (e.g. across both columns), and a `display` of the app's on it wins (a page's styles beat
  `::slotted`); a field in a `<div>` keeps its label above. The layout tells its
  children (an internal method), and a field connected later asks its parents (through its sections). The fields show it as custom states
  (`labels-aside`, `labels-start`, `aside-control`), which their stylesheets follow: no attribute on the field.
- No several columns, `colspan`, rows or responsive steps until a form needs them.
- React: `FormLayout` (`labels`, `children`, `ref`); on the server only its children.

## The form section (decided)

- `FormSectionElement` (`<ui-form-section>`): a section of a form: a header (the part `header`, a line below it) of
  its heading (`heading`, reflected; the part `heading`, the large text size) and its actions at the end (the slot
  `actions`, e.g. a small subtle button), above its fields (the default slot). No header without a heading and
  actions.
- No box (`display: contents`): its header and fields are items of the form layout's grid, the header across both
  columns, the fields lined up with the layout's others (the layout passes through it); outside a layout, items of the
  form's flow.
- A group for assistive tech (`role="group"`), named by its heading (`ariaLabel` of its internals).
- No `disabled`: a fieldset's `disabled` reaches only controls in its own tree, not those in a slot of a fieldset in
  a shadow root, so only a native `<fieldset disabled>` around the section disables every control in it (also plain
  inputs and other libraries' controls); the layout passes through that fieldset too.
- React: `FormSection` (`heading`, `actions`: a `ReactNode` in a `<span slot="actions">`, `children`, `ref`); on
  the server only its children.

## The choice fields (decided)

- Three kinds, by where the options come from: `SelectFieldElement` (a fixed list, `options`; the input read-only,
  typing jumps to an option), `ComboFieldElement` (a fixed list, narrowed by typing: the label contains the text),
  `AutocompleteFieldElement` (loaded while typing: `load(query, signal)`, `null` for none; `minQueryLength`, `1` by
  default, `0` loads on opening, negative throws). The keys, the list, its placing and its texts are the combo's
  (`createCombo`, `comboPopup` with a theme from the forms' theme; see "The combo").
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

## The combo (decided)

The behavior of a select, combobox or autocomplete (`createCombo()`), and a ready, themeable popup (`comboPopup()`), or
headless (the client renders the popup from the state). Internal: the choice fields' engine.

- `createCombo(config)`: the client's `inputElement` and `popupContainer`, optional `anchorElement` (default: the
  input; e.g. the field's frame), `items`, `render`, the accessors, `selected` (the start). The combo inserts nothing
  into the client's DOM (React or Lit own it), except what `comboPopup()` renders into the popup container.
- `render(state, combo)` (optional) is called on every change (also the first time, inside `createCombo`; `combo` is
  there already), synchronously, and so is every listener of `subscribe(listener)` (several; React's
  `useSyncExternalStore` with `combo.state`; returns the unsubscribe). `combo.popupContainer` is the config's. The
  state (`ComboState`, frozen, a new one each time): `open` (the popup is shown), `query`, `options` (in the order to
  show), `activeIndex`, `selected`, `loading` (a load slower than 100 ms), `error`, `multiple`, `disabled`,
  `listboxId` and `optionId(index)` (the ids the client gives its `role="listbox"` and `role="option"` elements: the
  input's `aria-controls` and `aria-activedescendant`), `isSelected(item)`, `isDisabled(item)`, `getLabel(item)`,
  `getGroup(item)` (the settings').
- The library's popup: `comboPopup({ theme, i18n, renderOption })` gives a `render`. It renders into the popup
  container, on every change, anew: the listbox (`aria-multiselectable`), a `role="group"` with its heading where
  the group changes, the options (`aria-selected`, `aria-disabled`, `data-active`; the selection mark, an empty
  `combo-popup__selection-mark` drawn by the theme's CSS, and the content, `combo-popup__option-content`:
  `renderOption(item)`, a string or a `Node`, default the label), a pointer over an option highlights it, a click
  picks it; and the status line (`role="status"`): a failed load, "Loading…" while there are no options yet,
  "No matches" for typed text, else hidden. The status element stays from render to render (only the listbox is
  new), its text set only when it changed: a live region is announced when its text changes, not when it appears. The chips stay the client's (a `render` of its own calls the popup's and
  renders them).
  - The look: `theme` (`ComboTheme`, CSS values, `<area><state><cssProperty>`; default `createComboTheme()`):
    a stylesheet per theme (its `var(--param-…)` replaced, no custom properties), adopted into the popup's
    document or shadow root, scoped to `.combo-popup[data-theme='n']` (the container gets the class and the theme's
    number, so popups with different themes share a document). The container has the look: border, background,
    shadow, `padding: 3px`, `margin-block: 4px`, its own `maxHeight` (within the room beside the anchor), scrolling
    (`overscroll-behavior: none`). BEM inside: `combo-popup__listbox`, `__group`, `__group-label`, `__option`,
    `__selection-mark`, `__option-content`, `__status`.
  - An option's look: `optionActive…` (highlighted), `optionSelected…` (picked: background, text color, font
    weight; none by default, only the mark), `optionSelectedActiveBackgroundColor` (both; default the highlight's).
  - The selection mark (`selectionMark…`: a tick, a checkbox or any shape): its position
    (`'start' | 'end' | 'none'`, turned into `order` and `display`; a hidden unpicked mark keeps its room, so the
    options line up), its icon and color, and a second layer behind it (`…SecondaryIcon`, `…SecondaryColor`, for a
    two-color icon; `none`). An icon is a CSS image drawn as a `mask` (`::after`, the secondary `::before`) filled
    with its color; a layer with the icon `none` is not drawn (a mask of `none` would fill the whole square).
    The single mode: shown on picked options only. The multiple mode (`selectionMarkMultiple…`): its five keys are
    optional, taken from the single mode's; an unpicked option there has its own (`selectionMarkMultipleUnselected…`,
    e.g. an empty box; `none` by default). The default: the design language's tick at the start, in both modes.
  - The texts (namespace `uiElements`; `comboLoading`, `comboNoMatches`, `comboLoadError`): read on each render, no subscription to
    the adapter's `onChange` (they only show while the popup is open; an empty `update()` renders again).
- The client's events call the combo: `highlight(index)` (a pointer over an option; a disabled one is ignored),
  `pick(index)` (a click), `remove(item)` (a chip's remove button), `open()`, `close()`, `toggle()` (a chevron
  button; `open()` puts the focus into the input, whose blur closes the popup again). A press in the popup keeps the
  focus in the input (the combo prevents its `pointerdown`); a chip's button is the client's, so it does the same.
- The ARIA links (`aria-controls` to the listbox, `aria-activedescendant` to the highlighted option): the combo finds
  the client's elements inside the popup by their ids (`listboxId`, `optionId()`), after each render and again in the
  next animation frame (for a framework that renders later), and links them by element reference
  (`ariaControlsElements`, `ariaActiveDescendantElement`). Such a reference reaches from inside a shadow root out to
  its ancestors' trees, so `inputElement` may be a field component's inner input (in its shadow root) while the popup
  is in the page; ids would only work within one tree. Without element references (a test's DOM), the ids as
  attributes. So any field component with a real `<input>` is supported: the client passes that input.
- After a keyboard move, the highlighted option is scrolled into view (`scrollIntoView({ block: 'nearest' })`) in the
  next animation frame, by its id inside the popup: a framework may render later than `render` is called.
- `open` (and so the popover) only with something to show: options, `loading`, `error`, or typed text (then the
  popup says "No matches"). `aria-expanded` follows it.
- The popup: the container becomes a `popover="manual"` in the top layer (never clipped, also inside a dialog),
  marked `data-combo-popup`, placed by CSS anchor positioning: the anchor gets an inline `anchor-name`, the popup
  `position-anchor` (a name per combo, only known at run time; inline, in the anchor's tree, since the names are
  tree-scoped). The combo's only CSS (`:where()`, so the client overrides any of it): below the anchor, above it where
  there is more room (`position-try-order: most-height`), at least as wide, `max-height: 100%` of its room,
  `margin: 0`, `inset: auto`; hidden when the anchor scrolls out of view. The look (border, background, padding,
  scrolling, its own `max-height`, `margin-block`) is `comboPopup()`'s, or a headless client's.
- Items: any type `T`. An array (filtered by `filter`, at once; default: the label contains the text, any case) or a
  source `(query, { signal }) => T[] | Promise<T[]>`, which filters itself: called with `''` on opening (the old
  options are gone at once), on typing after `debounce` ms without a keystroke (200 by default; the old options stay
  meanwhile), the older query aborted. The options of the current query are reused on reopening.
- `minQueryLength` (0 by default): with less typed text (trimmed), no options and no load; the popup stays closed.
- Accessors: `getValue` (identity; default the item), `getLabel` (default `String(item)`: the input's text, the
  type-ahead, the default filter, the popup's default option content), `getGroup` (orders the options by group, the
  groups in the order they first appear; the popup draws the headings), `isDisabled`.
- The state's `selected` is the picked items, not their values: an async source's value alone has no label.
  `onChange` only for the user's changes; `setSelected()` sets them from outside without it. `update()` changes any
  setting live (an `undefined` field changes nothing); new items refresh an open popup. `destroy()` gives the
  elements back as they were (the input's attributes, `readOnly`, the inline styles, the popover).
- The combo sets on the input: `role="combobox"`, `aria-haspopup`, `aria-expanded`, `aria-controls`,
  `aria-activedescendant`, `aria-autocomplete="list"` (editable), `autocomplete="off"`, `readOnly` (a select) and
  `disabled` (`disabled`).
- Keyboard and selection (the WAI-ARIA combobox pattern):
  - `editable: false` is a plain select: the input read-only, typing jumps to an option by its first letters (within
    500 ms one search; the same letter again goes through the options with it).
  - ↓/↑ open (the selected option highlighted, else the first or last) and move (no wrap, disabled ones skipped);
    Alt+↓ opens without a highlight, Alt+↑ closes; PageDown/PageUp by 10; Home/End: the caret (a select: the first or
    last option).
  - Enter picks; open without a highlight it closes; closed, it submits the form (a select: opens). Space: a select
    opens or picks.
  - Escape closes (closed, an editable one clears the typed text). Tab closes without picking.
  - Backspace in an empty input removes the last pick (`multiple`).
  - Typing opens, filters and highlights the first match; no preview of the highlighted option in the input.
  - A click on the input opens (a select's toggles).
  - Single: a pick sets the value, shows its label and closes; unpicked text goes back to the label on blur; an
    emptied input clears the value (on blur). Multiple: a pick toggles, the popup stays open, the typed text clears
    (the whole list again), the highlight stays on the toggled option.

## The menu (decided)

The behavior of a menu (`createMenu()`, public: data-table renders its menus headless with it): the trigger, the
keys, the focus, submenus, a context menu, showing and placing the popup. On top of it the ready popup menu
(`createPopupMenu()`, internal: the menu button's) of items of a fixed type (`MenuEntry`), which builds its submenus
itself. Or, headless, the client renders items of any type from the menu's state (`render(state)`, `subscribe()`).

- `createMenu(config)`: the client's `popupContainer`, optional `triggerElement` (none: a context menu or a submenu),
  `anchorElement` (default: the trigger), `parent` (a submenu), `items` (any type `T`), `onSelect`, `render`, the
  accessors. The menu inserts nothing into the client's DOM.
- Headless: `render(state)` (optional) and every listener of `subscribe(listener)` are called on every change
  (`render` also the first time, inside `createMenu`), synchronously. The state (`MenuState`, frozen, a new one each
  time): `open`, `items`, `activeIndex`, `submenuIndex` (the item whose submenu or item menu is open: its
  `aria-expanded`; a sheet hides its menu meanwhile), `itemId(index)` (the id the client gives each item's element, `role="menuitem"`,
  `menuitemcheckbox` or `menuitemradio`), `isDisabled(item)`.
- The client's events call the menu: `highlight(index)` (a pointer over an item; `-1` when it leaves the items; a
  disabled one ignored), `select(index)` (a click), `toggleItemMenu(index)` (an item's ⋯), `open(at?)` (`at`: `'first'`, `'last'`), `openAt(x, y, at?)`, `close(returnFocus?)`, `toggle()`.
- The ARIA: the trigger gets `aria-haspopup="menu"`, `aria-expanded`, and `aria-controls` to the popup; the popup
  `role="menu"`, `tabindex="-1"`, and `aria-activedescendant` to the highlighted item (found by its id inside the popup,
  after each render and again in the next animation frame, for a framework that renders later). By element reference
  (`ariaControlsElements`, `ariaActiveDescendantElement`; they reach out of a shadow root, e.g. a trigger inside a
  component), else by id (a test's DOM; the popup gets an id when it has none). The roles of the items, `aria-checked`
  and `aria-disabled` are the client's.
- The focus: on the popup itself while open (the highlighted item by `aria-activedescendant`), not on the items: the
  client manages no `tabindex`. Closed from the keyboard or by a choice, it goes back: to the trigger (or
  `returnFocus()`, e.g. a tree row whose ⋯ is no tab stop), a submenu's to its parent's popup, a context menu's to
  what had it before.
- The trigger: a click toggles (from the keyboard, Enter or Space, a click without pointer details: at the first item);
  ↓ opens at the first item, ↑ at the last.
- In the popup (only its own keys: `event.target` is the popup): ↑ and ↓ move and wrap around (the WAI menu pattern;
  the combo's listbox does not wrap), disabled items skipped; Home, End; typing jumps by the first letters (within
  500 ms one search; the same letter again goes on through the items with it); Enter or Space choose (a submenu's item
  opens it at its first item); Escape closes (the focus back); Tab closes the whole chain without being prevented, so
  the focus moves on from the trigger. A pointer down outside (the trigger, the popup and an open submenu are inside)
  closes it.
- An item menu (`itemMenu(item)`, a menu created with `parent`, like a submenu): the menu of an item that stays an
  action (choosing it calls `onSelect`). → (only when the item has no submenu), the ContextMenu key and Shift+F10 on
  the highlighted item open it at its first item; `toggleItemMenu(index)` (the client's ⋯; a click again closes it)
  without a highlight. Placed, closed and counted like a submenu (`submenuIndex`, ← and Escape, one at a time). The
  popup prevents the browser's own context menu.
- A choice: `onSelect(item)`, after the menu (and its whole chain) closed; `keepOpen(item)` keeps it open (a check or
  radio item; their state is the client's). An item with a submenu (`submenu(item)` gives it) opens it instead (a
  click again closes it).
- Submenus: a menu created with `parent` (a `MenuHandle`: any `Menu<T>`, what does not involve its items), returned by
  the parent's `submenu(item)`. Opened at the parent's item (its element, found by id; moved there again when the
  parent renders a new element), `right-start` by default; → opens it, ← and Escape close it (the focus back on the
  parent's popup). One open at a time; closing the parent closes it; a pointer down in it counts as inside the parent;
  a pointer down on another item of the parent closes it. Its popup must not be inside the parent's popup (its keys and
  clicks would reach the parent). No opening on hover.
- A context menu: `openAt(x, y, at?)` (the pointer's position, or a corner of the focused element from the keyboard:
  the ContextMenu key, Shift+F10, which the client listens for). `data-at-point`, fixed at the point (inline `left`,
  `top`: only known at run time), on the other side of it where there is no room, else moved into the window (8px
  from its edges).
- The popup: a `popover="manual"` in the top layer, marked `data-menu-popup`, placed by CSS anchor positioning (the
  anchor gets an inline `anchor-name`, added to a list it may have, e.g. a tooltip's; the popup `position-anchor`).
  `data-placement` (`MenuPlacement`): `bottom-start` (the default), `bottom-end`, `top-start`, `top-end`, `right-start`,
  `right-end`; the CSS (`:where()`, so the client overrides any of it) flips it where there is no room, `max-height:
  100%` of its room, `margin: 0`, `inset: auto`; hidden when the anchor scrolls out of view. The look is the popup
  menu's, or a headless client's (also its gap, `margin`, and a bottom sheet).
- A child menu of the popup menu (a submenu, an item menu; `data-child` on its popup) never opens on the other side
  of its item: on its right, its first item level with the item; else upwards, its last item level with it; else
  below the item, else above it, its end at the item's end, over the parent's items (`--menu-popup-up`, `-below`,
  `-above`: global `@position-try` names, the same for every theme). So it works in a narrow window too. A headless
  client keeps the core's flips (`:where()`) or writes its own.
- A popup at another element's edge (a flyout touching the sidebar's right edge, a dropdown whose top is the bottom
  of a toolbar): no setting, the client's CSS. The placement rules are `:where()`, so the client names its element
  and moves the popup's edge there; the name must be in the popup's tree (anchor names are tree-scoped: the same
  document or shadow root). A popup menu's own gap (`margin: 4px`) goes too, for a popup that touches the edge
  (`margin: 0`).
  ```css
  .sidebar { anchor-name: --sidebar; }
  .flyout[data-placement^='right'] { left: anchor(--sidebar right); }
  .toolbar { anchor-name: --toolbar; }
  .dropdown[data-placement^='bottom'] { top: anchor(--toolbar bottom); }
  ```
- A popup as wide as its anchor (a select-like list): the client's CSS, like the edge.
  ```css
  .group-select[data-placement] { width: anchor-size(width); min-width: 0; }
  ```
- The popup menu: `createPopupMenu({ items, container, triggerElement?, anchorElement?, placement?,
  returnFocus?, sheet?, theme?, i18n? })` gives a `PopupMenu` (`open`, `openAt`, `close`, `toggle`, `update`,
  `destroy`).
  - The items (`MenuEntry`): a `MenuItem` (`label`, `icon?`, `shortcut?`, `detail?`, `kind?` `'action' | 'checkbox' |
    'radio'`, `checked?`, `danger?`, `disabled?`, `onSelect?`, `menu?`: its item menu), a
    `SubmenuItem` (`label`, `icon?`, `detail?`,
    `disabled?`, `submenu`: entries; it only opens the submenu, so it has no `onSelect`, `kind` or `checked`), or a
    `MenuSection` (`{ label?, items }`). Items next to each other without a section are one section; a line between
    sections, a section's `label` its heading (`role="group"` with `aria-labelledby`). A fixed type: a menu's
    items are written for the menu, they are not the app's data (a combo's are).
  - Built on `createMenu()` with internal rows (an item, its section): `getLabel` the label, `isDisabled`,
    `keepOpen` for checkbox and radio items (their `checked` is the app's: new items by `update({ items })`), a choice
    calls the item's `onSelect`.
  - The container: an empty element of the client, whose content the menu owns; it adds nothing outside it (in a
    React or Lit tree, the framework owns the container's parent and siblings). In it, the menu's popup (a `div`, the
    first child), then the submenus' and item menus' popups (a menu per `SubmenuItem` or `MenuItem.menu`, `parent`),
    siblings in the order they are built, never inside a popup (their keys and clicks would reach it), nested ones in
    turn. The popups are popovers in the top layer, so the container's place in the layout does not matter. New items
    build the children again; `destroy()` destroys them all and removes their popups (the container left empty).
  - The rendering, on every change, anew: an item a grid row of the mark (`menu-popup__mark`, only when an item of
    the popup is a checkbox or radio item: `data-marks`), the icon (`menu-popup__icon`, only when an item has one:
    `data-icons`; the item's CSS image as an inline `mask-image`, only known at run time; an item without one keeps
    the room empty, `data-empty`, painted nothing), the label (cut with an
    ellipsis) and the end (`menu-popup__end`: the detail, the shortcut as `<kbd>`, or the submenu's arrow). The roles
    `menuitem`, `menuitemcheckbox`, `menuitemradio`; `aria-checked`, `aria-disabled`, `data-danger`, `data-active`;
    a submenu item `aria-haspopup="menu"` and `aria-expanded`. An item with `menu`: a ⋯ at the end
    (`menu-popup__item-menu-button`, a `span`: no button inside a menu item; its click toggles the item menu and does
    not choose the item), shown on hover, on the highlighted item, while its menu is open (`data-item-menu-open`, the
    item highlighted meanwhile) and always without hover; drawn as a mask (`itemMenuButtonIcon`, `…Color`). A pointer over an item highlights it, leaving the popup
    clears it, a click chooses it.
  - The look: `theme` (`MenuTheme`, CSS values, `<area><state><cssProperty>`; default `createMenuTheme()`), of the
    menu and its submenus: a stylesheet per theme (its `var(--param-…)` replaced, no custom properties), adopted into
    the popups' document or shadow root, scoped to `.menu-popup[data-theme='n']` (each popup gets the class and the
    theme's number, so menus with different themes share a document). The popup: border, background, shadow, `margin:
    4px` (a submenu, `right-…`: `-4px 2px`, its first item level with its parent's), `padding: 3px`, `minWidth`,
    its own `maxHeight` (within its room), scrolling (`overscroll-behavior: none`). The highlighted item shows a ring
    while the popup has the focus from the keyboard (`:focus-visible`, `itemFocusRingColor`). The danger color is the
    login's error color, the design language has none.
  - The marks of checkbox and radio items (`checkboxMark…`, `radioMark…`; `…Unchecked…` for an unchecked item, e.g. an
    empty box, `none` by default): an icon and its color, and a second layer behind it (`…SecondaryIcon`,
    `…SecondaryColor`, for a two-color icon; `none`), each a CSS image drawn as a `mask` (`::after`, the secondary
    `::before`) filled with its color; a layer whose icon is `none` gets no rule (a mask of `none` would fill the whole
    square). The defaults: a tick and a dot in the accent. The submenu's arrow: `submenuArrowIcon`,
    `submenuArrowColor`.
  - Sheets (`sheet: true`, switchable by `update({ sheet })`; the app decides when, e.g. by its own layout): every
    menu of it a sheet at the bottom of the window (`data-sheet`; `position: fixed`, not at its anchor or point), as
    wide as it, at most 85% of its height, rounded on top (`sheetBorderRadius`), room for the home indicator
    (`safe-area-inset-bottom`), rows of 44px, the page dimmed by its shadow (`sheetBackdropColor`; a popover has no
    backdrop, a pointer down there closes it), sliding up (none with reduced motion). A child sheet lies over its
    parent, which is hidden meanwhile (`data-covered`, by `submenuIndex`); its first entry is "Back to {label}" (the
    item that opened it; an arrow back, `data-back`, its own section), which closes it and puts the focus back on the
    parent. Switching builds the children again.
  - The texts (namespace `uiElements`; only `menuBackTo`): read on each render, no subscription to the adapter's `onChange`
    (they only show while a sheet is open).
- `update()` changes any setting live (an `undefined` field changes nothing); new items close an open submenu and clear
  a highlight past them. `destroy()` gives the elements back (the attributes, the id, the inline styles, the popover).

## The date field (decided)

- One field for every mode of the date picker (`selectionMode`, the picker's: `date` by default, `dates`,
  `dateRange`, `dateTime`, `week`, `month`, `quarter`, `year`, `time`, …; an invalid attribute is `date`, an invalid
  property throws), not a field per mode.
- Its value is the picker's text (`2026-12-04`, `2026-W49`, `2026-12-01,2026-12-14`, `14:30`), also in the form; set
  by the app, what does not fit the mode is left out (the picker's rule). `minDate`, `maxDate`: a day as text
  (`min-date="2026-01-01"`), `''` for none; an invalid attribute is none, an invalid property throws.
- A button (`part="input"`, named by the label and the value) shows the value in the adapter's locale
  (`formatDateValue`: "Dec 4, 2026", "Dec 1 – 14, 2026" by `Intl`'s `formatRange`, "Week 49, 2026", "Quarter 4,
  2026", "Dec 4, 2026, 2:30 PM"), or the placeholder; an icon at its end of what opens: a clock for `time`, a clock with a dotted stretch for
  `timeRange`, a calendar for every other mode (Bootstrap Icons', filled).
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
- The picker's theme from the package's (`pickerThemeOf`); its cells' radius the buttons' radius, at most `5px` (the
  default): a theme's pill buttons would make round cells.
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
  `DateField`, `Checkbox`, `Switch`, `CheckboxGroup`, `RadioGroup`, `Button`, `MenuButton`, `ContextMenu`, `FormLayout`, `FormSection`, `Tabs`, `Tab`, `TabPanel`), no
  factories. `<UiElementsProvider i18n theme>`
  renders an internal provider element (`internal-ui-elements-provider-<n>`) with them as its properties (React sets them
  before the element is connected, so the fields get them at once), and sets a React context with them; a change
  applies in place, nothing remounts. A prop left out is the outer provider's; without any provider, English and the
  default theme. The theme is kept while its values stay the same. On the server it renders only its children.
- Across a portal (the field elsewhere in the DOM, below the provider in React): each component answers its own
  element's request from the React context, and asks it again once mounted and after every change (an internal
  method, `[askUiElementsConfig]()`, which no entry exports): the first request, on connect, came before React's effects.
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
  `children` its content; `ref` the element. The React entry exports the menu's types too.
- `Button`: `type`, `variant`, `size`, `disabled` as properties, `children` its content, `onClick` React's own (the
  click is composed); `ref` the element.
- The text field's props set the element's properties (in a layout effect, only those that changed; a prop that goes gets its
  default); `value` only when given (controlled), `defaultValue` for the start; `autoComplete` sets `autocomplete` (`'off'` when left out).
  `onChange(value)` on every `input`, `onBlur()` on `focusout`; `ref` the element. `TextField` also `clearable` and `start` (a
  `ReactNode`, rendered into the slot `start` in a `<span slot="start">`). `EmailField` and `PasswordField` have the
  same props without these two, `TextareaField` also `rows` and `maxRows`.

## Stack

- TypeScript (strict), Vite (library mode), vanilla DOM, no runtime dependencies (Temporal for the date picker: Node 26
  or newer for its server rendering, `engines`); React an optional peer (`/react`,
  `/file-upload/react`).
- Tests: Vitest; jsdom (`npm test`; `setup.ts` stubs `setFormValue` and `setValidity`: jsdom has no form association)
  and Chromium (`npm run test:browser`, `*.browser.test.ts`: the form's data, submit, reset, a disabled fieldset), and
  plain Node (`*.server.test.tsx`: the file upload's React wrapper on the server); `npm test` runs `jsdom` and `server`.
- `npm run loc`: the lines of code per part (`scripts/loc.ts`, with `sloc`: tests, demo, each field's folder, the
  provider, the registered entries, React; the library with and without React); `npm run loc:files`: per file. The
  script is checked by `tsconfig.scripts.json` (`npm run typecheck`).
- `.npmrc`, `.editorconfig`, dprint (`dprint.json`) as in the other packages. License: MIT.

## Demo

- `src/demo/ui-elements-demo.ts` (`UiElementsDemo`, a light DOM element, exported and not registered), five tabs (`ui.ts`, the
  design language's tabs): "Vanilla", the elements of `@local/ui-elements/all`
  (`<ui-text-field>`, …, `<ui-button>`, `<ui-elements-provider>` with the demo's adapter), "React", the React wrappers
  (`react/react-demo.tsx`), "Menus" (`menu/menu-demo.ts`, `MenuDemo`, registered by the
  demo as `<ui-elements-menu-demo>`: menu buttons, submenus, sheets, a theme of its own, a context menu, and "Own
  rendering", the headless `createMenu()`), "Date picker" (`date-picker/`, `<ui-elements-date-picker-demo>`, see its
  spec), and "File upload" (`file-upload/`, `<ui-elements-file-upload-demo>`, see its
  spec).
- Both pages always show the same content: the same tabs, fields (names, labels, descriptions, values, limits),
  notes and results; only the note's element or component name differs (`<ui-text-field>`, `TextField`). The tabs
  and the notes are shared (`content.ts`: `DEMO_TABS`, `noteHtml(note, page)`); the fields are each page's markup,
  and a change of one page's fields is made on the other in the same step. What a page does by its own means looks
  the same (the username's error: a script on "Vanilla", `bind` on "React").
- The vertical tabs (`.ui-tabs--vertical` in a `.ui-split`): Inputs (Text field, Textarea, Email, Password, Number
  field), Choices (Select, Combo, Autocomplete), Date field, Checkbox, Switch, Checkbox group, Radio group, Buttons,
  Tabs (the same tabs as a row, a row at the end and a column; the last choice below), Form layout (fields with their
  labels aside, in form sections, one with an action and one in a disabled fieldset).
  Inputs, Choices and Date field in a form layout with the labels aside (their forms wider: `32rem`, not `24rem`).
  A tab with several kinds has a heading and a note per kind. Each tab is a form of its own with Submit and Reset and
  its submitted data below; the Buttons tab shows every variant in every size, and disabled, then the menu buttons
  and a context menu's area (`menus.ts`: their items; what is chosen shown below).
- The theme switch above both pages (Default, Round): the Vanilla page's `<ui-elements-provider>` and every React
  root's `UiElementsProvider` change in place.
  - "Vanilla": all inside a `<ui-elements-provider>` with the demo's adapter; a plain `<form>` per tab.
  - "React": the markup of the tabs is the page's; each panel is a React root of its own (`data-react-demo`, the
    tab's id), inside a `UiElementsProvider` with the demo's adapter (`mountReactDemo`: `setTheme`, `unmount`); the
    username bound to a made-up form engine's field (`bind`, `useDemoBinding`).
- The choices: `choices.ts` (made-up options, people loaded after 400 ms, "fail" fails; the team's start, the
  username's error). `i18n.ts`: the demo's
  adapter, the page's `<html lang>` with German texts written out.
- `npm run dev` inside the package; on the root page under Internals › Data › "UI elements".

## TODO: the vanilla data table

A data table in this package, without React (`@local/data-table`'s custom element runs React inside), after
`@local/data-table`'s behavior and tests; its React component a thin wrapper of the element.

- Rendering: `@local/vdom` copied into `components/shared/vdom/` (internal, no dependency), written as JSX with three
  pragmas per file (`/** @jsxRuntime classic */`, `/** @jsx h */`, `/** @jsxFrag Fragment */`), so a copy compiles
  the same in any project, whatever its JSX setting; a test checks that every `.tsx` file importing our `h` has them.
- Only the filter drawer, no filter view.
- Built on this package's elements: the filters and the editors are its fields (text, number, select, combo,
  autocomplete, date, checkbox, switch, the groups), the buttons its button and menu button, the menus `createMenu()`;
  no controls of its own where one exists here.
- Steps, each behind the ported tests: vdom with JSX; the core (columns, rows, sorting, paging, selection); the toolbar
  and actions; the filter drawer and the saved filters; editing; the cards; the React wrapper; the apps switched over.

## Later

- The ARIA of a menu item with an item menu: nothing tells assistive tech that → opens a menu (not
  `aria-haspopup`: the item's own action is not to open it). To be decided with the data table.
- Whether a child menu of the popup menu may open on the other side of its item after all (the core's flip, before
  the fallbacks below and above).
- `<option>` children of the choice fields (for HTML without script).
- The button's accessible name when it has only an icon (the host's `aria-label` does not reach the inner button).
