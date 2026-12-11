# mantine-kit

`@local/mantine-kit`: everything a Mantine app with i18next and Zod needs from this repository, in one package: the
building blocks of the cockpit's apps (micro-apps), forms, the Mantine theme, the rich-text editor, and the universal
packages (data table, dialogs and toasts, file upload) in Mantine's look and the app's texts. An app imports from here,
not from the universal packages. The rules of the root's `AGENTS.md` apply.

## Conventions

The general rules (`packages/ai`, always copied along with this package). Read them before changing anything
here; they apply to this package:

@../../ai/instructions/common/general.md
@../../ai/instructions/common/typescript.md
@../../ai/instructions/frontend/general.md
@../../ai/instructions/frontend/css.md
@../../ai/instructions/frontend/i18n.md
@../../ai/instructions/frontend/react.md
@../../ai/instructions/frontend/mantine.md

This repository's rules for it (see the root's `AGENTS.md`):

- Tier 2 (for apps built on Mantine): Mantine, i18next (with MessageFormat 2, `i18next-mf2`), react-i18next, Zod, TanStack Router and
  TanStack Query as peers; its look from Mantine's theme and variables (it may read `var(--mantine-…)`, never new custom properties of
  its own), its texts from an i18next namespace of its own. It depends on the tier-1 packages (`cockpit`, `data-table`,
  `date-picker`, `dialogs`, `file-upload`, `toasts`), never the other way round.
- It knows nothing of the root's design language (`ui.css`, its `--ui-*` tokens): its look is Mantine's, with the
  package's theme on top.

## Layout

