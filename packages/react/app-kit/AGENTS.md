# app-kit

`@local/app-kit`: everything a React app with i18next, Zod and TanStack needs from this repository, without a UI
library: the root of the app with one theme (`AppRoot`, `createTheme()`), the building blocks of the cockpit's apps
(micro-apps), forms on `@local/ui-elements`, and the universal packages (data table, dialogs and toasts, file upload) in the
root's look and the app's texts. An app imports from here, not from the universal packages. It can be used beside any
UI library (Mantine, Ant Design, Fluent UI, none). The rules of the root's `AGENTS.md` apply.

## Conventions

The general rules (`packages/ai`, always copied along with this package). Read them before changing anything
here; they apply to this package:

@../../ai/instructions/common/general.md
@../../ai/instructions/common/typescript.md
@../../ai/instructions/frontend/general.md
@../../ai/instructions/frontend/css.md
@../../ai/instructions/frontend/i18n.md
@../../ai/instructions/frontend/react.md

This repository's rules for it (see the root's `AGENTS.md`):

- Tier 2 (for React apps): i18next (with MessageFormat 2, `i18next-mf2`), react-i18next, Zod, TanStack Router and
  TanStack Query as peers, all required. No UI library. It depends on the tier-1 packages (`cockpit`, `data-table`,
  `dialogs`, `toasts`, `upload-manager`, `ui-elements` (with the file upload and the date picker)), never the
  other way round.
- Its default look is the design language's (the values of its tokens in `createTheme()`); it reads no `--ui-*`
  token and defines no custom property.

## The theme

- `AppTheme` (`themes/api/theme.ts`): the design language's tokens, the names in camelCase (`--ui-color-accent` is
  `colorAccent`, `--ui-radius-sm` is `radiusSm`, `--ui-font-sans` is `fontSans`), all of them and nothing else. Each a
  CSS value. The packages' own font keys (`fontFamily`) get `fontSans`.
- `createTheme(theme?)`: the design language's values (`DEFAULT_THEME`, internal) with the given keys on top (an
  `undefined` key hides nothing), a new object each call.
- Set once: `AppRoot` takes its theme on the first render; a theme with other values later throws (compared by its
  values, so a new object with the same values is no change). What changes at run time (the accent, the color scheme)
  is a custom property the theme's values refer to (a UI library's, e.g. `var(--mantine-primary-color-filled)`, or the
  app's own), and `light-dark()`; never a new theme. So no package needs to change its look in place.
- The packages' themes are made from it (`themes/package-themes.ts`, `packageThemesOf`): each package's default with the
  app-kit package's values on top; the package's other keys (sizes, transitions, the dark toasts) stay its own. Derived
  values are CSS (`color-mix()` of the accent: the data table's selected rows, the file upload's drag-over), so they
  follow a live accent. A new key of a package's theme stays its default until it is mapped here.
- The app-kit package's own parts (the root, the page header, a record's page, the tabs, the link) have a stylesheet
  made from the theme (`themes/stylesheet.ts`: `var(--param-…)` placeholders, the theme's keys in kebab case,
  an unknown one throws), under `@scope ([data-app-kit-theme="<id>"]) to ([data-app-kit-theme])`: one look
  per root, a nested root its own. Rendered by `AppRoot` as React's `<style href precedence>` (hoisted, one per look).
- One look per theme's values (`app/look.ts`, `lookOf`): the packages' themes, the stylesheet and the packages' React
  components in that look (`createDataTableComponent`, `createFileUploadComponent`, the cockpit's
  `createAppFrameComponent` and `createStatusViewComponent`, each made when first used: their factories take the theme
  only when made). Two roots of the same theme share one. Outside a root, the default theme's look.

## The root

- `AppRoot({ theme?, i18n, name?, scheme?, savedFilters?, formErrorMessage?, tableDefaults?, children })`
  (`app/app-root.tsx`, its props `app/api/root.ts`): around the whole app. The app's i18next instance (as
  `I18nextProvider`, and its `I18nAdapter`, `i18nAdapterOf`, for every package), the look, and the providers of the
  packages: `UiElementsProvider` (the forms' theme and adapter), `DialogsProvider` (icons, the dialogs' theme),
  `ToastsProvider` (bottom end, medium, stacked). The internal provider of the core (`MicroAppProvider`, not exported)
  keeps the saved filters, the form's error message and the tables' defaults.
