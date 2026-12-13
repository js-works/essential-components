# essential-components

The essential UI components as workspace packages, and one demo page for all of them. This repository is the master:
changes to the components happen here. For a customer project, the needed packages are copied from `packages/` into the
customer's monorepo, and the customer owns those copies (like shadcn/ui); nothing is published to npm.

## Working rules

- Design first: discuss changes step by step.
  - Do NOT implement anything until the user gives an explicit GO.
- Keep answers short: not longer than necessary to understand them. No long recaps or lists of what was done.
  One topic per step.
- When offering alternatives, number them, add small code examples, and always state which one is proposed and
  how confident that proposal is (e.g. a percentage).
- Prefer bullet lists over prose, in answers and in this file, wherever reasonable.
- The conversation may be German; the project's language is English (see the conventions).
- Never run `git commit` or `git push`.
  - The user does this personally.
  - This overrides any default attribution or commit guidance.
- Never read, list or scan anything outside this repository.
  - Only the user may explicitly grant an exception for a specific path.
- Add coding guidelines to the fitting `AGENTS.md` (or to `packages/ai/instructions/`, when they are project
  independent) whenever they result from our discussion, and tell the user.
- These working rules are for this repository only (the user's way of working); they are not copied with a package.
- Each package has its own `AGENTS.md`, with only its own rules and decisions. Its rules apply to changes in that
  package.
- The root's own demos have one each too: `demo/file-center/AGENTS.md`, `demo/board-manager/AGENTS.md`,
  `demo/user-manager/AGENTS.md`, `demo/time-tracker/AGENTS.md`, `demo/human-resources/AGENTS.md` (loaded when working there). Their details go there, not into this file; add behavior details decided for them there, in the same
  step as the code.

## Conventions

The general rules for code, CSS and texts: `packages/ai/instructions/` (see its `README.md`), project independent and
AI-agnostic: plain Markdown, no imports, no names of this repository.

- In `common/`, `frontend/` and `backend/`, one topic per file.
- The instruction files: `AGENTS.md` (every coding agent's), beside it a `CLAUDE.md` with only `@AGENTS.md` (Claude
  Code); the root, each package and each of the root's demos has the pair (see `packages/ai/README.md`, "Usage").
- Each `AGENTS.md` names only the files that fit it: a sentence that tells the agent to read them, then the imports by
  a relative path, bare (a package: `@../../ai/instructions/common/general.md`).
- `packages/ai` is always copied along with any package: one master, no copies per package.
- Not a workspace (no `package.json`).

Read these general rules before changing anything here; they apply to the whole repository:

@packages/ai/instructions/common/general.md
@packages/ai/instructions/common/typescript.md
@packages/ai/instructions/common/versioning.md
@packages/ai/instructions/frontend/general.md
@packages/ai/instructions/frontend/css.md
@packages/ai/instructions/frontend/i18n.md
@packages/ai/instructions/frontend/react.md
@packages/ai/instructions/frontend/custom-elements.md

The rules of this repository on top of them:

- A package is private and self-contained: `"private": true`, the name `@local/<name>`, never published to npm.
  - The customer copies the whole folder (and `packages/ai`) into its monorepo and owns the copy (like shadcn/ui).
  - It keeps its own tests, demo (`npm run dev` inside it) and `package-lock.json`.
  - License: MIT or the Unlicense.
- Two tiers of packages; each package's `AGENTS.md` states its own in one line (`xwiki-ui` is a tier-2 package for
  XWiki pages, see "Layout"):
  - Tier 1, framework-free where possible, for any customer's stack: `dialogs`, `toasts`, `data-table`,
    `cockpit` (with the login), `vdom`, `upload-manager`, `archive`, `ui-elements`. No UI library, no i18n library (an `I18nAdapter`), themes as JS objects:
    only their default themes; a theme on a UI library's variables belongs to that library's tier-2 package
    (Mantine's: `@local/mantine-kit/themes`). Expensive to build: only for packages that important.
  - Tier 2, opinionated, for apps built on Mantine: `mantine-kit`. Mantine and
    react-i18next (with i18next and `i18next-mf2`: MessageFormat 2 messages everywhere) and Zod as peers, TanStack Router where routing is involved, and TanStack Query where data is loaded (the tables' sources); their look from Mantine's
    theme and variables (`var(--mantine-…)`, never new custom properties of their own), their texts from an i18next
    namespace of their own.
  - Tier 2 for React apps without a UI library: `app-kit`. React, react-i18next (with i18next and `i18next-mf2`), Zod,
    TanStack Router and TanStack Query as peers; its look from one theme on the design language's tokens
    (`createTheme()`, set once), its texts from an i18next namespace of its own (`appKit`). It can be combined with any UI
    library (Mantine, Ant Design, Fluent UI, none).
  - A tier-2 package may depend on a tier-1 one, never the other way round.
- The default look follows the design language (`ui.css`, its `ui-*` values; see `demo/ui/` below); each package with
  a theme says so in one line of its `AGENTS.md`:
  - The default theme is the same in every package that has one, and is never changed in just one of them.
  - Radii: `2px` for controls (inputs, selects, menus), `5px` for buttons, larger surfaces a bit rounder (dialogs
    `6px`).
  - The `--ui-*` tokens are allowed ONLY in demos: never in a package's library code (`src/main/`), not even read with
    a fallback. The one exception: `ui-elements`, whose default theme's values are the design language's tokens (see its
    `AGENTS.md`).
- In the root's apps, a feature's flows and filters are named after its subject (`board-flows.tsx`,
  `board-filters.ts`, not `flows.tsx` in every feature).
- The import order (`common/typescript.md`): the repository's `npm run format` does it, the packages included (Biome's
  organize imports, the root's `biome.json`); a package's dprint leaves the order alone (`maintain`), so a copy outside
  keeps it, and sorts by hand.
- SonarQube for IDE does not analyze the repository (`sonarlint.analysisExcludesStandalone: "**/*"` in
  `.vscode/settings.json`): its rules contradict the conventions (S6759, `readonly` props) and cannot be switched off
  per project, `sonarlint.rules` only works in the user settings.

## Layout

- `packages/`: the components, npm workspaces (`"workspaces": ["packages/*/*"]`), each private and self-contained, so it
  can be copied as it is (the package's folder, with `packages/ai`), in folders by what an app needs to use it (2026-10-30, the
  user's decision, proposed at about 75%):
  - `universal/`: for any stack (tier 1): `cockpit`, `data-table`, `dialogs`, `ui-elements`, `toasts`, `upload-manager`, `vdom`, `archive`, `i18n`. Inside they
    may use Lit or React; a `/react` entry is an add-on.
  - `mantine/`: for Mantine apps with i18next and Zod (tier 2): `mantine-kit`.
  - `react/`: for React apps with i18next, Zod and TanStack, without a UI library (tier 2): `app-kit`.
  - `xwiki/`: for XWiki pages (tier 2, without a framework: custom elements built from the tier-1 packages):
    `xwiki-ui` (`@local/xwiki-ui`): XWiki's attachment manager (`<xwiki-attachment-manager>`,
    `createXWikiAttachmentManagerClass()`), the upload manager bound to XWiki's REST API. See its `AGENTS.md`.
  - `ai/`: no component: the AI-agnostic instructions (see "Conventions").
  - `docs/`: no component: the documentation site (`@local/docs`), which finds the packages next to it and combines
    their pages; optional in a copy (see its `AGENTS.md`).
  - A package that changes its kind moves to the other folder.
  - `data-table` (`@local/data-table`, 2026-10-10; the data navigator, `@local/data-navigator`, before: it was planned
    for npm): a data table: a custom element, and a React component (`/react`). Not "data grid": that means a
    spreadsheet (cell-by-cell editing, the ARIA `grid` role).
  - The file upload (`@local/ui-elements/file-upload`, its own folder of `ui-elements`): a file upload custom element, with a
    React wrapper.
  - `upload-manager` (`@local/upload-manager`, `createUploadManagerClass()`, `<upload-manager>`): the files of one
    place: a data table of them (search, filters, paging, download, delete) and a dropzone (the file upload) below it,
    over the app's `UploadService`; a custom element built from `data-table`, `ui-elements` (its file upload), `dialogs`, `toasts`
    and `archive` (the files download as a ZIP, a TAR.GZ or a GZ).
    See its `AGENTS.md`.
  - `i18n` (`@local/i18n`): an i18n library for apps (vanilla, web components, React; MessageFormat 2). See its
    `AGENTS.md`. The tier-1 packages do not use it: they take an `I18nAdapter`.
  - `archive` (`@local/archive`, `createZip()`, `createTar()`, `createGzip()`): a ZIP, a TAR (also gzipped) or a
    gzipped file, made in the browser without dependencies (the browser's `CompressionStream` compresses, the formats
    are ours). See its `AGENTS.md`.
  - The date picker (`@local/ui-elements/date-picker`, a folder of its own beside the date field of `ui-elements`,
    extractable as a package again): a date picker without a custom element, `createDatePicker()` rendering into any container's shadow root and to a string for server-side rendering (dates, weeks, months, quarters, years, times;
    one, several or a range), vanilla, rendered as HTML strings (no virtual DOM). The data table's date editor is
    this picker (its date range filter is the date field of `@local/ui-elements`). See its `AGENTS.md`
    (`packages/universal/ui-elements/src/main/components/date-field/date-picker/AGENTS.md`).
  - `ui-elements` (`@local/ui-elements`, the repository's UI elements; `TextFieldElement`, `TextareaFieldElement`, `EmailFieldElement`, `PasswordFieldElement`,
    `NumberFieldElement`,
    `ButtonElement`, `MenuButtonElement`, `SelectFieldElement`, `ComboFieldElement`, `AutocompleteFieldElement`, `DateFieldElement`,
    `CheckboxElement`, `SwitchElement`, `CheckboxGroupElement`,
    `RadioGroupElement`, `ContextMenuElement`, `FormLayoutElement`, `FormSectionElement`, `StatusViewElement`, `LoginElement`, `NavTreeElement`, `TopBarElement` and `CockpitElement` (after the cockpit's status view, login, nav tree, topbar and the cockpit itself), `TabsElement`, `TabElement`, `TabPanelElement`, `DataTableElement` (a data table without React, with `createDataTableController()`), the dialogs (`createDialogsController()`: a fork of `@local/dialogs` in this package's theme and texts, its buttons and checkbox this package's elements), the toasts (`createToastsController()`: a fork of `@local/toasts`, the same way), `UploadManagerElement` (a fork of `@local/upload-manager` on this package's data table, file upload, dialogs and toasts, with a copy of `@local/archive`), `UiElementsProviderElement`; `createUiElementsTheme()` of `/themes`): form-associated fields (the text,
    textarea, email, password and number fields, the button, the menu button and `createMenu()` (the behavior of a menu, public: the data table's menus) on its own menu, the choices on its own combo (the behavior of a select, combobox or autocomplete, internal), the date field on `date-picker`, the
    checkbox, the switch and the checkbox and radio groups), plain classes the app registers (or registered as `<ui-…>` by the entries
    `/all` and `/<element>`, e.g. `/text-field`); their `I18nAdapter` and theme only from the
    nearest provider element (`<ui-elements-provider>`), changed in place (by default the design language's `--ui-*`
    tokens, with their values as fallbacks); React components (`/react`: `TextField`, …, `Button`, inside a
    `UiElementsProvider`, also across portals) that register their own subclasses (`internal-text-field-<n>`). See its
    `AGENTS.md`.
  - `dialogs` (`@local/dialogs`) and `toasts` (`@local/toasts`): dialogs and toasts, a package each.
  - `vdom` (`@local/vdom`): a small virtual DOM (`h`, `render` with keyed children, `renderToString` for server-side
    rendering), no dependencies; no demo, its tests document it. See its `AGENTS.md`.
  - `cockpit` (`@local/cockpit`, `createCockpitClass()`; `app-cockpit` until 2026-10-11, the user's wish: the host
    chooses the tag; the root page registers `<app-cockpit>`): an admin panel shell for office mini-apps
    (micro-frontends): only a sidebar with the apps (search, recent, groups; from a few apps up to hundreds); the
    open app fills the rest. Lit in its shadow DOM (its own menus and native `<dialog>`s since 2026-10-08; Zag.js before), styled with the `ui-*` tokens. The root's demo page uses it.
  - The login screen: a Lit element of `cockpit` (`createLoginClass`); the root page shows it when signed out.
  - The status view (an empty list, no results, not found, no access, …; inline or as a screen in the login's layout):
    a Lit element of `cockpit` (`createStatusViewClass`).
  - `mantine-kit` (`@local/mantine-kit`): everything a Mantine app with i18next and Zod needs from this repository: the
    cockpit's micro-apps' building blocks (the header, the provider, the look, the scope, the hash history), forms
    (`useForm` with field components: `<TextField bind={form.field.name} />`), the Mantine theme
    (`createMantineTheme()`) and the universal packages' themes on Mantine's variables, the rich-text editor (BlockNote), and the universal packages in Mantine's look and the
    app's texts (`/table`, `/dialogs`, `/upload`): an app imports from it, not from the universal packages (except
    what it does not wrap: the locales of the file upload, the cockpit).
    Its UI-free part (`src/main/core/`) could be shared by another kit. Four root apps and the root's login are built
    on it; the Board Manager only for Mantine's theme and scope, the rich text and `mantineInputProps`. The goal: the
    apps on `@local/app-kit` wherever it can, `mantine-kit` shrinking. A demo (`npm run dev` inside it). See its `AGENTS.md`.
  - `app-kit` (`@local/app-kit`): what mantine-kit is, without Mantine: the root of an app with one theme (`AppRoot`,
    `createTheme()`), the app frame (`AppFrame`), forms (`useForm`, whose `field` has the bindings of `@local/ui-elements`'
    fields: `<TextField bind={field.name} />`), the page parts (`PageHeader`, `RecordPage`, `Tabs`, `StatusView`) and
    the universal packages in its look and the app's texts (`/table`, `/dialogs`, `/upload`, with the upload manager). The Board Manager is built on
    it (`AppRoot` inside its Mantine scope, a theme on Mantine's variables). A demo (`npm run dev` inside it; on the root page under Internals › Kits › "App kit"). See its `AGENTS.md`.
  - No package for what is only types or a shared file: their masters are in `packages/ai/instructions/`, copied
    verbatim into each package that needs them (TypeScript compares types by their shape, so the copies fit
    together): the i18n adapter's types (`frontend/i18n.md`), the design language (`frontend/design-language/`).
  - A package keeps its own tests, demo (`npm run dev` inside it) and `package-lock.json` (unused in the workspace,
    where the root lock file counts; it matters again in a standalone copy).
- The root is the demo page of all packages:
  - `index.html`: an `<app-cockpit>` (2026-10-03, `packages/universal/cockpit`) that fills the window: the demos are its
    mini-apps, in two sections (groups, 2026-10-07, the user's wish), each with folders (subgroups: collapsible, with a count, their apps indented along a guide line):
    - "Main" (2026-10-07; "Apps" before): the folders "Apps" with "Human Resources" (2026-10-08),
      "Time Tracker" (2026-10-06), "Board Manager", and "Administration" (gear icon) with "File Center" (2026-10-08;
      "Media Manager", then "Drive" for a few hours, before), "User Manager" (two folders since 2026-10-08, the user's
      wish: one folder "Applications" with all five before; in this order since 2026-10-08, the user's wish); the long names, also as their
      titles: short ones collided with their modules; two words each (2026-10-08, the user's rule: balanced in the menu,
      and a valid custom element name of its own, like `<board-manager>`),
      decided 2026-10-03.
    - "Internals": the folders by kind (so the topbar's two-pane menu shows them beside their demos): "Data"
      ("Data table", "File upload", "Upload manager" (`packages/universal/upload-manager/src/demo/upload-manager-demo.ts`), "Archive" (`packages/universal/archive/src/demo/archive-demo.ts`), "Date picker" (`packages/universal/ui-elements/src/demo/date-picker/date-picker-demo.ts`, also a tab of the UI elements demo), "UI elements" (`packages/universal/ui-elements/src/demo/ui-elements-demo.ts`)), "Overlays" ("Dialogs", "Toasts"), "Kits" ("Mantine kit"
      (`packages/mantine/mantine-kit/src/demo/mantine-kit-demo.tsx`: the micro-app's header, forms, rich text, the theme), "App kit" (`packages/react/app-kit/src/demo/app-kit-demo.tsx`: a small app on `@local/app-kit`)), "Shell" ("Cockpit" (`packages/universal/cockpit/src/demo/cockpit-demo.ts`: the app frame with a made-up router, its switcher, an own theme and an events log; the nav tree on its own; the status view; the system banner; the React components; the cockpit itself is this page)), "XWiki" ("XWiki UI", `packages/xwiki/xwiki-ui/src/demo/xwiki-ui-demo.ts`: XWiki's attachment manager with a made-up service). A folder
      "Planned" (placeholders of `demo/planned/planned-demo.ts`, `planned-demo`: what it will be, and that there is no
      demo yet, in a light gray box with rounded corners, `demo.css`) comes back when a component is planned; none now.
    - The apps of "Apps" are pinned (`placement: 'pinned'`, 2026-10-08, the user's wish; File Center and User Manager
      too for a few hours): entries of
      their own, first (the topbar's line; the top of the rail; the start page); the expanded sidebar and the search
      keep their folders. The folder "Administration" is pinned too (`placement` of a subgroup, 2026-10-08, the user's
      wish): in the topbar a dropdown after them, in the rail its flyout button. The topbar: Human Resources, Time
      Tracker, Board Manager, Administration ▾, then "Internals" ("Main" is gone there: all of it is pinned).
    - The cockpit's taskbar (`taskbar`, 2026-10-07): the opened apps below the open one, to switch and close.
    - No "Recent" section (`recentCount: 0`); the cockpit's `FEW` is 8 since 2026-10-07 (the sidebar of many apps); the groups are plain headings, not collapsible (`collapsibleGroups: 'never'`).
    - The folders of "Internals" have icons ("Apps" and "Administration" none since 2026-10-09, the user's wish), and the five apps of "Main" (2026-10-07; the icons of their own app frames); the apps of "Internals" have none.
    - History: one group "Essentials" with these as subgroups, shown one at a time by the cockpit's group select, and
      two made-up groups ("Human Resources", "Finance") to show a larger navigation: all removed.
      In the cockpit's footer the cockpit's navigation (one button, 2026-10-03: which one, one attribute `nav` (2026-10-04; its values `auto`, `side`, `top`, `top-switcher`, `bottom`; `top` the topbar of one line with the groups as two-pane menus since 2026-10-08, `top-compact` before, when `top` was a topbar of two lines, removed that day): automatic (the sidebar, the bottom bar in a narrow window; the page's default until 2026-10-08), sidebar, topbar (the page's default since 2026-10-08, the user's wish: `nav: 'top'` of `navigationSetting`), app switcher, or bottom bar,
      and its colors, dark or like the page; dark by default since 2026-10-08, the user's wish: `navigationSetting(…,
      { scheme: 'dark' })` in `demo/main.ts`; a stored choice counts; the cockpit's own demo keeps "Match page" ("Like the page" until 2026-10-08)), the settings in one "Settings" menu (`createSettingsMenu` of the cockpit, in `demo/main.ts`: the color scheme, the accent and the language (`en-US`/`de-DE`), each a submenu; remembered under `demo-page:theme` and `demo-page:language`): the accent color (one of Mantine's usual colors, indigo by default since 2026-10-07 (violet before; the cockpit's own demo keeps violet); it sets the cockpit's `theme` (2026-10-10; the cockpit read `--app-accent-color` before) and `--app-accent-color` on `<html>`, which `demo/demo.css` maps to the apps' `--board-manager-accent-color`, `--file-center-accent-color`, `--user-manager-accent-color`, `--time-tracker-accent-color`, `--human-resources-accent-color`, with the design language's accent as the fallback, so the cockpit and the apps have one color; the package demos' `ui-*` controls take it as `--ui-color-accent`, lighter in a dark scheme; the components inside them keep their default themes) and the page's kebab menu (a section "Prototypes", before "Reset demo", only on the root page (2026-10-09, `demo/main.ts`): "Tree navigation", a check item that makes every app's modules a tree beside its content, collapsible to a rail (`data-micro-app-frame-tree` on `<html>`, which `@local/mantine-kit`'s `MicroAppFrame` follows), off by default; "Filter drawer", a check item that switches every data
      table to the filter drawer, on by default since 2026-10-11 (the user's wish; off before), see the todo in `packages/universal/data-table/AGENTS.md`; the color scheme of the settings menu: Light (the default), System, Dark; from
      `packages/universal/cockpit/src/demo/footer.ts`, with a made-up menu), which change `<html>` (`lang`, `data-scheme`) for every
      demo.
    - Signing out (2026-10-03; the user menu's "Sign out") shows the login screen (`<app-login>`, the cockpit's `createLoginClass`; its subtitle "Welcome to Acme Corporate", 2026-10-07) in place of
      the cockpit (`hidden`), animated (2026-10-04): the cockpit fades out (250 ms), then the login screen fades in (350 ms;
      `demo/demo.css`; none with reduced motion): the cockpit's demo login (`loginDemo()` of
      `packages/universal/cockpit/src/demo/login.ts`, its behavior there), signed out remembered under `demo-page:signed-in`.
      Its content is the root's own (`demo/login/`, `content: mantineContent`): Mantine's inputs and buttons (the submit button and the provider buttons are the element's: `useSubmitButton()` sets its label and spinner) rendered by
      React into `<app-login>` (a fragment, so they are its slotted children; the element is the Mantine scope,
      `.login-mantine`, the look of `createLook` with the page's accent), the checks by the kit's forms (`useForm` and its field components of `@local/mantine-kit/form`: Zod, an invalid
      field's message as the floating popover, `FieldError`), no suggestions of the browser in its inputs
      (`autoComplete="off"`: a demo), the texts
      in English and German by an i18next instance of its own (MessageFormat 2, the kit's form messages, `@local/mantine-kit/locales/`, too; the page's
      language), read through a typed hook (`useText()`, not react-i18next's `t`: the Board Manager types i18next's
      resources globally).
    - The URL hash: the app's id first, then one segment per level of tabs inside it: `#file-upload/react`,
      `#dialogs/react-i18n`, `#board-manager/boards/b1`. No hash: Human Resources (the cockpit's `defaultItem`, 2026-10-08, the user's wish; the start page for a few hours that day, Human Resources before, the Board Manager since 2026-10-03 before that). The cockpit's start page (the attribute `start-page`, set by the footer's "Navigation" menu, "Start page": On by default, Off switchable; 2026-10-08, the user's wish: the title, the filter, the apps as cards by folder) shows when every app is closed, and by the logo.
      - The browser's Back and Forward (2026-10-07, the user's wish; before, the apps only replaced the hash): opening a
        cockpit app is a new history entry (`routeByHash()` of the cockpit, which itself never touches the URL), and so is every new page inside the root's five
        apps (`mirrorInHash` of `@local/mantine-kit` since 2026-10-17; `app/hash-history.ts`, the same file in each, before). Their memory routers follow the
        browser's Back and Forward, and their own Back and Forward buttons move the browser too (unless another app was
        used in between: then they replace the entry). The package demos' tabs (`ui.ts`) still only replace the hash.
  - `demo/main.ts`: creates the cockpit (`createCockpitClass` with the theme, the i18n adapter and the storage key; its data as the element's properties: `headline` "Back Office", `subheadline` "Acme Corporate" (2026-10-03; "App Center" without a subtitle before), with the search, a made-up
    signed-in user) with
    the demos. Each is loaded when it is opened
    the first time (`load`: a dynamic `import()` by a relative path, e.g. `../packages/universal/ui-elements/src/demo/file-upload/file-upload-demo.js`)
    and registered then (`data-table-demo`, `file-upload-demo`, `upload-manager-demo`, `archive-demo`, `date-picker-demo` (the date picker's demo of `ui-elements`), `ui-elements-demo`, `dialogs-demo`, `toasts-demo`, `app-kit-demo`; the root's own `file-center-demo`,
    `board-manager-demo`, `user-manager-demo`, `time-tracker-demo` and `human-resources-demo`). Each demo element is a light DOM custom element of its package (see "Demo element" in
    the package's `AGENTS.md`), exported and not registered.
  - `demo/file-center/`: the "File Center" app (2026-10-08; the "Media Manager", `demo/media-manager/`, before), a demo of the
    root (not of a package): a small file manager (storages, folders and files: a folder tree, a data table per
    folder, dialogs and toasts, a file upload in a drawer; the modules Overview, Files, Recent, Favorites, Trash), in
    the Board Manager's look (Mantine). Built in the Board Manager's target structure (domain, `infra/in-memory/`,
    a service per feature, TanStack Query). Details: `demo/file-center/AGENTS.md`.
  - The root's apps (File Center, Board Manager, User Manager, Time Tracker, Human Resources) work standalone and embedded (e.g. in the cockpit):
    no greetings like "Welcome" on their start pages, and no "Home" (2026-10-03): the start page is "Main" (the Board Manager's is "Overview" since 2026-10-04, the User Manager's since 2026-10-08, the user's wishes) (German
    "Hauptseite"): its title, its menu entry. The breadcrumb starts with a house icon and the label "Home" (2026-10-04, the
    user's wish; the icon only, labeled "Overview", before): a link to the start page; on the start page itself the same, not clickable (the current page); the app icon in the app frame is only an
    icon, not a link (2026-10-04; a link to the start page before).
  - `demo/user-manager/`: the "User Manager" app, a demo of the root: users, groups, roles and grants (who has which
    role where, on a scope tree, inherited downwards; allow only), with a check of access that says why. The Board
    Manager's look, the File Center's architecture. Details: `demo/user-manager/AGENTS.md`.
  - `demo/human-resources/`: the "Human Resources" app (2026-10-08), a demo of the root: employees (job, salary
    history, documents), departments with an org chart, recruiting (openings, a pipeline board, the hire), onboarding
    and offboarding checklists. The Board Manager's look and UX, the Time Tracker's architecture; no leave or time (the
    Time Tracker has them). Details: `demo/human-resources/AGENTS.md`.
  - `demo/time-tracker/`: the "Time Tracker" app (2026-10-06), a demo of the root: the clock (clock in and out, breaks),
    timesheets with corrections, leave requests and their approval, sick calls with the doctor's note, a team calendar
    of who is off when, and the employees; a role switch (employee or team lead). The Board Manager's look (also its
    full-height layout) and texts (i18next, en/de), the User Manager's architecture; data tables, dialogs and toasts,
    the kit's forms and the file upload. Details: `demo/time-tracker/AGENTS.md`.
  - `demo/board-manager/`: the "Board Manager" app, a demo of the root (a small app, not a product): boards and
    committees, their meetings, agendas, minutes and documents, with Mantine, TanStack Router, Zustand and all three
    packages; also as a `<board-manager>` element for a host page (`npm run build:board-manager`). Details:
    `demo/board-manager/AGENTS.md`.
  - `demo/demo.css`: (2026-10-04: the apps' own text size, `--board-manager-font-size` and the like, the same `14px` as the cockpit's `theme.fontSize` in `demo/main.ts`: one text size for the shell and the apps; it read the cockpit's `--app-cockpit-font-size` until 2026-10-10) only what is specific to this page: the cockpit fills the window (`100dvh`). (Its frame is not
    selectable, by the cockpit's own CSS; inside the demos, selecting stays as their packages have it.)
  - `demo/ui/`: the design language (`ui.css`), like each package's demo (the tabs' script, `ui.ts`, is each tabbed
    demo's own, in its folder: none in the root). The master is
    `packages/ai/instructions/frontend/design-language/design-language.css` (its rules in `design-language.md` beside
    the folder, its demo `demo.html` in it: every class and token on one page, opened from the file system). A demo's
    `ui.css` has only the parts of the master that demo really uses (the root's: what every demo on the page uses, as
    it shows the package demos without their own `ui.css`); a change of the master is taken when a demo needs
    it (no sync script). Read the header of the master before changing it.
    - Its `ui-*` tokens are the default look: the packages' default themes follow them, and a change of a token is
      made in the packages' defaults too. The radius: `--ui-radius-sm: 2px` for controls (inputs, selects, menus);
      the data table's `radius` is `2px`, the file upload's small parts `2px` (its thumbnails and tooltip), its preview dialog `6px`.
      Buttons: `--ui-radius-md: 5px`; the data table's `buttonRadius`, the file upload's `buttonBorderRadius`
      and the dialogs' `actionRadius` (dialog buttons) are `5px`. The default theme (the `ui-*` values) is the same in every
      package that has it, and MUST NOT be changed in just one of them (2026-10-04, the user's rule: the data table
      had `2px` buttons and other values for a while, put back). Larger surfaces are a bit rounder: the file
      upload's frame `4px`, dialogs `6px` (`--ui-radius-lg`), toasts `5px`. (2026-10-04: the tokens were `--ui-radius` and
      `--ui-button-radius`; `--ui-popup-padding` is gone, a plain `3px` in the select picker.)
- `old-demos/<version>/`: frozen, compiled demo pages of older versions (relative base `./`, so they work under any
  path). Never edit them.
  - `npm run freeze-demo` builds the current demo into `old-demos/<version of the root package.json>/` (it refuses an
    existing folder and a `-SNAPSHOT` version). It is step 1 of a release (`common/versioning.md`): the version
    without `-SNAPSHOT`, freeze, the commit `Release v<version>` with its tag, then the next version with
    `-SNAPSHOT`.
  - The deploy workflow copies `old-demos/` into `dist/`: https://js-works.github.io/essential-components/old-demos/0.0.0/
- `vite.routes.ts` (2026-10-18): TanStack Router's plugin for the apps with file-based routes (each app's `routes/`,
  its tree generated into `.generated/route-tree.ts` of the app, not checked in, both set in the app's `tsr.config.json`, which `npm run routes`
  reads too), used by both Vite configs. Only its generator (`tanstackRouterGenerator`): the full plugin's HMR code in
  the route files patches the page's last router (`window.__TSR_ROUTER__`), another app's in the cockpit, so the Board
  Manager showed the previously opened app's layout. Open: each generated tree declares its
  routes globally (`FileRoutesByPath`), so two apps with file routes in the root's `tsc` program may conflict; to be
  checked with the second app.
- `vite.config.ts`: `resolve.dedupe` makes all demos use one React, even where a package pins its own version (e.g.
  `dialogs`, which gets a nested one in its `node_modules`).
- The apps import the packages by name (2026-10-15, the user's choice, about 70%; relative paths into `packages/*/src/`
  before): `@local/data-table/react`, `@local/dialogs/react`, … The packages' `exports` have a `source` condition
  (their files in `src/`) before `dist/`; `vite.config.ts` and `vite.board-manager.config.ts` resolve it
  (`resolve.conditions: ['source', ...defaultClientConditions]`), `tsconfig.json` too (`customConditions`). So no
  package needs a build for the demo. The package demos (`packages/*/*/demo/…`, their `i18n.js` too) stay relative: they are no
  entries.
- `tsconfig.json` (`resolveJsonModule`: the root login's import of the kit's `locales/*.json`): `tsc` also checks the imported demo files, so the compiler options are the loosest common set: like
  `data-table`/`file-upload`, but with `experimentalDecorators`, `ES2025`/`ESNext`, and without
  `noUncheckedIndexedAccess` and `noImplicitOverride` (the `dialogs` and `toasts` code is not written for them; each package still
  checks its own code strictly). It excludes the apps' `app/router-types.ts`: each of the five apps has a
  `tsconfig.json` of its own (`"exclude": []`) that registers its TanStack router (`Register`), so its links and params
  are type-checked; `npm run typecheck` runs the root's check, then each app's (2026-10-17, the user's choice: a
  registration is global, one per TypeScript program).

- `.github/workflows/deploy-demo.yml`: on every push to `main` (and by hand), on Node 26 (the date picker needs Temporal), runs `npm ci`, the tests of
  `data-table`, `vdom`, `upload-manager`, `archive`, `xwiki-ui`, `ui-elements`, `dialogs`, `toasts` (these three without their browser-mode projects, which need Chromium) and `app-kit`, builds the page
  (`build:pages`) and publishes it on GitHub Pages: https://js-works.github.io/essential-components/
  - The repository needs "Settings → Pages → Build and deployment → Source: GitHub Actions".
  - Workflows only run from the root: the one inside `packages/universal/data-table/.github/` does nothing here (it is kept for
    a standalone copy).

## Stack

- TypeScript (strict), Vite, npm workspaces. The root has dev dependencies (`vite`, `typescript`,
  `@vitejs/plugin-react`, `react`, `react-dom`, their types, `dprint`, `@biomejs/biome` (only its organize imports, 2026-10-17); for the board manager `@mantine/core`,
  `@mantine/hooks`, `react-router` (no longer imported since 2026-10-17: to be removed)) and `@tanstack/react-router` (the
  apps' routing, 2026-10-17) with `@tanstack/router-plugin` (its file-based routes, 2026-10-18, pinned to `1.168.42`, the
  version for the router's `1.170.41`; so far the Board Manager only, `vite.routes.ts`) and `@tanstack/router-cli`
  (`tsr generate`, `npm run routes`, before every typecheck; pinned to `1.167.40`, the plugin's generator), and `zustand`, `react-icons` (the board manager's icons: its Tabler set, `tb`),
  `@mantine/dates` with `dayjs` (pinned to the versions the workspace has from `dialogs`: `9.5.1`, `1.11.23`),
  `i18next` (the board manager's translations) with `i18next-mf2` (its MessageFormat 2 messages, all apps'), `zod` (the schemas of the apps' forms),
  `@tanstack/react-query` (the reads and changes of the board manager, the file center and the user manager).
  `@mantine/form` was removed (2026-10-02): the apps' forms use `@local/mantine-kit/form`.
- No overscroll (2026-10-08, the user's wish): see `packages/ai/instructions/frontend/css.md`; the root's apps follow it too.
- Tables in the root's apps: 50 rows a page by default (2026-10-08, the user's wish; 10 or 25 before, set per table):
  the default of each app's `DataTable` wrapper (`defaultPageSize={50}` before the table's own props), and no table sets its
  own, except the two of the Board Manager's meeting page that show everything on one page (the agenda: 50, its
  sections: 100). The package's own default stays 25.
- No `useMemo` around a table's `columns`, `actions` or `source` in the root's apps (2026-10-14, the user's rule: more
  work in a package, no boilerplate in the apps): the data table takes new ones on every render (see "No `useMemo`
  needed" in `packages/universal/data-table/AGENTS.md`). `useMemo` stays only for real computations (e.g. a list of options
  from the data, the Board Manager's sections draft).
- Names of table components in the root's apps (2026-10-15, the user's decision): the singular stem, like every other
  name of the concept (`MemberTable` with `MemberRow`, `MemberForm`; an English compound: "member table"), not the
  plural (`MembersTable`). Rolled out the same day: `MeetingTable`, `PersonTable`, `MembershipTable`,
  `DocumentTable` (Board Manager, Human Resources), `GrantTable`, `CandidateTable`.
- The structure of a table in the root's apps (2026-10-15, the user's wishes, step by step on the Board Manager's
  members table, then rolled out to all five apps; target rewritten the same day):
  - A table is a component of its own file (`features/<x>/components/<name>-table.tsx`, `<Name>Table`), also when it
    is the whole page (2026-10-17, the user's choice, proposed at about 60%; a module's list was its page before, e.g.
    `UsersPage`): the page only renders it (`function BoardsPage() { return <BoardTable />; }`, the User Manager's with
    its `PageHeader` around it). Moved the same day: `BoardTable`, `OrganizationTable` (Board Manager), `RecentTable`,
    `FavoriteTable`, `TrashTable` (File Center, in a `components/` of their feature), `EmployeeTable`, `OpeningTable`,
    `ChecklistTable` (Human Resources), `EmployeeTable` (Time Tracker), `UserTable`, `GroupTable`, `RoleTable`,
    `PermissionTable` (User Manager).
  - The shape of a table's file (one component; its columns a hook `useColumns()`; the source, the filters and the
    actions in the component; headers from `labels`; the app's `tableDefaults`): see "A table in an app" in
    `packages/mantine/mantine-kit/AGENTS.md`, the rules of using the kit. Every table of the five apps has it; a
    part kept as a hook of its own: the agenda's source, the sections drawer's actions (Board Manager), the leave
    table's actions (Time Tracker). Each app's shared table settings are its `tableDefaults` (`TABLE_DEFAULTS` beside
    its `MicroApp`). The sort keys are the domain's (`BOARD_MEMBER_SORT_KEYS`), the table's query the domain's criteria
    (`criteriaOf<C>('text')`); a filter whose key is not its column's has a label of its own (`{ label, filter }`).
  - What the actions do lives outside the component, in flows. The target (2026-10-15, the user's decisions, worked out
    on the Board Manager's `MemberTable`, the rollout to the other tables later):
    - One hook per flow, a use case each (separation of concerns): `useAddMemberFlow(boardId)` gives the function the action calls (`features/<x>/flows/use…Flow.tsx`). A
      hook: it takes the dialogs, toasts and `t` itself.
    - Early returns: `const result = await dialogs.form(…); if (result.canceled) { return; }`.
    - A flow does not know a table: the table follows the data itself (its queries through TanStack Query: a flow calls `changed()`, the
      tables reload; the Board Manager's `useReloadOnChange(tableCtrl)`, a subscription to its store, until 2026-10-16),
      so a flow can be used
      anywhere (a button on an overview).
    - The table's controller is `tableCtrl` (`nav` before, from the package's old name, the data navigator).
    - No comments in a table's file that do not help (2026-10-17, the user's wish; 2026-10-16 only above `useColumns`,
      `useFilters`, `useActions` and a table's `const columns`, `const filters`): none above the table component (what
      the table is), none that repeat a name, none with history (the code rule). Only what the code does not show
      stays: why (a column without data, a value fixed with `useState`), an order, the meaning of a field. What a table
      does that is not obvious goes into the app's `AGENTS.md`. Applied to every table of the five apps the same day.
    - Explicit types, not the data table's `defineColumns`, `defineFilters`, `defineActions` (2026-10-15, the user's
      wish: they were not the best idea): `useColumns(): TableColumns<Row>`, `useFilters(): TableFilters`,
      `useActions(…): TableActions<Row>` (the list types of the data table, 2026-10-15).
    - Rolled out to every table of the five apps (2026-10-15/16). The other four apps' flow hooks per subject
      (`useEmployeeFlows()` …) were split, one hook per use case, in the features' `flows.tsx`; the File Center's
      `useEntryActions` became `entry-flows.tsx`. Tables there follow the data by their queries (`changed()`).
  - A filter of a domain concept lives in the feature that owns it (`features/<x>/<subject>-filters.ts`, through its `index.ts`
    where the app has that rule), however many tables use it; generic ones (`textFilter()`, `dateRangeFilter()`) stay
    inline. A filter that needs texts or data is a function of them (`roleFilter(t)`, `boardFilter(boards)`), not a
    hook: it is called inside `filtersOf`.
- The standard actions of a table in the root's apps (2026-10-14, the user's choice of three, proposed at about 70%):
  builders of `useTableActions()` of `@local/mantine-kit/table` (2026-10-17; `<app>/shared/ui/table-actions.ts` before, plain functions since 2026-10-15, the user's wish: the hook
  `useTableActions()` before, only for `t`; their texts from `translate()` when called: `newAction(label, onClick)`,
  `openAction(onClick)`, `editAction(onClick)`, `deleteAction(onClick)`, each with a few options: `key`, `label`, `tip`,
  `show`, `default`, `contextMenu`, `visible`; a `label` replaces the standard tip, 2026-10-15), in the app's look and
  texts; an `onClick` may return a promise (no `void`). The other actions use the data table's builders
  (2026-10-15, the user's choice: `generalAction(key, onClick, fields)`, `singleRowAction`, `multiRowAction`,
  `groupAction` of `@local/data-table/react`, on which the standard ones are built); menus stay plain objects. The
  lists without a type annotation (2026-10-15, the user's wish): `defineColumns<Row>([…])`, `defineActions<Row>([…])`,
  `defineFilters({…})` of the data table (a single column, e.g. one shared by two tables, keeps its `TableColumn<Row>`). The same
  file in each of the five apps (a change goes into all five), except the texts (i18n or English) and the Board
  Manager's look (Edit with its label, Delete not red, as before).
- Saved filters in the root's apps (2026-10-11, the user's wish; the data table's `savedFilters`): only in the main
  tables of the modules with at least two filters, never on a record's page (e.g. a meeting's documents, a board's
  meetings), nor in Trash. Board Manager: Boards, Meetings, Members, Organizations; File Center: Files, Recent,
  Favorites; Human Resources: Employees, Recruiting, Checklists; Time Tracker: Employees, Leave (the team's tab); User
  Manager: Users, Access. Each with 2 or 3 made-up colleagues' shared filters (first in the list, not removable; date
  ranges relative to today) and the user's own, with sharing (one user here: own shared ones are only marked).
  - Data like any other (2026-10-17, the user's choice, proposed at about 60%; before, the colleagues' filters were in
    the table components, and each table chose its `localStorage` key): the domain's `SavedFilterRepository` (`list`,
    `save`, `remove`, `setShared` by the table's name, e.g. `boards`, `team-leave`; `domain/saved-filter.ts`), the
    in-memory one (`infra/in-memory/saved-filter-repository.ts`: the others' filters given to it, the user's own per
    browser in `localStorage` under `<app>:saved-filters:<table>`, the keys of before), and `useSavedTableFilters(table)` of
    `@local/mantine-kit/table` (2026-10-17; `useSavedFilters(table)` of `shared/ui/saved-filters.ts` before), the data table's `useSavedFilters(store, table)` over the app's repository (over
    TanStack Query in the app for a few hours the same day), the repository given by the app (`MicroAppProvider`'s `savedFilters`). These
    three files are the same in each of the five apps (a change goes into all five); the colleagues' filters are each
    app's (`infra/in-memory/saved-filter-seed.ts`). A table only calls `useSavedFilters('boards')`.
- The toolbar of a table in the root's apps (2026-10-09, the user's wish): one action in the accent
  (`variant: 'primary'`), normally the "New …" or "Add …" one, else the main one (an upload, "Report sick"); the
  others secondary (a danger one stays danger; File Center's Files: `tertiary`, ghost buttons, 2026-10-11, the user's
  wish). Every "New …" and "Add …" action has the plus icon (`appIcons.add`,
  Tabler's `TbPlus`), not a specific one (a user plus, a folder plus).
- The vertical position of the dialogs (2026-10-08, the user's wish; `packages/universal/dialogs/src/main/dialogs/
  element/styles.ts`): every centered dialog (not a drawer, not maximized) sits a bit above the middle, the free
  space split 40/60 above and below it, never closer than 2em to the top, and never past the bottom (its
  `max-height`). CSS only: the top edge at `50dvh`, then `translate: 0 max(calc(2em - 50dvh), calc(-40% - 10dvh))`
  (a percentage of `translate` is the dialog's own height). Before: most dialogs at a top anchor (12dvh; a tall one
  ran past the bottom), forms and wide ones exactly centered. A note added to a form (a failed save) moves it up by
  40% of the note's height. The `translate` makes the dialog the containing block of fixed popups inside it (a date picker's
  calendar, a select's list, `floatingStrategy: 'fixed'`), so the open dialog does not clip (2026-10-10, `overflow:
  visible`; `hidden` before, which cut off the calendar in the Board Manager's "Edit meeting"): its body scrolls.
- Browsers (2026-10-03): see `packages/ai/instructions/frontend/general.md`; the root's and the Board Manager's Vite configs build
  the same way (`es2024` for the JavaScript, `esnext` for the CSS, since 2026-10-16; `esnext` for both before). The default target lowered `light-dark()` into variables that follow the page's color scheme, not
  the element's `color-scheme`: on the published page the cockpit's dark sidebar and menus got light colors.
- `.npmrc` (the root one counts in a workspace; npm ignores those of the packages): `ignore-scripts=true`,
  `min-release-age=7`.
  - The first workspace install (2026-09-26) was run once with `--min-release-age=5`, because `antd@6.6.5` (a dev
    dependency of `data-table`) was only six days old.
- `.editorconfig` and dprint (`dprint.json`), line width 120, single quotes; the imports by Biome (`biome.json`); both
  skip the generated `.generated/` folders (gitignored, hidden in VSCodium by `.vscode/settings.json`). The root's dprint excludes `packages/`: each
  package keeps its own formatting (`dialogs` and `toasts` use double quotes and no dprint), so run a package's formatter inside it.

## Commands

- `npm install`: all packages (one `node_modules` at the root, nested ones only where versions differ).
- `npm run dev`: the demo page of all packages. `npm run dev -w @local/ui-elements` (etc.): the demo of one package.
- `npm run build`: typecheck + build the demo page into `dist/`.
- `npm run build:pages`: the same for GitHub Pages (`vite build --mode pages`, base `/essential-components/`).
- `npm run build:board-manager`: the `<board-manager>` element as one module into `dist-board-manager/`.
- `npm run typecheck`: first `npm run routes` (the apps' route trees, `tsr generate`), then `tsc` for the root and each app.
- `npm run docs`: the documentation site on its dev server (http://localhost:4321/essential-components/docs/);
  `build:pages` builds it into `dist/docs/`, published with the demo: https://js-works.github.io/essential-components/docs/
  (`packages/docs`, see its `AGENTS.md`).
- `npm run format`: Biome's organize imports (`biome check --write`; its formatter and linter off, `biome.json`), then
  dprint. `npm run format:check`: both checks. Biome only sorts and groups the imports (see
  `packages/ai/instructions/common/typescript.md`); dprint formats and leaves the imports' order and their names' order to it
  (`module.sortImportDeclarations`, `importDeclaration.sortNamedImports`, `exportDeclaration.sortNamedExports`,
  `module.sortExportDeclarations` since 2026-10-17: `maintain`). Biome covers the packages too (2026-10-17, the user's wish; their own dprint configs got the same
  three `maintain`), the root's dprint does not (each package runs its own). (2026-10-17, the user's choice of Biome over ESLint with
  `simple-import-sort`, proposed at about 60%: one dependency with no transitive ones, and the linter question stays
  open; our own script `scripts/import-spacing.mjs` for a few hours before.)
- The tests run inside a package (`npm test -w @local/ui-elements`, …).

## TODO

- The vanilla data table of `@local/ui-elements` (`DataTableElement`, `createDataTableController()`; see "The data
  table" in that package's `AGENTS.md`): used only by that package's upload manager, its tests and its demo so far. Open: its React component, then
  the apps, `@local/app-kit` and `@local/upload-manager` on it in place of `@local/data-table`.
- High priority: providers for the React components of `data-table`, the file upload and `upload-manager` (its
  `/react` entry still to come), like `@local/ui-elements`' `UiElementsProvider` (`theme`, `i18n`, nested, changed in place), in
  place of their factories (`createDataTableComponent({ theme, useI18n })`, …). Then `@local/app-kit` (and `mantine-kit`)
  only put the providers into their root and re-export the packages' own components: no wrappers of their own
  (`DataTable`, `FileUpload`, `UploadManager`).
- The micro-apps (`@local/mantine-kit`'s building blocks): open are the contract with the cockpit (the signed-in user
  and the permissions, deep links between micro-apps), and the ready micro-apps as packages.
- A demo example of `MicroAppFrame`'s switcher (the title as a switcher; `@local/mantine-kit`'s header is the cockpit's
  app frame since 2026-10-28, the user's wish, in all five apps).
- Decide about the name `TFunction` (2026-10-15, the user's wish; later): i18next's type of its `t`, which the apps'
  translation function has (the Board Manager's `Translate = ReturnType<typeof useTranslate>`, a
  `TFunction<'app', undefined>`). It is no name of ours (none of our files mentions it), but it shows on hover and in
  errors. Open: whether the apps keep their own name for it (`Translate`), name it more plainly (e.g.
  `TranslateFunction`), or use i18next's directly.
- Review the dialogs' `attempt.askDiscard()` (2026-10-09, later): the shortcut for the discard question
  (`ask()` with the library's texts, critical, title "Unsaved changes"). Open: is it the right name
  (alternatives: `confirmDiscard()`, `guardUnsaved()`); whether a second shortcut is worth it (e.g. Save / Discard / Keep
  editing, now `ask()` with `choices`).

- The arrow of the validation popover (`FieldError` of the Board Manager, the Time Tracker and the User Manager,
  2026-10-06, the user's idea; later): as high as the message when it has several lines, CSS only. The open popover a
  grid (`auto 1fr`), its `::before` stretched to the text's height (`margin-block: 0.15em`, so one line stays as now),
  drawn by two mask layers: the head as now, pinned to the top (`1.05em`), and the shaft a `linear-gradient` line
  (`0.11em` wide) down the rest. Not the whole arrow scaled up: its width cannot follow its stretched height in CSS
  (scaling it would need a line of script in `FieldError`, measuring the lines). The upload's error badge
  (`::part(error)`, inline) keeps the short arrow.
- The look of the data table (the user does not like it yet; details in its `AGENTS.md`, "Todo (later)").
- Maybe rename the file upload to file uploader (2026-10-06, the user's idea; not decided): `@local/file-uploader`,
  `<file-uploader>`, stressing that the component does the uploading (queue, the app's `upload` per file, progress,
  cancel, retry, statuses, results), not only the choosing. Keeping "file upload" is fine too (the common name for this scope: Ant Design's `Upload`, FilePond). If done: the
  package and folder, the element (`createFileUploadClass`), the React wrapper, the CSS custom properties, the i18n
  namespace, the demos, the Board Manager and the File Center (their upload drawers) and the docs.
- Discuss the CSS rules in more detail (2026-10-07, the user's wish; later): BEM for CSS without shadow DOM and
  without CSS modules is the rule, the details are open (block names, prefixes per package and app, how far it goes
  in the root's apps, which still style Mantine's classes under their root class, e.g. `.board-manager
  .mantine-InputWrapper-error`). Cause: the dialogs' React demo CSS (`packages/universal/dialogs/src/demo/react.css`) was
  global, and its error badge of Mantine's `TextInput` (red, with a warning triangle and a nose) appeared in the
  Board Manager's validation popovers once "Dialogs + Toasts" had been opened. Fixed 2026-10-07: its rules are
  scoped to the block `dialogs-react-demo-fields`, the wrapper of the dialog's fields (`display: contents`).
- The dialogs: a Reset button for forms (2026-10-08, the user's wish; later, apart from the own
  buttons): a built-in role `reset` (`buttons: { reset: 'Reset' }`, forms only, shown only when given; the dialog
  stays open, the form is reset natively, the note removed). Needs the kit's forms to follow the form's `reset` event
  (controlled components ignore a native reset).
- The dialogs: a submit from the content as Confirm (2026-10-08, dropped for now: no app needs it). For
  dialogs where one click decides ("Choose a template", "Open recent" with a double click, an action sheet): a submit
  of the dialog's form from its content (`<button type="submit" name value>`, `form.requestSubmit()`) would count like
  Confirm, with the submitter's `name`/`value` in the data. Today the adapters swallow it (`preventDefault()`). Two
  guards needed: the library's own `requestSubmit()` on Confirm must not count, and in critical forms only a submit
  with an explicit submitter (no Enter).