- `src/main/core/`: what does not depend on Mantine or on the router (no import of them, nor of anything outside
  `core/`), so another kit (e.g. one for Ant Design) could share it; if one comes, `core/` moves into a package of its own, and both kits depend
  on it:
  - `form-engine/`: the forms (the state, the user-invalid rule, `defineField`, Zod, the texts; `api/` its types);
  - `micro-app/`: the provider, the i18next adapter, the formatting (`useFormat`), the package's texts (`texts.ts`, `use-texts.ts`), the icons
    (inline SVGs, Tabler's paths);
  - `table-actions/`: the standard actions of a table.
- The Mantine and router parts, by area (not by kind: a `components/` and a `hooks/` would split what changes together,
  e.g. `useForm` and its fields, and an entry would gather its files from both): `app/` (the micro-app's frame: the
  header with its router crumbs and history, the hash history (`mirrorInHash`), the look, the scope, `AnchorLink`,
  `styles.css`, the package's one stylesheet, also with the rules of `page/`), `page/` (the parts of a page:
  `PageHeader`, `RecordPage`, `StatusView`; `api/page.ts` their types), `form/` (`useForm`, the Mantine fields, `FieldError`; `dates/` the date field), `table/`, `dialogs/`,
  `upload/`, `themes/`, `rich-text/` (with its own `styles.css`).
- The entries (`package.json`'s `exports`, each with a `source` condition first, its file in `src/main/`, then its built
  file in `dist/`): `.` (`src/main/index.ts`), `./form`, `./form/dates`, `./table`, `./dialogs`, `./upload`, `./themes`,
  `./rich-text`, `./styles.css`, `./rich-text/styles.css`, `./locales/*.json` (the form engine's MessageFormat 2 messages, the
  namespace `formValidation`). An app loads only what it imports; `./form/dates` and `./rich-text` apart, so an app
  without `@mantine/dates` or BlockNote does not need them.
- Tree-shakeable: `sideEffects` lists only the stylesheets and the font (`themes/font.ts`, its own chunk
  `dist/font-*.js`); every call at a module's top level is marked `/* @__PURE__ */`.
- The universal packages: their builders, hooks and types re-exported as they are (`export * from
  '@local/data-table/react'` in `./table`, the dialogs' and the toasts' in `./dialogs`, the file upload's in `./upload`); what needs
  wiring as a ready component in the app's look and texts (`DataTable`, `FileUpload`, the header). No renaming, no
  second API.
- API types in an `api/` folder per area (`core/form-engine/api/`, `app/api/`, `page/api/`, `themes/api/`, `rich-text/api/`, …);
  each entry exports them flat.

## The name

- `mantine-kit` in every form: BEM `mantine-kit__…`, the i18n namespace `'mantineKit'`, `mantineKitResources`.
- The prefix `MicroApp` where the thing is the micro-app's own: `MicroApp` (the whole app), `MicroAppFrame`,
  `MicroAppProvider`, the types `MicroAppLook`, `MicroAppFrameProps`, …; the others are named for what they are
  (`DataTable`, `useForm`, `TextField`, `createLook`, `MantineScope`).

## Texts

- `createMicroAppI18n({ texts?, language? })` (`core/micro-app/create-i18n.ts`, its types `api/i18n.ts`): a micro-app's
  i18next: its own instance (not the global one), MessageFormat 2 (no isolation marks), `mantineKitResources` and the
  app's texts (`texts: { en, de }`, the namespace `app`, the default one; flat keys, `keySeparator: false`; `en` the
  master and the fallback, the others with its keys), in the bundle (`initAsync: false`). The language is `language`
  (an app in one language) or the page's (`<html lang>`, observed). Gives `{ i18n, translate, translateKey,
  useTranslate, useLanguage }`, typed by the keys of `en` (`MicroAppTranslate<K>`); `useTranslate` takes the instance
  itself (no provider needed: it also works where the dialogs and toasts render) and is a new function per language. No
  declaration of i18next's types (`CustomTypeOptions`, global). An app with nested keys and i18next's typing (the
  Board Manager) keeps its own.
- `mantineKitResources` (`core/micro-app/texts.ts`): the i18next resources (MessageFormat 2) in English and German, which the app
  spreads into its instance's `resources`: the namespace `mantineKit` (the package's own: `headerHome`, `tableOpen`,
  `tableEdit`, `tableDelete`, `recordOverview`, `recordEdit`, `recordDelete`, `selectTypeToSearch`, `selectLoading`, `selectCouldNotLoad`, `selectNoResults`; a key
  starts with the part that uses it), and the tier-1 packages' translations as they
  ship them (`cockpit`, `dataTable`, `datePicker` (the data table's calendars), `fileUpload`, `dialogs`, `toasts`) and the form engine's (`formValidation`, this package's
  `locales/*.json`).
- Read through `useTexts()`: the namespace's fixed `t` of the app's instance, typed by the package's own keys, so an
  app that types its own resources (i18next's `CustomTypeOptions`) need not list the package's. Without an i18next
  instance (no `I18nextProvider`), the English texts.
- `i18nAdapterOf(i18n)` and `useI18nAdapter()`: the `I18nAdapter` of the tier-1 packages (`frontend/i18n.md`) over an
  i18next instance with MessageFormat 2, one per instance: `exists` then `t`, else `null`; the namespace `null` is the instance's
  `defaultNS`; its `onChange` on `languageChanged` and `loaded`. The hook reads the instance of the nearest
  `I18nextProvider` (`MicroAppProvider`). Used by the header, `DataTable`, `FileUpload` and `useForm`.

## Formatting

- `useFormat()` (`core/micro-app/`, its type `LocaleFormatter`): `Intl`'s formatting in the language of the app's
  i18next (the provider's; the component renders again on a switch; `en-US` without one), never `<html lang>`. Thin
  wrappers with `Intl`'s own options, the formatters cached per locale and options, the same object
  per locale.
  - `number(value, options?)`, `dateTime(value, options?)` (a `Date`, a timestamp or a string `new Date()` reads; by
    default `dateStyle: 'medium'`, `timeStyle: 'short'`), `relativeTime(value, unit, options?)`, `locale`.
  - `day('2026-09-15', options?)`: a day without a time zone, formatted in UTC, so the same day everywhere (`new
    Date('2026-09-15')` is UTC midnight, the day before west of UTC); by default `dateStyle: 'medium'`. The only
    shortcut beyond `Intl`.
  - `''` gives `''` (`dateTime`, `day`): the apps keep empty values as `''`.
  - Nothing of a domain (a file size, money, durations): the app builds those on `number` and `dateTime`.

## The micro-app

- `MicroAppProvider({ i18n, savedFilters?, formErrorMessage?, children })`: around the whole app: the app's i18next
  instance (as `I18nextProvider`), the store of the tables' saved filters, the message of a form whose `submit` threw
  (a text or a key of the app; without it, the `Error`'s message).
- `MicroAppFrame`: the cockpit's app frame (`createAppFrameComponent` of `@local/cockpit/react`, with
  `createMantineCockpitTheme()` and `useI18nAdapter`), fed from TanStack Router.
  - Props: `icon`, `title`, `children` (the app's content, e.g. its `<main>` with the `Outlet`: inside the frame,
    below the header), `nav` (`tabs`, the default, or `tree`), `modules` (`MicroAppModule`: a link `{ to, label, icon?,
    exact? }`, the start page's first with `exact: true`; or a folder `{ label, icon?, children }` of links, its id
    `folder-<index>`), `actions` (the app's own at the end of the line, e.g. a user menu), `crumbs` (the app's own breadcrumb in place of
    the routes'), `switcher` and `activeSwitcherItem` (the title as a switcher; its entries lead outside the router).
  - It sets the element's properties from the router (the modules' hrefs by `router.buildLocation`, the active module,
    the crumbs, Back and Forward) and answers its events: `navigate` (`router.navigate({ href })`), `back`, `forward`.
  - The tree's rail is remembered per app in `localStorage` (`<scope>:frame-collapsed`, the look's `scope`, which
    `MicroApp` gives through `ScopeNameContext`; outside a `MicroApp` not remembered).
  - A prototype, not an API: the attribute `data-micro-app-frame-tree` on `<html>` makes every frame a tree, live (the
    root page's kebab menu, "Tree navigation").
  - Labels are text; what is not (the icon, the modules' icons, the crumbs' components, the pages of Back and Forward,
    `actions`) goes into the element's slots, as `mantine-kit__header-slot` (`display: contents`).
  - The breadcrumb: one crumb per matched route with a crumb (`staticData: { crumb: (params) => … }`), after "Home"
    (`headerHome`). The current module is a crumb by itself right after "Home", unless a matched route has a crumb of
    its own for the module's path.
  - Back and Forward: where they lead is known from the history's index in each entry's state (`__TSR_index`,
    `history.ts`); their pages (the tooltips' "Back to …") are the last crumb of that path's routes (`crumbs.ts`), else
    the module's label.
- `MicroApp({ look, i18n, router, savedFilters?, formErrorMessage?, scheme? })` (`app/micro-app.tsx`, its props
  `app/api/micro-app.ts`): a whole micro-app around its router: the `MicroAppProvider`, Mantine in the look on the
  look's scope only (`cssVariablesSelector`, no variables on `:root`, no scheme on `<html>`: the app shares its page),
  the dialogs and toasts (`DialogsProvider`, `ToastsProvider`) in the look and the app's texts (the adapter of `i18n`, `i18nAdapterOf`), the scope, the
  router. The color scheme is the page's, or `scheme` (e.g. an element's own in a shadow root), also for the dialogs'
  content (a context the scopes read). What is the app's own goes around it: TanStack Query's `QueryClientProvider`, the
  services, providers that need no Mantine (e.g. `DatesProvider`).
- `createLook({ scope, accent?, danger?, success?, warning?, tokens? })`: a micro-app's whole look: Mantine's theme on
  top of `createMantineTheme()` (the app's colors as Mantine's ten shades), its CSS variables (the links one step
  darker, so every link and the app frame follow), and the dialogs' and toasts' configs in Mantine's look (`dialogsConfig`, `toastsConfig`; the
  dialogs' buttons Mantine's `Button`, `disabled` when answered, only its look (`data-disabled`, `aria-disabled`)
  while a form is invalid; "Don't ask again" Mantine's `Checkbox`); the host page's custom
  properties by the names the app gives (`tokens: { accent, fontSize, fontFamily, scale }`: the accent live, the text
  size, the font, the scale); `scope` the class of the app's Mantine scope (`MicroApp`'s, and each dialog's content's
  and buttons'). The popups stay inside the app
  (no portal to `<body>`). Made once (a module constant): the toasts' provider compares its config.
- `MantineScope({ className, scheme? })`, `usePageScheme()`: a Mantine scope with the page's color scheme, or the one
  given (`scheme`, else `MicroApp`'s around it); for a Mantine part outside a micro-app (the root's login).
- `mirrorInHash(router, element, prefix)`, `pathFromHash(prefix)`: a router on a memory history mirrored in the URL's
  hash after a prefix, the browser's Back and Forward in step with it.
- `AnchorLink`: Mantine's `Anchor` as a TanStack Router link.
- `PageHeader({ title, subtitle?, badges?, actions? })`: the title of a page (`h2` in the size of `h3`), the subtitle
  below it (dimmed), the badges after it, the actions at the end of the line; not selectable, like the tables'
  toolbars.
- `StatusView` (`page/status-view.ts`): the cockpit's status view (`createStatusViewComponent` of `@local/cockpit/react`)
  in Mantine's look (`createMantineCockpitTheme()`) and the app's texts (`useI18nAdapter`; the kinds' headings and
  messages are the cockpit's, in `mantineKitResources`); its props as the cockpit has them (`StatusViewProps`,
  re-exported): `kind` (`empty`, `no-results`, `not-found`, `forbidden`, `expired`, `maintenance`, `error`), `layout`
  (`inline`, `screen`), `heading`, `message`, `actionLabel` with `onAction`, the slots as nodes. No `NotFound` of its
  own: an app sets the kind, its message and where the button leads.
- `RecordPage<R>` (`page/record-page.tsx`, its types `page/api/page.ts`): the page of one record: its `PageHeader`
  (`title`, `subtitle`, `badges`, `actions`, each a function of the record), then tabs: "Overview" first (`fields`:
  `[label, value]` pairs in two columns, the labels as wide as the longest one, an empty string as "–"; "Edit" and
  "Delete", `onEdit` and `onDelete` with the record; no frame, its header line like a table's toolbar) and the record's
  own (`tabs`: `{ key, label, icon?, render(record) }`, mounted only while shown). Nothing while `isPending`;
  `notFound` when `record` is `undefined`. The app reads the record and gives the flows (what Edit and Delete do, and
  where to go after a delete).

## Forms

- `useForm(schema, options)` (`./form`): a form of a Zod object schema, inside the `MicroAppProvider` (its i18next):
  `{ form, field, submitting, valid, formError, reset, requestSubmit, isDirty, DialogForm }`.
  - `form`: the `<form>`'s props (`<form {...form.form}>`), the same object on every render.
  - `field`: opaque handles (`FormField<T>`), nested like the schema (`field.customer.address.city`), the same objects on
    every render; a separate object, so a field may be named `reset` or `valid`.
  - `DialogForm`: the content of a form dialog (`dialogs.form`): the dialogs' `<Form>` bound to `requestSubmit`,
    `isDirty` (closing a changed form asks first) and `valid` (by a ref, so the component stays the same: with the
    dialog's `disableInvalidConfirm` its Confirm looks disabled while invalid), in place of the app's `<form>`.
  - Options: `labels` (the prefix of the label keys: `labels: 'person'` gives `person.name`), `initial`, `submit(data,
    ctx)` (`ctx`: `event`, `submitter`, `setErrors`, `reset`; it returns `{ fieldErrors?, formError? }` for the
    server's refusals).
  - No setup per app: its texts come from the provider's i18next, the message of a failed `submit` from the provider's
    `formErrorMessage`.
- `DatePickerField` (`form/dates/date-picker-field.tsx`): the date picker (`@local/date-picker`) in a Mantine `Popover`,
  opened by Mantine's `InputBase` as a button, for a `z.string()`: the picker's value text (`2026-12-04`, `2026-W49`,
  `2026-Q4`, a range `a,b`). Its props: the picker's properties (`selectionMode`, `date` by default, `maxSheetCount`,
  `minDate`, …) and `placeholder`, `description`, `disabled`, `clearable`.
  - The value shown in the app's locale (`formatPickerValue`): "Dec 4, 2026", a day range by `Intl`'s `formatRange`
    ("Dec 1 – 14, 2026"), "Week 49, 2026", "Quarter 4, 2026" (the field names from `Intl.DisplayNames`).
  - A single mode closes on the pick, a range with its end; several values and times keep it open (a click outside or
    Escape closes it, and Escape only the popover, not a dialog around it). The popover like the selects': no portal,
    fixed.
  - The look `createMantineDatePickerTheme()` of the date picker, the texts its `datePicker` namespace, the clear
    button's label the kit's `datePickerClear`.
  - The picker, not Mantine's `DatePickerInput`: every selection mode (weeks, quarters, ranges with times), and one
    calendar with the data table's filters. The input around it is Mantine's.
- The fields are field components with `bind`: `<TextField bind={form.field.name} />`. Ready: `TextField`,
  `TextareaField`, `PasswordField`, `NumberField`, `NativeSelectField` (the browser's select: no popup
  to place in a dialog), `CheckboxField`, `SwitchField`, the choices `SelectField`, `ComboField`, `AutocompleteField` (`./form`, see below); `DateField` (a `z.date()`, Mantine's `DateInput`),
  `DatePickerField` (see below), `TimeField`
  (`HH:mm`, its `TimeInput`) (`./form/dates`, `@mantine/dates` and `dayjs` optional peers); `FileUploadField`
  (`./upload`: the file upload, its value the files not rejected, `{ status, result? }[]`, `undefined` without one; its
  message shown by the upload; `onItems` every change of the items). Each takes every other prop of its Mantine input
  (`placeholder`, `description`, `data`, …); the form sets the label, the required mark, the value, change and blur,
  the error (the message as the `FieldError` popover; `true` while only marked invalid: Mantine's red frame), and the
  schema's limits (`maxLength`; `min` and `max`, which Mantine's `NumberInput` clamps to on blur).
  - `DateField`: `z.date()`; Mantine gives the day as `YYYY-MM-DD`, read as that day in local time.
  - `SelectField` and `TextField` take an enum's field too (`FormField<T>` is covariant: a field component takes the
    fields whose values it can show; `tsc` keeps a string field off a `NumberField` or a `DateField`).
- The choices (`select-fields.tsx`, their props `api/select.ts`), three kinds by where the options come from, each of
  one value (Mantine's `Select`, a string field) or, with `multiple`, of several (its `MultiSelect`, the values as
  pills, a `z.array()` field); the props a union on `multiple`, so `tsc` keeps an array's field off a single one:
  - `SelectField`: a closed list (`data`);
  - `ComboField`: the list (`data`) narrowed by typing (`searchable`), "No results" when nothing matches;
  - `AutocompleteField`: the options loaded while typing, `load(query, signal)` (`AutocompleteOption`: `value`,
    `label`, `description`, a second line, dimmed); `load` 250ms after the last key while the list is open, once the
    text has `minQueryLength` characters (default 1; 0: all options when the list opens); a newer text aborts the older
    load; `load` filters itself. While the input shows the chosen label (the list opened again), `load('')`. A loader
    in the field once a load takes 300ms (a fast one never flashes it); the empty list says "Type to search",
    "Loading…", "No results" or "Could not load" (`select…` texts of the package).
  - Their lists stay inside the app (no portal) with a fixed position, so a dialog's scrolling body does not clip them,
    as wide as their longest option from the field's start, at least as wide as the field (a narrow field in a column
    would wrap its options; `comboboxProps` of the app on top); Escape with the list open closes only the list, not
    the dialog. A single value cannot be deselected (Mantine's `allowDeselect`) unless the field is `clearable`.
  - Two components behind each, chosen by `multiple`; not a `MultiSelectField` and the like (six names for three
    kinds), and not one field over Mantine's `Combobox` (a look-alike).
- `defineField<T, P>(render)`: a field component of another input, written once: the render function gets
  `FieldRenderProps<T>` (`value: T | undefined`, `onChange(valueOrEvent)`, `onBlur`, `ref`, `id`, `name`, `label`,
  `required`, `error` only while visible, `invalid`, `aria-invalid`, `min`, `max`, `minLength`, `maxLength`) and its own
  props `P`, and maps them onto its component. The component takes `P` plus `bind`, `label?`, `labelKey?`,
  `validateOn?`; memoized: it renders again on a change of its own field (its value, its message, the language) or of
  its props, not with the form. No i18n argument: the handle carries its form.
- `mantineInputProps(f)`: what the ready fields give their Mantine input (id, name, ref, label, required, blur, the
  error as the popover), for an app's own field of a Mantine-like input (e.g. a select of its own, a checkbox group).
- `useFieldValue(field)`: the current value of one field, for what depends on it (a live hint, a count); the component
  renders again only on that field's changes.
- The engine (`core/form-engine/`, internal: `defineUseForm` is under `useForm`): one store per form (`form-core.ts`);
  after every change the state of each field and of the form is compared with the last one, and only those that
  changed are told (`useSyncExternalStore`): a keystroke renders its field again, the form only when its validity,
  its error or `submitting` changes.
- When a field shows as invalid (like the browser's `:user-invalid`), the package's own rule, not Mantine's (no
  `@mantine/form`):
  - untouched: nothing, also when invalid;
  - turned invalid while typing: marked invalid at once (the red frame), its message on blur (or submit);
  - `validateOn="change"`: the message while typing;
  - once visible, the message follows the value and goes when it is valid;
  - on submit every field shows its message, the focus on the first invalid one;
  - the server's field errors at once, until the field changes.
  - The validity is mirrored to the native element (`setCustomValidity`), so `:invalid` and `:user-invalid` match.
  - Known edge case: typing into a field, restoring the old value and leaving it: the browser fires no `change`, the
    form counts it as changed and shows the message on blur.
- Values: an event or a bare value (`readValue`: a checkbox's `checked`); empty (`''`, `null`, `[]`) is `undefined`; a number
  field's text a number (`,` as the decimal point too; an invalid one stays a string, which Zod reports); a date
  field's `YYYY-MM-DD` (or with a time) a local `Date`. `isDirty()` compares with the initial values: empty values are
  alike, dates by time, a value changed and changed back does not count.
- Its texts: the engine's English messages (`core/form-engine/texts/en.ts`, the master), their MessageFormat 2 translations
  in `locales/*.json` (the namespace `formValidation`, in `mantineKitResources`; `texts.test.ts` checks keys and
  variables; a date goes to a translation formatted, `dateStyle: 'medium'` in the adapter's locale, `i18n.ts`:
  MessageFormat 2's `:date` is a draft); the labels and the schema's and server's messages are the app's keys (a literal text where there is
  no translation; a missing label is the field's humanized name, with a warning).
- `FieldError`: the message of an invalid field as a popover in the top layer (no dialog's scrolling body cuts it off),
  inside Mantine's error element (which keeps its id for `aria-describedby`), shown while the field has the focus and
  no date picker's calendar of it is open; below the field, above it when there is no room, inside the window,
  following scrolling and resizing. Outside a Mantine field it is plain text.

## A table in an app

How an app writes a table with the kit (the shape of `PersonTable` of the root's Board Manager):

- One file per table, `<subject>-table.tsx`, its component `<Subject>Table` with a named `<Subject>TableProps`.
- The columns are a hook of the file, `useColumns(…): TableColumns<Row>`, above the component: the largest part, and
  mostly content, so a named block of its own. Without `header` where the app's text `<labels>.<key>` fits (the table's
  `labels`, e.g. `members.columns`); an own `header` where it differs (a name column headed by its entity).
- Everything else is in the component: its hooks at the top (`t`, the services, the flows, `useTableActions()`,
  `useSavedTableFilters(…)`, the source by `useFindSource` or `useQuerySource`), never inside the JSX; then the
  `DataTable` with the filters and the actions inline. A part that grows large (many actions, many filters) moves into
  a hook of its own in the same file (`useActions(…)`, `useFilters(…)`), like the columns.
- An inline action whose callback takes the row names its type (`openAction((row: Person) => …)`): the generic
  builders cannot take it from the table.
- What every table of the app shares is the app's `tableDefaults` (`MicroApp`), not a prop of each table; a table
  sets only what differs (`searchable={false}`).

## Tables, dialogs, upload

- `DataTable` (`./table`): the data table in Mantine's look (`createMantineDataTableTheme()`), compact,
  `footer="auto"`, `showTotal`, 50 rows a page, then the app's `tableDefaults` (`MicroApp`, `MicroAppProvider`:
  `MicroAppTableDefaults`, the density, the footer, the total, the page size and its options, `searchable`,
  `reloadable`), then the table's own props; in a `mantine-kit__table` (`display: contents`, so a page's layout
  reaches the table); its texts from the app's i18next. The data table's `labels` (an i18n prefix) gives a column
  without `header` the app's text `<labels>.<key>`; `rowKey` is `'id'` by default.
- `useFindSource(scope, sortKeys, toCriteria, find)` and `useQuerySource(key, fetch, watch)` (`table/`, the types
  `FindRows`, `FoundPage` in `table/api/find.ts`): a data table's source through the app's TanStack Query.
  - `useQuerySource`: each page the table loads is a query (`key(query)`, `fetchQuery` with a `staleTime` of 30
    seconds), cached and deduplicated like the app's other reads; when a query under `watch` is invalidated, the source
    reports it (`onChange`), and the table reloads once. The query runs on TanStack's own signal (shared); the
    table's signal only stops waiting for it.
  - `useFindSource`: over a `find(criteria, sort, paging, signal)` returning `{ items, total }`, each page under
    `[...scope, 'page', query]`, the query mapped by `toCriteria` (e.g. `criteriaOf`), `sortOf` and `pagingOf`; it
    reloads when a read under `scope` is invalidated. So a flow only invalidates, and every table of that data reloads.
  - Tests: `src/test/table/use-query-source.test.tsx`, `use-find-source.test.tsx`; used by every table of the root's
    apps.
- `useTableActions()`: `newAction`, `openAction`, `editAction`, `deleteAction`, with the package's texts and icons (a
  hook: their texts follow the language). `useSavedTableFilters(table)`: the data table's `useSavedFilters` over the
  provider's store.
- `./dialogs`: the React APIs of `@local/dialogs` and `@local/toasts` as they are (`I18nAdapter` and `TextParams`, in
  both, named once, from the dialogs); their look is `createLook()`'s `dialogsConfig` and `toastsConfig`.
- `useFlows()` (`./dialogs`, `dialogs/use-flows.ts`, its types `dialogs/api/flows.ts`): the two shapes most flows have,
  `formFlow({ …form options, success? })` (the form dialog, then the success toast) and `confirmFlow({ …confirm
  options, critical?, run, success? })` (the confirmation, `critical` for a change that loses something; `run` in its
  scope, the dialog open with its button spinning until done; then the toast); both resolve `true` when done, `false`
  when canceled; `success` a function when the toast needs what was saved. With `dialogs` and `toasts` for the rest.
  A flow with more (a refusal shown in the dialog's scope, a value from the form) uses the dialogs directly.
- `FileUpload` (`./upload`): the file upload in Mantine's look (`createMantineFileUploadTheme()`), its texts from the
  app's i18next.

## The theme

- `createMantineTheme(options?)` (`./themes`): `{ theme, cssVariablesResolver }` for a `MantineProvider`, always in the
  package's look (`themes/defaults.ts`); an app that wants Mantine's own look uses Mantine's `createTheme()`.
  - `colors`: a name of `colorSetups` or `{ primary?, success?, warning?, danger? }` (hex colors only, no DOM needed).
    Each is made into ten shades (`themes/colors.ts`, OKLCH, the color is shade 6): the theme colors `accent` (the
    primary color), `success`, `warning`, `danger`. Not given: Mantine's indigo, green and orange, and `#c92a2a`
    (Mantine's `red.9` as shade 6; its `red.6` looks odd). An unknown name or an invalid color throws.
  - `size`: `default` or `compact` (Mantine's `scale` 0.9).
  - `accentProperty` (e.g. `--app-accent-color`): the accent live from this custom property: ten shades as
    `color-mix()` of it with white and black; the theme's own shades where it is not set.
  - Always `autoContrast`, `defaultRadius: 'sm'`.
- `colorShades(cssColor)` (`./themes`): any CSS color (e.g. a host page's custom property: `oklch(…)`, a name, a hex)
  as Mantine's ten shades, the same way (shade 6 the color), `undefined` for none or an invalid one; the browser parses
  it (a canvas pixel), so it needs the DOM. For `createLook`'s colors read from an element.
- The package's look over Mantine's (`defaults.ts`):
  - smaller corners: `2 3 6 8 10px` instead of `2 4 8 16 32px` (the default radius `sm`: 3px);
  - Inter for text and headings (self-hosted, `@fontsource-variable/inter`, a dependency, pinned; imported by
    `themes/font.ts`; the system's font while it loads), headings 600, buttons 500, badges not uppercase;
  - the inputs' labels 13px (of the base text size), weight 600;
  - a bit more contrast, each one step stronger than Mantine's: the borders (`gray.5`, dark `dark.3`), the secondary
    text (`gray.7`, `dark.1`), the placeholders (`gray.6`, `dark.2`); the inputs' borders two steps (`gray.6`,
    `dark.2`, about 3.3:1 on white), by remapping `--mantine-color-gray-4` and `--mantine-color-dark-4` on the input's
    wrapper only (Mantine's inputs ignore `--mantine-color-default-border`; setting `--input-bd` inline would beat its
    `:focus` rule). The filled and unstyled variants keep their transparent borders.
- `colorSetups`: `blue`, `skyBlue`, `pacificBlue`, `bostonBlue`, `teal`, `violet`, `orchid`, `cranberry`, `pink`,
  `orange`, `coral`, `tomato`, `bootstrap` (all four colors), `baseweb`: a primary color and, where Mantine's red does
  not go with it, a danger color. Not the very light ones (no contrast in a filled button).
- The universal packages' themes on Mantine's variables (`./themes`; a universal package ships only its default theme,
  the mapping onto a UI library is that library's kit's): `createMantineCockpitTheme`, `createMantineDataTableTheme`,
  `createMantineDatePickerTheme`, `createMantineFileUploadTheme` (`themes/cockpit.ts`, `data-table.ts`,
  `date-picker.ts`, `file-upload.ts`; `themes/utils.ts`: `constant`, `withoutUndefined`). Each
  `(theme?) => <Package>Theme`: Mantine's values with the given keys on top (an `undefined` key hides nothing), a new
  object each call. The kit's own wrappers use them (`MicroAppFrame` and `StatusView`, `DataTable`, `DatePickerField`,
  `FileUpload`). Only strings (`var(--mantine-…)`, following Mantine's color scheme; they reach a shadow root, as custom
  properties inherit), so they work only inside a Mantine scope. A new key of a package's theme breaks the kit's type
  check until its Mantine value is added (`src/test/themes/library-themes.test.ts`: every key, colors only from Mantine).
  - The cockpit: the default theme, Mantine's values on top: `accentColor` (the primary color), the font, the `header…`
    keys, Mantine's press (`buttonActiveTransform: 'translateY(calc(0.0625rem * var(--mantine-scale)))'`: its
    `activeClassName`'s global class does not reach into a shadow root; an app that turns it off passes `none`) and
    button radius (`var(--mantine-radius-default)`).
  - The data table: `colorDivider` `gray-3`, dark `dark-4` (lighter than `default-border`); `colorSurfaceStrong`
    `gray-1`, dark `dark-5`; `colorSelected` in light mode `--mantine-primary-color-0` (one shade lighter than `light`),
    in dark mode `--mantine-primary-color-light`, so the row hover (`colorHoverAccent`, `--mantine-primary-color-light`,
    not `light-hover`) stays one step stronger; `buttonRadius` Mantine's normal radius.

## Rich text

- `RichTextEditor` (the field) and `RichText` (the read-only view) (`./rich-text`), built on BlockNote (its block
  editor's UX: the `/` menu, drag handles; not `@mantine/tiptap`, a toolbar editor); the app imports
  `@local/mantine-kit/rich-text/styles.css`.
- The value: a string, `format: 'blocknote' | 'html' | 'markdown'` (default `'blocknote'`: BlockNote's block JSON,
  lossless; `html` and `markdown` lossy, through BlockNote's converters, which a headless editor per schema runs,
  `converterOf` in `schema.tsx`). `''` is the empty value. Plain text in the `blocknote` format is read as one
  paragraph per line.
- Mentions: one generic kind, given by the app: `mentions={{ suggest(query), labelOf(id), hrefOf?(id), onOpen?(id) }}`;
  `@` opens the list of `suggest`. Stored as `{ type: 'mention', props: { id } }`, shown as `@` and the current label,
  a link in the read-only view where `hrefOf` gives one; `onOpen` takes the click (a click with a modifier key stays the
  browser's). In HTML a `<span data-mention-id>` with the label. In the accent color (`mantine-kit__rich-text-mention`).
- The language: `<html lang>`, observed; BlockNote's own texts from its locale files (`de` for `de-DE`, `zhTW` for
  `zh-TW`, else English). The editor is created again when the language changes, with the value it has then.
- The props like Mantine's inputs (`Textarea`), on `Input.Wrapper` and `Input`: the wrapper's (`label`, `description`,
  `error`, `required`, `withAsterisk`, `inputWrapperOrder`, `className`, `style`, `classNames`, `styles`), `size`,
  `radius`, `variant`, `disabled`, `readOnly`, `placeholder`, `autosize` (default `true`: from `minRows`, default 4, to
  `maxRows`), `value`, `defaultValue`, `onChange(value)`, `onBlur`; its own: `format`, `mentions`, `uploadFile`. A new
  `value` from outside replaces the document.
- The look: the editor inside a Mantine `Input` (its border, error, size, radius, variant, disabled; the focus border
  by `:focus-within`), the menus of `@blocknote/mantine`, the text from Mantine's variables through BlockNote's theme
  (`MANTINE_LOOK`, `look.tsx`), BlockNote's styles in a layer of their own (only its own, not its copy of Mantine's).
- The blocks: the text blocks (paragraph, headings, quote, lists, code block, table, divider); the media blocks only
  with `uploadFile(file) => Promise<url>`; no emoji.
- `RichText` shows nothing for an empty value (the app shows its own empty text).

## Dependencies

- Peers: `react`, `react-dom` (`>=19`), `@mantine/core`, `@mantine/hooks` (`^9.5.1`), `@tanstack/react-router`
  (`^1.170.0`), `@tanstack/react-query` (`^5.0.0`, the tables' sources), `i18next` (`>=26`), `i18next-mf2` (`>=2.1`), `react-i18next` (`>=17`), `zod` (`^4`); optional:
  `@mantine/dates` (`^9.5.1`), `dayjs` (`^1.11.0`).
- Dependencies: `@local/cockpit`, `@local/data-table`, `@local/file-upload`, `@local/dialogs`, `@local/toasts`, `@blocknote/core`,
  `@blocknote/react`, `@blocknote/mantine` (`^0.55.0`), `@fontsource-variable/inter` (`5.3.0`).
- `tsconfig.json` and the Vite config resolve the repository's packages by their sources (the `source` condition).

## Docs

- The user's documentation: one page per entry on the documentation site (see `packages/docs/AGENTS.md`), a group of its
  own in the sidebar, each page with its live example and its entries' API tables (`<ApiReference
  package="mantine-kit" entries={[…]} />`, TypeDoc's JSON, `typedoc.json`; the re-exports of the universal packages
  left out: `excludeExternals` with `externalPattern`):
  - `docs/index.mdx` ("Overview"): what it is, the quick start, the micro-app, languages, the links to the others; `.`;
  - `form.mdx` (`./form`, `./form/dates`), `table.mdx`, `dialogs.mdx`, `upload.mdx`, `rich-text.mdx`, `themes.mdx`
    (no example).
- Live examples, React islands (`client:only="react"`) in a micro-app each (`docs/example-app.tsx`: `ExampleApp` on a
  memory router, `pageExample(page)` for one page; one i18next in English with the forms' labels; the look on the
  scope `mantine-kit-docs`, in a `not-content` frame, `docs/example.css`): a made-up micro-app
  (`micro-app-example.tsx`: the frame, a page header, a table with a form flow and a confirm flow, a record's page),
  a form of the fields (`form-example.tsx`, with the date picker field), a table with filters (`table-example.tsx`),
  the flows (`dialogs-example.tsx`), the upload (`upload-example.tsx`; both uploads `fake-upload.ts`), the rich-text
  editor (`rich-text-example.tsx`).
- The API types and the exported functions and components have TSDoc comments.

## Tests and demo

- Tests (Vitest, jsdom; `src/test/`, `setup.ts` stubs what jsdom lacks: `matchMedia`, `ResizeObserver`, the popover
  API): `form/` (`define-field`: the engine, per-field renders, the user-invalid rule, submit, server errors, reset,
  the language, the handles' types; `mantine-fields`: the ready fields; `select-fields`: the choices (`multiple`, the
  loads while typing, the props' types); `use-form`: the provider's texts and error
  message, `DialogForm`; `more-fields`: the native select, the day and time fields, `useFieldValue`; `texts`: the locales match the master), `app/` (`MicroApp`, the header, the look, the scope), `page/` (`PageHeader`, `RecordPage`, `StatusView`), `core/` (`useFormat`), `table/`,
  `rich-text/`.
- `src/demo/`: `mantine-kit-demo.tsx` (the demo as a light DOM custom element, exported, not registered), `demo.tsx`
  (the kit's theme and provider, a tab per area: Micro-app, a small micro-app on a memory router in a `MicroApp` (a `PageHeader` on its start page, a project's page a `RecordPage`, its start and budget by `useFormat()`, an unknown project and the empty People page a `StatusView`); Forms, a sign-up form
  of the ready fields (the choices too: languages, a city, a mentor and a team loaded while typing); Rich text; Themes, Mantine's components in the chosen colors and size, a live accent), `i18n.ts`
  (an i18next instance with `mantineKitResources` and the demo's texts, following `<html lang>`), `main.ts` +
  `index.html` (the standalone page), `demo.css`, `ui/` (the design language, a copy). On the root page: Internals ›
  Components › "Mantine kit".
- `npm run dev`, `npm run build` (library mode, one file per entry, the stylesheets as entries), `npm run typecheck`,
  `npm test`, `npm run format`, `npm run loc` (`src/main`; `loc:all` all of `src`).

## Later

- `DialogForm` in a real dialog: invalid on Confirm, the focus on the first invalid field, a server error as
  the dialog's note (only the parts are tested).
- A whole object as one field; arrays (other than the choices' `multiple`).
- `AutocompleteField` with a start value: its label is unknown until the value is among the loaded options (a
  `resolve(values)` once an app needs it).
- The form engine's texts through i18next directly (it uses the `I18nAdapter` of the tier-1 packages today).
- Choosing an option of `SelectField` and typing into `DateField` (not tested: Mantine's dropdowns in jsdom).
- Rich text: a `language` prop, conversion outside React, fewer locales in the bundle, a `blocks` prop, mentions back
  from HTML.
- Check in the browser: the header, the rich-text editor's look, the fields' popovers.