- Its element: `<div data-app-kit-theme data-scheme>` (`display: contents`: the page's layout reaches the app), the
  text's color, font and size for everything inside; `scheme` sets `color-scheme` (none: the page's). The dialogs and
  toasts mount inside it (their providers' mount points), so they have the root's look and inherit the custom
  properties the theme refers to.
- `name`: what the app-kit package remembers for the app in `localStorage` is under it (the frame's collapsed tree,
  `<name>:frame-collapsed`); none: nothing is remembered.
- The app's router (`RouterProvider`), TanStack Query and its services go inside or around it.

## Layout

- `src/main/core/`: what is copied from `@local/mantine-kit`'s `core/` (no UI library): `form-engine/` (the forms'
  state, the user-invalid rule, the bindings, Zod, the texts), `micro-app/` (the i18next adapter, `createMicroAppI18n`,
  the formatting, the app-kit package's texts `appKitResources`, the icons, the internal provider), `table-actions/`; `utils.ts`
  (`constant`, `withoutUndefined`).
- By area: `app/` (`AppRoot`, the look, the frame, the hash history, `AnchorLink`), `page/` (`PageHeader`,
  `RecordPage`, `Tabs`, `StatusView`; `api/` their types), `themes/`, `form/`, `table/`, `dialogs/`, `upload/`.
- The entries (`package.json`'s `exports`, each with a `source` condition first): `.` (`src/main/index.ts`), `./form`,
  `./table`, `./dialogs`, `./upload`, `./locales/*.json` (the form engine's MessageFormat 2 messages, the namespace
  `formValidation`). No stylesheet to import: the app-kit package's CSS comes with `AppRoot`.
- The universal packages: their builders, hooks and types re-exported as they are (`./table`: `@local/data-table/react`;
  `./dialogs`: the dialogs' and the toasts'; `./upload`: the file upload's); what needs the look and the texts as a
  component of the app-kit package (`DataTable`, `FileUpload`, `AppFrame`, `StatusView`).

## Texts

- `appKitResources` (`core/micro-app/texts.ts`): the i18next resources in English and German, which the app spreads
  into its instance's `resources`: the namespace `appKit` (`headerHome`, `tableOpen`, `tableEdit`, `tableDelete`,
  `recordOverview`, `recordEdit`, `recordDelete`) and the tier-1 packages' translations as they ship them (`cockpit`,
  `dataTable`, `datePicker`, `dialogs`, `fileUpload`, `uiElements`, `toasts`, `uploadManager`) and the form engine's
  (`formValidation`).
- `createMicroAppI18n`, `useTexts`, `i18nAdapterOf`, `useI18nAdapter`, `useFormat`: as in mantine-kit (see its
  `AGENTS.md`, "Texts" and "Formatting").

## Forms

- `useForm(schema, options)` (`./form`): the form engine of the core, as in mantine-kit (`labels`, `initial`,
  `submit`, `DialogForm`, `isDirty`, …). Its `form` props have `noValidate`.
- `field` has the bindings of the fields (`core/form-engine/bindings.ts`), nested like the schema: each a
  `FieldBinding` of `@local/ui-elements`, so the app uses forms' fields as they are: `<TextField bind={field.name} />`. No
  field components of app-kit's own: `./form` re-exports forms' fields and buttons (`TextField`, …, `RadioGroup`, `Button`,
  `MenuButton`) and their types, and `FieldBinding` (an app's own field takes one too).
- A binding: the value in its field's form (`''`, `null`, `false` or `[]` while empty; a `z.date()` a day's text), its
  `onChange` back into the schema's (empty is `undefined`, a day's text a `Date`), `onBlur`, `name` (the path),
  `label` (translated: `<labels>.<path>` in the app's namespace), `error` (only while visible), `required`, the
  schema's limits. Typed by the schema (`FieldBindingOf`): a string, an enum's value, a date `FieldBinding<string>`, a
  number `number | null`, a boolean `boolean`, a list a readonly array.
- `useForm` renders again on every change of a field (new bindings, the whole form): fine for the forms of business
  apps.
- The form decides when a message shows (the engine's user-invalid rule) and sets it as the binding's `error`, which
  the element shows at once. The element's own checks do not show: the form has `novalidate`, which the forms'
  elements respect; `required` only gives the label its `*`. The schema's limits are passed to the element (typing
  stops at `maxLength`). On an invalid submit the first invalid field takes the focus (the form's element of its name).
  A field that turns invalid while being edited shows nothing until the blur: no mark before the message.
- The look and the texts of the fields are the root's (its `UiElementsProvider`).
- The file upload as a field: `FileUpload` (`./upload`) with its own `bind` (`<FileUpload bind={field.attachments} />`,
  an array of strings: the uploaded files' results).
- A bad input (a running or failed upload, a number field's text that is no number) is the field's own, as no schema
  knows of it: `useForm` refuses a submit while a field of the form has one (`validity.badInput`), and reports it
  (`reportValidity()`), also with `novalidate`.

## Pages

- `AppFrame` (`app/app-frame.tsx`, its types `app/api/frame.ts`): the cockpit's app frame in the root's look, fed
  from TanStack Router, as in mantine-kit (modules, crumbs, Back and Forward, the tree prototype). The app's content is
  its `children`. Named for any app, not only a cockpit's micro-app. Its types are named apart from the cockpit's
  (`AppModule`, `ModuleLink`, `ModuleFolder`, `CrumbItem`, a route's `RouteCrumb`; the switcher takes the cockpit's
  `AppFrameLink`), so an app may import both.
- `PageHeader({ title, subtitle?, badges?, actions? })`: plain HTML (`header`, an `h2`), not selectable.
- `RecordPage<R>`: as in mantine-kit; its tabs are the app-kit package's `Tabs`, "Edit" and "Delete" the forms' `Button`
  (secondary, small), the fields a `dl`.
- `Tabs({ items, value, onChange, label?, children })` (`page/tabs.tsx`): the design language's tabs (`.ui-tabs`), the
  tab list of ARIA (one tab stop; Left and Right wrap; Home, End; the focus follows), the selected tab's content in
  its panel, only it mounted. Horizontal only, until a page needs more.
- `StatusView`: the cockpit's status view in the root's look and the app's texts.
- `AnchorLink`: a plain `<a>` in the accent (`app-kit__link`) as a link of TanStack Router (`createLink`).
- `mirrorInHash`, `pathFromHash`: as in mantine-kit.

## Tables, dialogs, upload

- `DataTable` (`./table`): the data table in the root's look, compact, `footer="auto"`, `showTotal`, 50 rows a page,
  then `AppRoot`'s `tableDefaults`, then the table's own props; in a `app-kit__table` (`display: contents`).
  `useTableActions()`, `useSavedTableFilters(table)`, `useFindSource`, `useQuerySource`: as in mantine-kit.
- `./dialogs`: the dialogs and toasts as they are (their look and texts are `AppRoot`'s), `useFlows()` as in
  mantine-kit.
- `FileUpload` (`./upload`): the file upload in the root's look.
- `UploadManager` (`./upload`, `upload/upload-manager.tsx`): `@local/upload-manager`'s element with the root's look
  (its components' themes, `themes`) and texts; props `service`, `heading`, `uploadPosition`, `uploadMode`, `fileTypes` (set when its entries change), `className`, `ref` (the
  element), set as the element's properties. One element class per look and i18next instance
  (`internal-upload-manager-<n>`; the class config takes both only when made). Its service's types re-exported.
- `useI18nAdapter()` keys the adapter by the i18next instance itself (react-i18next gives each component a wrapper of
  it, `__original`): one adapter per app.

## Tests and demo

- Tests (Vitest, jsdom; `src/test/`, `setup.ts` stubs what jsdom lacks: `matchMedia`, `ResizeObserver`, the popover
  API, the form association of `@local/ui-elements`): `themes/` (`createTheme`, the packages' themes, the stylesheet),
  `app/` (`AppRoot`: the look, one look per theme's values, the theme set once), `form/` (the engine, its bindings with
  plain inputs, forms' fields bound: values, labels, limits, the message on blur and on submit; texts and i18n),
  `page/` (`PageHeader`, `RecordPage`, `Tabs`, `StatusView`), `core/`, `table/`, `dialogs/`, `upload/`
  (`UploadManager`: its props, one class per look and i18next).
- `src/demo/`: `app-kit-demo.tsx` (the demo as a light DOM custom element, exported, not registered), `demo.tsx` (a small app
  on a memory router in a `AppRoot`: the frame; Overview with a live accent (the theme's values are the design language's
  tokens, `var(--ui-…, <default>)`, so the picker and the root page's settings change it by CSS); Projects, a data
  table; a project's `RecordPage` with a confirm flow and a tab "Files" (an `UploadManager` in a drawer over a made-up
  service); Sign-up, a form of the bound fields; People, a `StatusView`),
  `i18n.ts`, `demo.css`, `main.ts` + `index.html` (the element fills the window). The element takes the height its
  page gives it; on the root page (Internals › Kits › "UI") the content area's.
- `npm run dev`, `npm run build` (library mode, one file per entry), `npm run typecheck`, `npm test`,
  `npm run format`.

## Lock file

- No `package-lock.json` of its own: its `@local/*` dependencies are not on npm, so no lock can be resolved outside the
  repository; a copy gets its lock in the app's monorepo, with the packages it needs.

## Todo

- Rich text: an editor (BlockNote without Mantine, e.g. `@blocknote/ariakit`) on the root's theme.
- The docs site: app-kit's pages (later).
- Presets of `createTheme()` for UI libraries (e.g. Mantine's variables), when an app needs one.
- A message while typing for a single field (mantine-kit's `validateOn: 'change'`), when an app needs it.
