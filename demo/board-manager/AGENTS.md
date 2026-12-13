# Board Manager

The "Board Manager" tab of the root's demo page: a demo of the root (a small app, not a product): boards and
committees, their meetings, agendas, minutes and documents. TanStack Router, Zustand, the building blocks of
`@local/app-kit` (Mantine for the rest), and three packages: a data
table for every list, the dialogs and toasts packages, the file upload for documents. The rules of
the root's `AGENTS.md` apply.

- File structure (the target, open questions, decisions): `STRUCTURE.md`. Read it before moving or adding files.
- Built on `@local/app-kit`: `AppRoot` (the providers: the forms, the dialogs and toasts, the tables' saved filters and
  defaults, the texts; `appKitResources` in the app's i18next), `AppFrame` (the cockpit's app frame), `mirrorInHash`,
  `DataTable`, `useTableActions`, `useSavedTableFilters`, `useFlows`, `useForm` with `@local/ui-elements`' fields,
  `RecordPage`, `StatusView`, `AnchorLink` (a plain link; one in a narrow place `board-manager__truncate`),
  `useFormat`. `AppRoot`'s theme (`UI_THEME` in `board-manager-app.tsx`) is the design language's tokens on Mantine's
  variables, so `@local/app-kit`'s parts follow the Mantine look (its accent, scheme, font, sizes).
- Mantine for the rest (layout, badges, cards, texts): its `MantineProvider` on the app's scope (`MantineScope` of
  `@local/mantine-kit`, around `AppRoot`, so the dialogs and toasts, which mount inside `AppRoot`, are in it too), its
  theme from `createLook` of `@local/mantine-kit` (`createBoardManagerLook()`: the element's colors and the app's
  custom properties; only `theme` and `cssVariablesResolver` are used). From `@local/mantine-kit` also: the rich text
  (`/rich-text`, the minutes), `mantineInputProps` (the minutes' field), `colorShades` (the element's colors), its
  stylesheet, `mantineKitResources` (the rich text's texts).
- Routing with TanStack Router, typed: `app/router-types.ts` registers the app's router, only in the app's own check
  (`demo/board-manager/tsconfig.json`, run by `npm run typecheck`); a member's link (`memberLink`) is link options,
  not a string.

## App

- Made to be embedded (later e.g. in XWiki, with content around it): no side navigation, an app frame (`MicroAppFrame` since 2026-10-17; the app's own `AppFrame` before, "top bar" before 2026-10-08) of two lines
  (2026-10-08, the Human Resources' trial, rolled out; one line with a menu of the modules on the title before): the
  app icon, the title "Board Manager", the modules as tabs (Overview, Boards, Meetings, Members, Organizations;
  `NavLink`s, the current one, also on its records' pages, in the accent's light ground; below 56rem of the bar a menu
  in their place: the current module and a chevron), Back and Forward; below them a breadcrumb that starts with a house icon and the label "Home" (2026-10-04, the user's wish: a link to the start page; the icon
  only, labeled "Overview", before). As a link, icon and text are in the link color (the accent, in both schemes; a
  dimmed gray of its own counted in the dark scheme until 2026-10-05; the same in the Media and the User Manager), a
  plain link like the other crumbs and the links in the tables: underlined on hover (2026-10-05, the user's wish; a
  padding and a gray hover ground, like a ghost button, before). On
  the start page it is the only crumb, not a link (the current page). The app icon is only an icon, not a link
  (2026-10-04; a link to the start page before). The app frame is above the page below it (2026-10-03,
  `position: relative; z-index: 100`; the same in the File Center and the User Manager): its `contain: layout` makes
  it a stacking context, so its menus opened under the start page's tiles. The start page is "Overview" (2026-10-04,
  the user's wish; "Main" before), its title and its menu entry; not "Home" (2026-10-03): the app works standalone and
  embedded, where "Home" means the host's.
  - The app frame stays at the top (2026-10-05, the user's wish: scrolling it away was distracting). The app fills the
    height of its element where that has one (the root page: `board-manager-demo { height: 100% }` in `demo/demo.css`,
    the cockpit's content area): the app frame stays, `.board-manager__main` scrolls below it. On a host page without a
    height (the `<board-manager>` element) the app is as high as its content, and the app frame's header is `position: sticky`.
  - The table of a page fills the rest of the height (2026-10-05, same wish: the column headers should stay): every
    element from the page down to the table is a flex column taking the rest (`.board-manager__main
    :has(.board-manager__table)`), and the table shrinks into it, so its rows scroll and its toolbar, column headers and
    footer stay (the data table's "fixed header and footer"). A short table grows into it too (2026-10-06, the
    user's wish): its footer is always at the bottom, the rows area takes the empty space (so the pager does not jump
    on a short last page). Every table has `footer="auto"` (2026-10-06, the user's wish; `DataTable`'s default, a
    table may override it): a list that fits on one page has no footer. So every table also has `showTotal` (the same
    day): the number of its rows after its title (the list pages; a table without a title shows none). `DataTable` (`shared.tsx`) wraps every table in a
    `board-manager__table` without a box of its own (`display: contents`), the layout's hook. Not sticky to the page:
    the data table's headers stick only inside its own scroll area, and making them stick to the page would break
    its horizontal scrolling. Pages without a table scroll as a whole. Not in drawers (they set their table's height).
  - The app frame is not selectable (`user-select: none`, 2026-10-01), its menu included (no portal).
  - The record pages' header and their overview's header line ("Overview" and its buttons) are not selectable either,
    like the toolbars of the tables (the kit's `RecordPage` and `PageHeader`).
  - No frame (2026-10-08, the user's wish; the same in all five apps; one with rounded corners around both lines
    before): only a line between the two lines, in the gray of the tiles' borders (Mantine's `Paper withBorder`:
    gray-3, dark-4 in the dark scheme; not `default-border`, which the theme makes darker).
  - Each line without a wrap: the icon and the title keep their size; the breadcrumb's crumbs
    end with an ellipsis when it is too short (Home and the separators keep their size). Back and Forward are hidden while the app frame is narrower
    than 40rem (a container query, 2026-10-01).
  - Back and Forward at its right end (2026-10-01; `HistoryButtons` in `app.tsx`): through the memory router's history,
    like the browser's buttons (which step through the app too while the route is mirrored in the hash, 2026-10-07,
    the user's wish: `app/hash-history.ts`, see "The URL hash" in the root's `AGENTS.md`; the element without `hash`
    has only these). Disabled at either end: `useHistoryPosition()` keeps the keys of the entries (push, replace,
    pop). No keyboard shortcuts (Alt+arrows belong to the browser and the host page). Tooltips say where they go
    ("Back to Boards"; Mantine's, `fz="xs"`, after 400ms; none while disabled): the history keeps each entry's path, and the name
    is the last crumb of its routes (`matchRoutes`, the breadcrumb's `handle.crumb`), so it follows renames and new
    pages need nothing; `/` is "Overview", a path without a crumb only "Back"/"Forward".
- The routes are files (2026-10-18, the user's choice, proposed at about 55%: `app.tsx` with all routes in code was
  hard to overview; a pilot for the five apps): TanStack Router's file-based routing, `routes/` (its `routesDirectory`, TanStack's default; `pages/` for a day, 2026-10-18: the
  user's wish, each file is a page; `__root.tsx` with the
  layout and the header's modules, `index.tsx` the start page, `boards/index.tsx` the list, `boards/$boardId.tsx` a board's page, and the same for
  meetings, members and organizations): one file per page, ten in all (2026-10-18, the user's wish: "simple and
  concise"). A route file is its page (2026-10-18, the user's wish: thin route
  files that only pointed to a feature's page, for an hour before): its route, its crumb (`staticData.crumb`, a
  component in the same file) and its page component, the params by `Route.useParams()`. No module needs a route
  of its own for its crumb: the header shows the current module's label (`MicroAppFrame`, 2026-10-18; `boards/route.tsx`
  and the like with `TextCrumb` for an hour before). The features keep what pages share
  (data, flows, filters, tables, components); a table only a route shows is the route's page (`BoardTable` in `boards/index.tsx`,
  `OrganizationTable` in `organizations/index.tsx`; `board-table.tsx`, `organization-table.tsx` before), the tables of
  tabs too stay in the features (`PersonTable`, `MeetingTable`, …). One URL per record (2026-10-18, the user's choice: a meeting was below its board too,
  `/boards/$boardId/meetings/$meetingId`, for a day, with link helpers, `meeting-links.ts`, and the `linkOf` props):
  a meeting is `/meetings/$meetingId` wherever it is opened; its subtitle links to its board, and deleting it goes to
  the meetings list. The start page is `routes/index.tsx` (`features/home/` keeps
  `home-attention.tsx`). Each exports `Route` as `export const Route = createFileRoute(…)` (TanStack's documented form, the conventions'
  exception for route files, `typescript.md`; `export { Route }` for a day). The tree is generated by the Vite plugin (`@tanstack/router-plugin`, `vite.routes.ts` of the root) into
  `.generated/route-tree.ts` (2026-10-18, the user's wish: no generated file beside the edited ones, like React
  Router's `.react-router/`; `app/route-tree.gen.ts`, checked in, for a day): not checked in (`.gitignore`), hidden
  in VSCodium (`files.exclude`), skipped by dprint and Biome; right after a clone, `npm run dev` or `npm run routes`
  makes it. `npm run typecheck` generates it first (`npm run
  routes`: `tsr generate` of `@tanstack/router-cli`, 2026-10-18, the user's choice, proposed at about 70%: the plugin
  had left a stale tree after route files were deleted, every page "not found", which the typecheck could not see, the
  file has `@ts-nocheck`); the CLI and the plugin read the same `tsr.config.json` of the app (`vite.routes.ts`). `router.ts` only creates the
  router (27 lines; 175 with the routes in code; `app.tsx` until 2026-10-20, the user's choice, proposed at about 65%:
  the name no longer fit beside `board-manager-app.tsx`). The links stay typed (`router-types.ts`).
- Routes (memory history): `/`, `/boards`, `/boards/$boardId` (tabs Overview, Meetings, Members),
  `/meetings/$meetingId` (tabs Overview, Agenda, Minutes, Documents),
  `/members`, `/members/$personId` (tabs Overview, Boards, Meetings), `/organizations`, `/organizations/$organizationId` (tabs Overview, People);
  an unknown path shows "Not found" (`notFoundComponent`), like a record that does not exist (`NotFound`,
  `shared/ui/not-found.tsx`: the kit's `StatusView` of the kind `not-found`, the reason per entity, a button to the
  start page).
  - The route is mirrored in the hash after the tab's segment (`#board-manager/boards/b1`), only while the tab is shown.
- The fake server answers after `LOADING_TIME` (`infra/in-memory/store.ts`): 500ms since 2026-10-06 (the user's wish;
  1s for a day, to see the data table's loading indicators; 300ms before), for every read, the suggestions and the
  saves that wait for it.
- `infra/in-memory/`: the fake server, a Zustand store in memory (`store.ts`, `seed.ts`, one file per entity), seeded (stable) with dates relative to today: 6 boards, 28
  people, 8 organizations, about 50 meetings with agendas, minutes of the held ones, documents. The entity types it
  stores (`Board`, `Meeting`, …, `ROLES`, `MEETING_STATUSES`) are in `domain/`, one file per entity.

- The column menu of the data table (its columns with `hideable`) only in the tables with a column hidden by
  default (2026-10-01): Boards, Meetings, Members (and an organization's People), Organizations, a board's members.
  Not in the agenda and the documents (no hidden column there).
- The page sizes of the paged tables are one constant, `PAGE_SIZE_OPTIONS` (`shared.tsx`, 2026-10-05): `10, 25, 50`,
  the first page size 10. (2 and 5 were there for a few hours, to see the pager with many pages.) Not the agenda (50)
  and the sections drawer (100), which show one page.
- Every table is searchable and reloadable with these page sizes by the app's `tableDefaults` (`TABLE_DEFAULTS` in
  `board-manager-app.tsx`, given to `MicroApp`); the sections drawer (neither) and a member's boards (no search) say
  otherwise.
- The column of an entity's name is headed by the entity: "Board", "Meeting", "Organization", "Document", "Person"
  (2026-10-02; the people tables said "Name" before).
- Every column of an organization or a person is filtered by an autocomplete (2026-10-02, the data table's
  `autocompleteFilter`; text filters before): `organizationFilter` (`features/organizations/organization-filters.ts`) and
  `personFilter` (`features/members/member-filters.ts`; both in `shared.tsx` until 2026-10-15; the other domain filters
  are in their features' `<subject>-filters.ts` too, see `STRUCTURE.md`), on the
  organizations, the people tables (person, organization), a board's members (person, organization) and the boards
  (chair). Multiple, `minQueryLength: 0` (all options when the list opens, typing narrows them); each option has a
  second line (Mantine `Text`, `xs`, dimmed): the city of an organization, the organization of a person.
  - The options: `suggest()` of the organizations' and of the people's repositories (through the features' services,
    `LOADING_TIME`), by name; the filters are functions of it (`personFilter(members.suggest)`, 2026-10-16).
  - The value is the name, like the column's: the sources compare with `oneOf`. Two people of the same name would
    both match (accepted: the chair column has only the name, not the id).
- The flows' two shapes are `@local/app-kit`'s `useFlows()` (`@local/app-kit/dialogs`): `formFlow` (a form dialog, then a
  success toast) and `confirmFlow` (a confirmation, `critical` for a delete, that runs the change in a scope, then a
  success toast); both resolve `true` when done. `success` is a function when the toast needs what was saved.
- "Delete" in the tables (decided 2026-10-01): a `multiRow` action everywhere (the selection, or a right-click on a
  row, which selects it). Also a row action (an icon in the action column) only where deleting is frequent and cheap:
  the documents of a meeting and the sections in the "Sections" drawer (a draft). Records much depends on (boards,
  meetings, people, organizations, a board's members, agenda items) are deleted through the selection only, so
  deleting is not one click away next to "Edit", and the action column stays narrow.

## Languages

- English and German (2026-10-04), English is the default and the fallback; the app is localized step by step (done:
  the shell, the start page, "Not found", the forms, the fake server's errors, everything the user reads, except the seed data: the boards, members, organizations, meetings (agenda,
  sections, minutes, documents) and the minutes editor).
  - `shared/lib/i18n/`: the app's own i18next instance (not the global one) with react-i18next; the texts are in the
    bundle (`locales/en.ts`, `locales/de.ts`), `initAsync: false`, so the first render is translated and nothing is
    loaded on demand. Only `en` and `de` (`supportedLngs`; `de-DE` is `de`).
  - The language is `<html lang>`, observed (a `MutationObserver` changes the language), like the packages' adapters.
  - The keys are typed by `en.ts`; `de.ts` has the type `Catalog<typeof en>`, so a missing or an extra German text is
    an error of `tsc`. The texts are MessageFormat 2 messages (`i18next-mf2`): a plural is
    `.input {$count :number} .match $count one {{…}} * {{…}}` (`t('home.boards', { count })`); `parseInterpolation: false` in
    `CustomTypeOptions`, else i18next's types read MF2's `{{…}}` as their placeholders.
  - Dates, times and numbers: the kit's `useFormat()` (`format.dateTime(meeting.start)`, `format.day(member.since)`),
    in the app's language; a file's size `formatSize(format, bytes)` (`shared.tsx`).
  - In a component: `const t = useTranslate();` (`useTranslation('app', { i18n })`: the instance is given, no provider,
    so it also works in the content of the dialogs and toasts and in the shadow root). Outside React (flows,
    the fake server's errors): `translate('key')`. Rich text: `<Trans i18n={i18n} t={t} …>`.
  - The forms (`forms.tsx`): the labels (`labels: '<form>'`), the texts around the fields (`forms.*`), "(none)"
    (`common.none`), the roles (`roles.<stored value>`: `t(`roles.${role}`)`, the stored English value is the key, so
    the filters and the server keep working on it; the same for `statuses`), the messages of the schemas (the key as
    the message: `.refine(fn, 'errors.urlInvalid')`, which the form gives to i18next as an app key).
  - The fake server does not know the language: it throws an `AppError` (`shared/lib/app-error.ts` since 2026-10-16, `infra/in-memory/errors.ts` before: a key of
    `errors` and its values), and `shared/lib/form-error.ts` makes the text (`formErrorMessage`, `translateKey`, given to the `MicroAppProvider`). The `ErrorKey` type
    is the keys of `en.errors` (the only import of infra from the UI, a type).
  - The dialogs' own texts (buttons, titles, "Maximize") come from the dialogs package through the app's i18next
    (`DialogsProvider`'s `config.i18n`, the app's `i18nAdapter`, `@local/mantine-kit`'s `i18nAdapterOf`), so a dialog
    that is open follows a switch. The close button's label is ours (`common.close`, `translate()`: a render function, no hook).
  - The pages of a feature: the tables follow "The structure of a table in the root's apps" in the root's `AGENTS.md`
    (2026-10-15, worked out on the board page's members table, `MemberTable`, then rolled out): `useColumns()`,
    `useFilters()`, `useActions(…)` (hooks of the table's file), the flows one hook per use case in a feature's
    `flows.tsx` (the meetings also `agenda-flows.tsx`, `document-flows.tsx`), and the table's source through
    TanStack Query (`useFindSource`, which reports the changes itself, 2026-10-17: no `tableCtrl` for the reload;
    `tableCtrl.reload` passed to it until then, `useReloadOnChange(tableCtrl)` until 2026-10-16)
    (the tables follow the store; the flows know no table). The way there, the same day: `columnsOf(t)` (with
    `useMemo(() => columnsOf(t), [t])` until 2026-10-14), `actionsOf(t, ctx)` with plain flows in `<x>Flows.tsx` and a
    `TableContext<Row>` (dialogs, toasts, the table), handlers in the component with a `MemberHandlers` type. The
    meeting page's tables are files of their own (`AgendaTable`, `SectionTable`, `DocumentTable`; `meeting-page.tsx`
    from 967 to 297 lines), and its "Approve minutes" and "Mark as held" are flows too. `MemberTable` has no
    comments (2026-10-16, the user's wish: they were not useful). The standard builders are plain functions
    (`newAction`, `openAction`, `editAction`, `deleteAction` of `useTableActions()`, `@local/mantine-kit`, since 2026-10-17;
    `shared/ui/table-actions.ts` before). A filter of a feature's `<subject>-filters.ts` is a function of `t` or of data (`roleFilter(t)`), called in `useFilters()`. The actions and their dialogs use `t`; the
    texts of a feature are under its key (`boards.*`), the words every feature shares under `common`. A sentence with a
    number or a name is one key with the plural forms (`one`: a single one, with its name; `other`: the number), not
    pieces glued together (`countText` is replaced where it is used, and removed with its last use). Outside
    components (flows) `translate()`.
  - A route's crumb is a component (`staticData.crumb`, e.g. `<BoardCrumb id={…} />`; a module's by the header; `crumb(params, t)` of React Router's `handle` before 2026-10-17): it follows the language where the breadcrumb or a tooltip renders.
  - German terms: board = Gremium, meeting = Sitzung, agenda = Tagesordnung, minutes = Protokoll, decision = Beschluss,
    section = Abschnitt, member = Mitglied, chair = Vorsitz. "Home" is "Start". The app's name stays "Board Manager".
  - The minutes editor (BlockNote): its own texts (menus, placeholders) come from its `dictionary` (`de` or `en` of
    `@blocknote/core/locales`), taken when the editor is created; so the editor is created again when the language
    changes (`useCreateBlockNote(…, [language])`), with the value it has then (`valueRef`: nothing typed is lost).
  - Not translated: the data (names, titles, descriptions), and the stored values (`Planned`, `Chair`): they get a
    lookup for their display, so the filters keep working on the stored values.

## Mantine

- BlockNote's stylesheet is imported into a layer of its own (`@import … layer(blocknote)` at the top of
  `board-manager.css`, 2026-10-01): it imports Mantine's component styles again, unlayered, which won over the app's
  rules (the breadcrumb wrapped). Since 2026-10-10 only BlockNote's own styles (`blocknoteStyles.css`, without
  `mantineStyles.css`, its copy of Mantine's): the copy, in the later layer, won over Mantine's own states
  (`UnstyledButton`'s transparent background hid the selected calendar day, patched before, and the chosen time).
- Mantine is scoped: its layered CSS, its variables and color scheme on `.board-manager` (the app, and the content of
  each dialog through `wrapContent`), following the CSS `color-scheme` (see the element); its popups without portal.
- The components' themes follow Mantine as closely as possible (their values are Mantine's variables): the data
  table's `createMantineDataTableTheme()`, the file upload's `createMantineFileUploadTheme()`
  (`@local/mantine-kit/themes`). More contrast
  comes from the app's Mantine theme instead (`cssVariablesResolver`, 2026-09-30): `dimmed` `gray.7` (dark `dark.1`) and `placeholder` `gray.6` (dark `dark.2`),
  one step darker than Mantine's (lighter in dark mode); the text and the lines stay Mantine's.
- The look is made per element (`createBoardManagerLook()` in `board-manager-app.tsx`, 2026-10-01): the theme, the CSS variables
  and the dialogs' and toasts' configs. Two colors of ten shades: `accent` (the primary color) and `danger` (danger buttons, the
  error toasts, `--mantine-color-error`: shade 6, dark 8); by default Mantine's `indigo` and `red`. Danger buttons in
  the pages use `color="danger"`, never `red`. `autoContrast` (black text on a light accent).
- Buttons have a normal weight (`fw: 400` as a default prop of `Button` in the theme, 2026-10-01; Mantine's is 600),
  the dialogs' buttons too.
- `xs` buttons (30px high: the pages' buttons and the dialogs') have the app's text size, `sm` (14px; `--button-fz`
  through `vars` of `Button` in the theme, 2026-10-01, the user's wish; Mantine's `xs`, 12px, before).
- Badges keep the case of their text (`tt: 'none'` as a default prop of `Badge` in the theme, 2026-09-30): Mantine's
  stylesheet makes them uppercase ("PLANNED").
- The dialogs' buttons and close button are Mantine's (`render.actionButton`, `render.closeButton` in the dialogs
  config, each in a Mantine scope): primary filled, danger filled in the danger color, secondary `default`, link `subtle` (2026-10-08, the
  dialogs' own `actions`; the same in all five apps). The
  buttons are `size="xs"` (30px, like the buttons of the pages; 2026-10-01, the user's wish; Mantine's `sm`, 36px,
  before). The maximize button of a maximizable dialog (`render.maximizeButton`) is a gray subtle `ActionIcon` like
  the close button, with Tabler's `TbMaximize`/`TbMinimize` and the label ("Maximize", "Restore") as its name and
  `title`.
- The dialogs' own text (title, message, note) has the app's size and font (2026-10-01): the dialog theme's
  `fontSize` and `fontFamily` (`createDialogTheme`), set to Mantine's `fontSizes.sm` and `fontFamily` (the values: the
  dialogs are outside the scopes). Before, the dialogs had their fixed 16px and the system font, larger than the app.
  The spinner placeholder of a scope (the theme's `spinner`, 2026-10-01) is the accent's filled color.
- The toasts (medium since 2026-10-02, the user's wish; small, like the Media Manager's (now the File Center), before; stacked, bottom
  right) are in Mantine's palette (`createToastTheme()` in `createBoardManagerLook()`): they live in `<body>`, outside the scopes,
  so the colors are the theme's values (`mergeMantineTheme`), with `light-dark()` for the page's scheme.
  - Success toasts in the accent color, like info and loading (2026-10-01, the user's wish: one accent color in the
    app; Mantine's `green` before): only the icon differs, so a toast from a spinner to success changes only its icon.
    Warnings orange, errors the danger color.
- Forms (`forms.tsx`) are validated by `@local/app-kit`'s forms (`useForm` of `@local/app-kit/form`, whose `field` has the
  fields' bindings), not by the browser. The fields are `@local/ui-elements`' (`TextField`, `TextareaField`, `EmailField`,
  `NumberField`, `SelectField`, `ComboField`, `AutocompleteField`, `DateField` of `@local/ui-elements/react`:
  `<TextField bind={field.name} />`), in Mantine's look by `AppRoot`'s theme; the minutes are `@local/mantine-kit`'s
  rich text, the upload `@local/app-kit`'s `FileUpload`. An optional select has no "None" option: its
  clear button (×) empties it, its placeholder says "None". Each form is the dialog's form: `<DialogForm>` of `useForm`
  (the dialogs' React `Form` bound to its `requestSubmit`, a stable component); "OK" runs `requestSubmit`, which validates, shows the errors on the inputs and calls the form's `save` prop
  with the schema's typed output; the dialog closes when it is saved and shows a failed save as its note (the library's
  server's message). A caller opens it with `dialogs.form({ …, content: <PersonForm save={createPerson} /> })`.
  - A Zod schema per form (`boardSchema`, `meetingSchema`, …) gives the rules and the required marks; optional strings
    `.default('')`, the meeting's `start` a `transform` (picker value to the fake server's), the role `z.enum(ROLES)`:
    the output fits the fake server's values, with no conversion in the pages. The fields show the binding's message
    themselves.
  - A field only some dialogs show (the board of a new meeting on the meetings page, the person of a new member) gets
    a second schema (`meetingWithBoardSchema`, `memberWithPersonSchema`), so it is required only there.
  - `MinutesForm` too (nothing to validate): its editor is a field like the others (`MinutesEditor`, see Meetings).
    The upload drawer is a form too (`UploadForm`): the file upload is one field, `files`, `@local/app-kit`'s `FileUpload` by
    its binding (its value: the ids of the uploaded files, required). A failed or unfinished upload keeps "Apply" from
    saving (the upload's own bad input; the upload shows why). "Apply" saves the ids; cancelling discards the uploaded
    ones (the items by the upload's `onChange`).
  - A failed save shows the fake server's message (`formErrorMessage` of `shared/lib/form-error.ts`, given to the
    `MicroAppProvider`: its errors are meant for the user), else the `Error`'s message.
  - Unsaved changes (2026-10-09, the user's wish; the same in the Time Tracker, the User Manager and Human
    Resources): `DialogForm` passes the form's `isDirty` to the dialogs' `<Form dirty>`, so Cancel, Escape
    and the close button ask first, in place of the dialog's content ("Discard your changes?", Discard, Keep editing; the
    dialogs' texts), when a value differs from its initial one; the dialog shakes briefly. Escape there answers Discard (2026-10-09, the user's wish: Escape, Escape leaves a changed form), said in a line below the question ("Press Esc to discard them.", the dialogs' text; only with a keyboard).
  - The labels are translated (`labels: '<form>'`, keys like `person.email`) by the app's i18next (see "Languages"). The kit's `useForm` reads them through the `MicroAppProvider`. The messages come from the library's translations
    (`locales/*.json`, in `mantineKitResources`) in the same language
    ("Please fill out this field." instead of the former "Required"); the schemas' own messages are keys of `errors` (see "Languages").
- The message of an invalid input is a badge below it (`board-manager.css`, 2026-10-02, taken from the dialogs' React
  demo): white text on the danger color (2026-10-10, the user's wish, in all four apps; white with a border and text in the danger color from 2026-10-06, filled before), and a shadow, an arrow pointing up (a CSS mask; a warning triangle until 2026-10-06, the user's wish), no nose (removed 2026-10-06, the user's wish; it pointed up at the field); shown only while the
  field has the focus (`:focus-within`), hanging over the field below, so nothing moves. For every Mantine input (the
  shared classes `.mantine-InputWrapper-error`, `.mantine-Input-wrapper`); before, only `TextInput` had it, through the
  dialogs demo's global CSS. Hidden while a date input's calendar is open (`:has([data-dates-dropdown])`; it lay half under it;
  Mantine's `DateInput` sets no `aria-expanded`). `z-index: 10` (2026-10-06, the user's wish; 1 before): above the
  fields below it, below the app frame (100) and Mantine's popups.
  - A popover since 2026-10-06 (the user's wish; the same in the Time Tracker): `FieldError` (`shared/ui/`), given as
    Mantine's `error` by `useForm` (which wraps every field function: a message becomes the component, `true` stays).
    A native `popover="manual"` in the browser's top layer, so a dialog's scrolling body never cuts it off; opened
    while the field has the focus and no date picker's calendar of it is open, placed by script below the field at its
    start, 2px away (`GAP`; 4px before 2026-10-07, the user's wish; the same in the Time Tracker, the User Manager and
    the kit's demo) (above it, the arrow turned, when there is no room below; inside the window; following
    scrolling and resizing; no library). Mantine's error element only holds it (no box; its id stays for `aria-describedby`). Same
    look, fading in. The document upload's error (a slot of the upload, rendered in its shadow DOM part) cannot be a
    popover: there the component is plain text, in the badge of `::part(error)` as before.
- No native date picker. The date and the time of a meeting are two fields side by side (2026-10-10, the user's wish):
  the date `@local/ui-elements`' `DateField` (in the app's locale), the time its `ComboField` of the quarter hours from 7:00 to
  20:45 (and the meeting's own time if it is another one).
  The form joins them into the fake server's `start` (`date` + `T` + `time`) on submit (`useForm` takes a plain Zod
  object, no `transform`). Before, one `DateTimePicker` (`DD.MM.YYYY HH:mm`): its time's list (`timePickerProps`,
  `withDropdown`) lay on its calendar or beside its popup, and the chosen hour and minute were not highlighted until
  BlockNote's copy of Mantine's styles was dropped (see "Mantine").
- The person of a new member ("Add member" on a board) is `@local/ui-elements`' `AutocompleteField`: loaded while typing
  (`minQueryLength={0}`: all candidates when the list opens), each option with the organization as its second line.
  `suggest(query, among, signal)` of the people's repository (`MemberForm` gets it as `suggest`, `LOADING_TIME`): of
  the candidates (the people who are not members yet), those whose name or organization contains the query, by name.
  It starts empty: the person is required, so "OK" without one shows the field's error.
- The time of a meeting is `@local/ui-elements`' `ComboField` (typing "14" leaves the afternoon).

## The entries

- The app itself is `app/board-manager-app.tsx` (2026-10-20, the user's choice, proposed at about 75%: the app's code
  should not read as a demo; it was all in `board-manager-demo.tsx` before): `BoardManagerApp`, its services and
  `createBoardManagerLook()`. One entry renders it: `board-manager-element.tsx` (`<board-manager>`, below). The other
  four apps may follow (later).
- No "demo" in the app's files (2026-10-20, the user's wish; the folder `demo/` stays for now): the element is made by
  `createBoardManagerClass({ shadowRoot, hash })` (the user's choice, proposed at about 65%, like the packages'
  `createCockpitClass()`; a second element, `BoardManagerDemo` in `board-manager-demo.tsx`, before). The module
  registers `<board-manager>` with the defaults; the root page registers its own tag, `board-manager-demo`, with
  `{ shadowRoot: false, hash: 'board-manager' }` (`demo/main.ts`): the app in the element itself, styled by Vite's CSS
  in `<head>`. Without a shadow root the colors are read from the element too (`#look()`), and the scheme from it
  (`setSchemeHost`), as for `<board-manager>`.

## The `<board-manager>` element

- `board-manager-element.tsx`: the whole app in a shadow root, for a host page (e.g. XWiki). `npm run build:board-manager`
  (`vite.board-manager.config.ts`) bundles it with everything (React, Mantine, the packages) into one ES module,
  `dist-board-manager/board-manager.js`, with an example `index.html` beside it.
  - Its CSS is put into the module by the build (in place of the marker `__BOARD_MANAGER_STYLES__`) and added to the
    shadow root: nothing of it reaches the host page. The dialogs and toasts are in the shadow root too (their
    providers' mount points).
  - An AMD loader on the host page (XWiki: RequireJS, 2026-10-01): UMD modules in the bundle took the page's `define`
    and registered with it instead of exporting (react-pdf's hyphenation patterns, while the app had a PDF: every PDF failed,
    `reading 'length'`). The bundle starts with `var define;` (`banner`), a `define` of its own module scope, so the minifier
    drops their AMD branches; the page's `define` is untouched. The example `index.html` loads RequireJS to show it.
  - Prototype.js on the host page (XWiki: 1.7.3, 2026-10-02): it replaces `Object.values` with one that also returns
    the methods it added to `Array.prototype` (react-pdf's text layout failed, while the app had a PDF, `e.reduce is not a function`). The build
    replaces `Object.values` with a function of the bundle (`define`, defined in the `banner`, from `Object.keys`); the
    page's one is untouched. Not chosen: restoring the page's (it is global), the app in an iframe (much work).
  - The size of the module (2026-10-16, the user's wish; 3.9 MB, 1.19 MB gzipped, before): 3.26 MB, 1.06 MB gzipped;
    3.45 MB, 1.10 MB gzipped with `@local/mantine-kit/rich-text` (2026-10-17: it brings all of BlockNote's 23 locales, where the
    app imported German and English); 2.98 MB, 0.98 MB gzipped without the start page's charts (2026-10-17).
    One file is a must (no chunks loaded later), and BlockNote stays (ruled out as an option).
    - No emoji menu in the minutes editor (`emojiPicker={false}`): BlockNote loads emoji-mart and its data (about
      0.5 MB) by dynamic imports, which the one-file build inlined; the build replaces both with `app/no-emoji.ts`.
    - Mantine's CSS per component (`app/mantine.css`, also on the demo page): only the 37 files of the components the
      bundle uses, found by their classes (`m_…`) in the bundle's script (120 of 267 KB). A Mantine component new to
      the app needs its file there.
    - What it is made of: BlockNote with ProseMirror and Tiptap (about 0.8 MB), the CSS (about 0.48 MB), the
      data table with `@base-ui/react` (about 0.4 MB), React DOM, Mantine; the app's own
      code is about 150 KB.
  - The color scheme is the element's computed CSS `color-scheme` (2026-10-02; a `scheme` attribute and
    `<html data-scheme>` before): set on it or inherited from the page; only `dark` is dark, only `light` is light,
    `normal` and `light dark` follow the system. In the demo tab `<html>`'s (`ui.css` sets it from `data-scheme`).
    Changes: any attribute change of `<html>`, `<body>` or the element reads it again (`MutationObserver`; there is no
    event for a changed computed style), and the system's setting. Not seen: a swapped stylesheet, a media query of
    the host page, a change on another ancestor (then a reload). The language follows `<html lang>`. The routes are in memory only (the host page owns its URL), unless `hash` names a prefix
    (2026-10-01): `<board-manager hash="bm">` mirrors the route in `#bm/boards/b1`, like the demo tab (read on start; the
    browser's Back and Forward step through it: a new page is a new history entry, 2026-10-07; `replaceState` only
    before). A hash with another start is left alone (e.g. XWiki's
    anchors). Read once, when the element is connected.
  - The colors are custom properties of the element, set by the host page's CSS (2026-10-02; attributes
    `accent-color` and `danger-color` before, 2026-10-01): `--board-manager-accent-color` and
    `--board-manager-danger-color` (any CSS color), the `accent` and `danger` of `createBoardManagerLook()`. Without them, or with
    an invalid color, Mantine's indigo and red. Read once, on connect (`getComputedStyle`; there is no event for a
    changed custom property). The accent also live, for the demo element too: see below.
  - The theme is `createMantineTheme()` of `@local/mantine-kit/themes` (through `createLook`) merged with the app's own (2026-10-04): smaller corners
    (`2 3 6 8 10px` since 2026-10-06, the default radius 3px; `1 2 5 6 8px` before) and a bit more contrast (the borders, the dimmed text and the placeholders one
    step stronger, which this look had partly itself before); the toasts and the dialogs take the radii too. The app's
    own settings win (the Board Manager: the colors, the font and the size by custom properties, the button weight 400). A `var()` in them is resolved by the browser (custom properties are computed with it).
    The element's colors become Mantine's ten shades by the kit's `colorShades` (`@local/mantine-kit/themes`: the
    browser parses the color, the shades are made in OKLCH, the color itself is shade 6; no dependency, `chroma-js` was
    rejected after its supply chain attack).
    - The accent, live in CSS (2026-10-03): the theme's `cssVariablesResolver` sets Mantine's ten accent shades
      (`--mantine-color-accent-0…9`) as `color-mix()` of `--board-manager-accent-color` with white and black (shade 6 is the
      color itself), else the theme's own shades; Mantine's dark `light`, `light-hover` and the `outline-hover` follow
      them as `color-mix()` too. So a change of the property (e.g. the root page's accent menu) needs no reload. The
      toasts (in `<body>`, outside the app) keep the accent of the theme.
    - `--board-manager-success-color` and `--board-manager-warning-color` (2026-10-02, the same way; Mantine's green
      and orange by default): the theme colors `success` and `warning`, for the states of the meetings and their
      minutes ("Held", "Minutes approved"; "Minutes draft") and the warning toasts. The success toasts stay in the
      accent (one accent color in the app). "Planned" (blue) and "Cancelled" (gray) are no states of success or danger.
    - No danger color derived from the accent any more (`dangerFor()`, a red that went with the accent, removed
      2026-10-02): without `--board-manager-danger-color` it is Mantine's red; a host with a red-ish accent sets it.
  - The font and the text size (2026-10-02): `--board-manager-font-family` and `--board-manager-font-size`, CSS only
    (live): `createBoardManagerLook()`'s `cssVariablesResolver` sets Mantine's variables to them, with Mantine's values as the
    fallbacks. The size is the app's normal text (Mantine's `sm`, 14px by default, `0.875rem`); Mantine's other sizes
    (`xs` to `xl`) and the headings (`h1` to `h6`) keep their proportions to it. The dialogs' own text too (their
    theme). Everything using Mantine's variables follows (the data table's Mantine theme, BlockNote's look).
  - The scale (2026-10-02): `--board-manager-scale` (a number, 1 by default), CSS only (live): Mantine's
    `--mantine-scale`, which multiplies every size of its components (control heights, spacing, radii, text), and so
    the data table's (its Mantine theme). The text is 14px times the scale, unless `--board-manager-font-size` is
    set: that is the final text size, not scaled again (the font size alone leaves the controls as they are, fine from
    about 12 to 16px). Not scaled: what does not use Mantine's variables (the dialog frame, the file upload's
    own sizes).
  - Keyboard and input events (`keydown`, `keyup`, `keypress`, `beforeinput`, `input`, `composition*`) are stopped at
    the shadow root (bubble phase, 2026-09-30): they do not reach the host page (e.g. XWiki's shortcuts); inside, all
    get them. Mouse and focus events pass (a host page closes its menus on a click outside). A capture listener of the
    host page still sees them.

## Boards

- The feature's files, flat like the organizations' (2026-10-17, see Organizations): `board-data.ts` (the service,
  `createBoardService`, with the members of a board and the candidates; its context; `useBoard`, `useBoardList`),
  `board-flows.tsx` (`useBoardFlows`: `useCrudFlows`; and "Add member", "Change role", "Remove"), `board-filters.ts`,
  `board-member-table.tsx` (`BoardMemberTable`; `MemberTable` before); the list and the page in `routes/boards/`.
- A board's page opens on "Overview" (a `RecordPage`, `routes/boards/$boardId.tsx`; `BoardOverview` from 2026-10-04 before): name,
  description, chair, the numbers of members and meetings, the next meeting; "Edit" and "Delete" (then back to the
  list), the same flows as in the boards list (`useBoardFlows()`). Like the
  member's and the meeting's overview, in the same layout. Then "Meetings" and "Members".
  - The board is read through the boards' service and TanStack Query (`useBoard()`, 2026-10-16; `getBoardRow()` of
    the store with `useShallow` before), see `STRUCTURE.md`.

## Members

- The people, with create, edit and delete. Deleting also removes their memberships, and their agenda items keep no
  presenter (the confirmation says from how many boards). Memberships are changed on a board's page.
- The feature's files, flat like the organizations' (2026-10-17): `member-data.ts` (the service, its context,
  `usePerson`, `usePersonList`, `useMembershipList`), `member-flows.tsx` (`useMemberFlows(organizationId?)`:
  `useCrudFlows`), `member-filters.ts`, `person-table.tsx`, `membership-table.tsx`, the pages in `routes/members/` (`$personId.tsx`, and
  `MembersPage`, the module's list).
- A member's page (`routes/members/$personId.tsx`, a `RecordPage` since 2026-10-17; 2026-10-01: it replaced the "Information"
  drawer of the list): the name with the organization as subtitle, and three tabs:
  - "Overview": name, email (`mailto:`), organization (a link to its page), the number of boards; "Edit" and "Delete"
    (then back to the list), the same flows as in the list (`useMemberFlows()`).
  - "Boards": the memberships, read-only (Board as a link, Role, Since; "Open board" the default action).
  - "Meetings": `MeetingTable` with `personId`, the meetings of the person's boards (`MeetingCriteria.personId`),
    with the board column and the actions of the Meetings module; a new meeting chooses one of the person's boards.
- In the people tables, the name is a link to the page, and "Open" (default, also a double click) opens it.
- `person-table.tsx` (`PeopleTable.tsx` until 2026-10-15): the table of the people, for the Members page and the People
  tab of an organization.
- A person's organization is a reference (`organizationId`, `''`: none), a select with "(none)" in the person form; the
  tables show its name.

## Organizations

- `Organization`: `name` (required, unique ignoring the case), `description`, the address (`street`, `zipCode`, `city`,
  `country`) and `website`, all optional (2026-10-01).
  - `country` is an ISO code (`DE`); its name is in the page's language (`Intl.DisplayNames`, `countries.ts`), a native
    select of all countries, sorted by name.
  - `website` is stored as a full URL: `https://` is added when the scheme is missing; anything else than an http(s) URL
    with a dot in the host is refused ("Not a valid URL", `normalizeWebsite()`). Shown as a link (a new tab).
  - A link that opens a new tab is marked: Tabler's `TbExternalLink` (an arrow out of a box) after the text, and
    "(opens in a new tab)" for screen readers (`WebsiteLink`, 2026-10-01). Not the `mailto:` links.
  - The form validates the name and the website; the fake server checks them again (`checkedOrganization()`).
- A pilot of a flat structure (2026-10-17, the user's choice, proposed at about 65%; boards and members followed the
  same day, then the meetings; not in `STRUCTURE.md` until it is decided): six files by kind instead of eleven, all in the feature's folder (the user's wish the same day; two files,
  `organizations.tsx` and `organization-pages.tsx`, for an hour): `organization-data.ts` (the repository's context,
  `useOrganization`, `useOrganizationList`), `organization-flows.tsx`, `organization-filters.ts`,
  `organization-components.tsx` (`WebsiteLink`), the list and the page in `routes/organizations/`. No query keys, reads or service of their own: the keys
  inline (`['organizations', …]`), the app gives the repository itself (`withChanges` in `board-manager-app.tsx`).
  The flows are `useCrudFlows` (`shared/lib/crud-flows.tsx`: "New", "Edit", "Delete" from a form, the repository's
  methods and the texts' prefix, `organizations.new`, `.created`, …; those texts by `translateKey`, unchecked), the
  page is the kit's `RecordPage` (the header, "Overview" with the fields, Edit and Delete, and the record's tabs).
  `useCrudFlows` is a candidate for `@local/mantine-kit` once the pattern is decided.
- The list (`OrganizationTable`, `routes/organizations/index.tsx`): Organization (a link), City, Country (a select filter of the countries in use; its value the ISO code since 2026-10-16, the name before: the
  repository knows no language),
  Website, Members (the count); "New organization" (then its page), "Open" (default), "Edit", "Delete".
- The page (`OrganizationPage`, `routes/organizations/$organizationId.tsx`, a `RecordPage`): the name with the description as subtitle; "Overview" (labels and values, "Edit"
  and "Delete", then back to the list) and "People" (the people table of the organization: a new person belongs to it,
  no organization column).
- Deleting keeps the people, without an organization; the confirmation says how many (`deleteOrganizationsFlow()`).
- Seed: the organizations of the people's former names (fixed data, no random numbers: the rest of the seed stays the
  same; ids `o1`, ...). "Independent" became no organization, "Employee representative" the "Works Council".

## Meetings

- The feature's files, flat like the organizations' (2026-10-17): `meeting-data.ts` (the service, its context,
  `useMeeting`, `useMeetingList`, `useAgenda`, `useBoardMembers`), `meeting-flows.tsx`
  (`useMeetingFlows({ boardId, personId })`: `useCrudFlows`, the name its `title` by `nameOf`, a new one's board
  chosen in the form where the list has none; and "Cancel", "Approve minutes", "Mark as held"), `meeting-filters.ts`,
  `meeting-components.tsx` (the badges; `meeting-badges.tsx` before), `meeting-table.tsx`; the pages in `routes/meetings/`
  (`$meetingId.tsx`, a `RecordPage` with the badges and the status buttons in its header; `index.tsx`, the module's
  list); the parts of a meeting by their subject: `agenda.ts`, `agenda-flows.tsx`, `agenda-table.tsx`,
  `section-table.tsx`, `minutes.tsx`, `document-flows.tsx`, `document-table.tsx`. The form's values are
  `MeetingFormValues` (`forms.tsx`, with the chosen board).

- The filters of the meetings list (`MeetingTable`): the date (a range), the meeting and the location (text), the
  board and the status (multiple selects), the minutes (approved or draft, only held meetings have minutes; the
  location and the minutes since 2026-10-09). The meetings' repository applies them (`MeetingCriteria`). (The items and the
  documents had number ranges for a few hours that day.)
  - Two hidden columns without data, "Chair" (text) and "Created" (a date range), with their filters, were there only
    for the look of the filter drawer (2026-10-11, the user's wish); removed 2026-10-17 (the user's wish: decoration
    only). (Number ranges on the items and
    the documents too, for a few hours the same day.)
  - Saved filters (2026-10-11, the user's wish; the data table's `savedFilters`, in its filter view and drawer):
    only in the Meetings module (not on a board's or a member's page, 2026-10-11, the user's wish), with the
    colleagues' "Minutes to approve" (Maria Keller), "Planned, next 90 days" (Jonas Weber) and "Supervisory Board"
    (Lena Hoffmann); see "Saved filters in the root's apps" in the root's `AGENTS.md` (`useSavedTableFilters` of `@local/mantine-kit`).
    Also in Boards, Members (not an organization's People tab) and Organizations, with colleagues' filters too.
- A meeting's page opens on "Overview" (`RecordPage`'s, since 2026-10-17; `MeetingOverview` before): its base information as labels and values (title, board,
  date and time with the end from the agenda's duration, location, status and minutes badges, the number of items and
  sections, documents), "Edit", the same meeting form dialog as "Edit" in the meetings list, and "Delete" (2026-10-01),
  the same confirmation (both `useMeetingFlows()`), then back to where
  it was opened (its board's page, or the meetings list). The status keeps its own buttons in the page header.
- No PDF (2026-10-16, the user's wish): the overview's "PDF" menu (2026-10-01: "Preview", "Print" and "Download" of
  the meeting's report; `features/meetings/pdf/`, `@react-pdf/renderer`, pdfjs) was removed, with its dependencies.
- The agenda is reordered by dragging (`reorder`), has a reload button (`reloadable`, 2026-10-07, like the documents), the minutes are recorded per item (a form dialog), the minutes tab
  shows them as one document; a held meeting's minutes are approved there. Its frame (a Mantine `Paper` with a border)
  is there without minutes too, around the note of a planned or cancelled meeting (2026-10-02).
- The minutes of an item are a rich text of `@local/mantine-kit/rich-text` (2026-10-17; BlockNote in `minutes.tsx` itself from
  2026-10-01, with its own Mantine look, dictionary switch and CSS; a `Textarea` before): stored as BlockNote's JSON in
  `AgendaItem.minutes` (`''` for an empty document); plain text (the seed) is read as one paragraph per line.
  `minutes.tsx` only adds the mentions of the board's members (`suggest`, the current name or "(deleted)" by
  `labelOf`; in the read-only views links to the member's page through the router, `onOpen`); the package's
  stylesheet is imported in `board-manager-app.tsx`. The mentions' prop is `id` (the package's; `personId` before:
  no stored minutes had any, the data is seeded anew).
  - The minutes form is a centered dialog (2026-10-01; a drawer before), extra wide (`width: 'extraWide'`, 64em; the
    dialogs' named widths for dialogs and drawers: `default`, `wide` 48em, `extraWide` 64em, `full`), and
    maximizable (`maximizable: true`, 2026-10-01: Maximize before the close button, then Restore). Maximized, the
    minutes editor takes the height that the "Decision" textarea (its own lines: `@local/ui-elements`' textarea has no part
    to stretch) leaves (`[data-maximized]` of the dialog element, `.board-manager__minutes-form`).
  - The dialog's editor (`MinutesEditor`) is a field of the form (`MinutesField` in `forms.tsx`, a component over the
    binding, `mantineInputProps`): in Mantine's input wrapper (label, description, error), `defaultValue` and
    `onChange` with the JSON (`toMinutes`); "Decision" is `@local/ui-elements`' `TextareaField`. Framed like a Mantine input (`.board-manager__minutes-editor`),
    in the app's size and font (`--mantine-font-size-sm`, `--mantine-font-family`; BlockNote's own are 16px and Inter).
    - The frame is `position: relative` (2026-10-01): BlockNote's menus (slash menu, toolbar, side menu, …) are
      portalled into its container and placed by Floating UI from their `offsetParent`. In the dialog, whose
      content is slotted into its shadow root, that cannot be the `<dialog>`; in the `<board-manager>` element the menus
      were off by the dialog's position (the demo tab was not affected). `strategy: 'fixed'` on every BlockNote
      controller was the other option (more code, and each controller to be listed).
  - Mentions: `@` opens a menu of the board's members (`SuggestionMenuController`, filtered as typed); a mention is a
    custom inline content (`mention`, prop `personId`), shown as "@<current name>", "@(deleted)" when the person is
    gone; in the size of the text around it (`fz="inherit"`) and Mantine's accent color, like the
    filled buttons (`.board-manager__mention`: `--mantine-primary-color-filled`), also as a link. Read-only inside the router, it links to the member's page.
  - Shown read-only (`MinutesText`: a `BlockNoteView` with `editable={false}`, without the side menu's room) in the
    minutes tab and an item's detail row. BlockNote looks like Mantine
    (2026-10-01): `MANTINE_LOOK`, a BlockNote theme whose colors, radius and font are Mantine's variables (else
    `@blocknote/mantine` styles its Mantine menus like BlockNote); with a theme object BlockNote takes the scheme from
    its context, so `SchemeContext` gives it the app's (`useScheme()`). Its highlight colors stay its own; Inter is not
    loaded.
- Documents: "Upload" (a drawer with the file upload), "Download" (the default action, a warning: not available in the
  demo), "Delete" (the selected ones, and in each row), and "Rename" (a row action in each row and in the context menu,
  a pencil, tip "Rename document"): a form dialog "Rename document" (2026-10-01; before, the data table's edit form
  in the place of the row) with one field, "Name" (`DocumentForm`, required). On its first focus only the name without
  the extension is selected, like in a file manager. "Save" saves it (`rename()` of the documents' repository: trimmed, an empty
  name refused; the type follows the new extension, like for an upload) and shows `"<name>" renamed`.
- The editor of a text in an edit form (a section's name) is the data table's `textColumnEditor()`.

## Agenda sections

- One level; the row groups of the data table: `agendaSections` (`{ id, meetingId, position, title }`), and an
  item's `sectionId` (`''`: none). Sections and items share one order per meeting (`position`), a section's items
  always follow it, and the items without a section come after all sections (`arranged()` in `domain/agenda.ts`).
- Sections are optional: an agenda without any is flat (the default). Seed: only an agenda with four topics or more has
  sections, "Introduction" (the opening and the minutes of the last meeting), "Reports" and "Proposals for decision";
  the others have none.
- The source gives the items as rows (with their number: `2`, `2.1`) and the sections as `Result.groups` (key: the
  section's id, with its total).
- "Other": with sections, the items without one are a virtual last section, "Other" (the table's blank group, `''`; in
  the minutes too). It is no section of the fake server.
- Numbers (`agendaNumbers()`): flat `1`, `2`, ...; with sections `2` for a section (also an empty one) and `2.1` for its
  items, "Other" the last number (its key in the map: `''`).
- The table: `groupBy` (`sectionId`), `renderGroup` (`2. Finance`, the duration of its items), `reorder` (an item within
  its section or into another one). No group actions, and no checkboxes in the group headers (no `selectableGroups`).
  - Only while the meeting has at least one section; without, no `groupBy` (plain rows). The table is remounted (`key`)
    when the first section comes or the last one goes.
- "Manage sections" (a general action) opens a form drawer ("Sections", "Apply" and "Cancel") with a data table as
  wide as the drawer and as high as its body (`calc(100dvh - 11rem)`; `footer="auto"`): the sections of the meeting in
  their order, also the empty ones (`#` with a fixed `3rem`, and "Name").
  - Everything in it changes a draft (`SectionDraft`: the sections' order and names): "Delete" (a row action, and a
    `multiRow` action for the selected sections, since 2026-10-01: the rows have checkboxes) and moving a section by
    its handle change the draft at once, without a confirmation. The `#` shows the numbers of the
    agenda as it would be.
  - The names are edited in the data table's edit form (its row editing and new rows, see its `AGENTS.md`): "Edit"
    (a row action, the default one: also a double click) opens the form of a section, "Add section" (the plus and the
    label, no tooltip) the form of a new one (`addRow`). One field, "Name", with the data table's
    `textColumnEditor()` as its editor. "OK" (also Enter) only changes the draft: `saveRow` renames, `createRow` adds the section at
    the end; an empty name is refused with a message in the form. Enter and Escape belong to the form (not
    "Apply"/"Cancel" of the drawer). It replaced (2026-09-30) names edited in place (`SectionNameInput`, an input in the
    cell), which had replaced a "Rename" row action with a dialog.
  - "Apply" saves the whole draft at once (`saveSectionDraft`, the button shows a spinner), reloads the agenda and shows
    "Sections saved"; "Cancel" (also Escape, the close button) drops it, without asking.
  - `withSections()` (pure, in `domain/agenda.ts`; `withSectionDraft()` of the infra before 2026-10-16) applies a draft: the sections in the draft's order, each with its items; a
    missing section is deleted, its items go to the start of "Other".
- The item form has a "Section" select (only while the meeting has sections): another section moves the item to its
  end, "(none)" moves it to "Other" (before "Any other business").
- The minutes tab shows the sections and "Other" as headings, their items indented.
- An empty section is an empty group of the source (`Result.groups` with `total: 0`, see the data table), so the
  table shows its header, and items can be dragged into it. The source gives "Other" (`''`) as the last group, only
  with items.
- The agenda table has a search box (`searchable`, 2026-10-04, the user's wish; before: none) and no column filters: an
  agenda is short, and moving its items needs all of them shown, so while a search is active the items cannot be
  moved (the data table's rule: no `reorder` with a search or filters). The search looks in the title, the
  description, the presenter and the decision, not in the minutes (a JSON document); with a search only the sections
  that have a match are shown (`fetchAgenda`).

## Todo

- A meeting's documents on `@local/app-kit`'s `UploadManager` (`uploadPosition="drawer"`, `uploadMode="staged"`): the
  Documents tab renders only it, over a small adapter of `DocumentRepository` (`list` its `all(meetingId)`; `upload`,
  `commit`, `discard`, `rename`, `delete` one to one). The UX stays (Upload, a drawer that uploads at once, Apply adds,
  Cancel discards). Goes: `document-table.tsx`, the upload, rename and delete flows of `document-flows.tsx`,
  `UploadForm` and `DocumentForm` (`shared/forms.tsx`), `documentTypeFilter`, the `meetings.documents.*` texts (about
  300 lines). Gained: real downloads (the file, several as ZIP or TAR.GZ, one as GZ). First:
  - A download URL: `MeetingDocument` has none (`UploadedFile.url` is needed); the fake repository keeps the uploaded
    `File` (a `blob:` URL), the seeded documents get a small generated file.
  - Names as keys: `UploadService` deletes and renames by name, the repository by id; the adapter maps them, so the
    names of a meeting are unique (the repository's `rename` refuses a taken one).
  - Not in step with TanStack Query: the manager loads itself and does not follow the app's invalidation (no other
    place shows a meeting's documents now).
  - Lost: the drawer's subtitle (the meeting's title), the default sort (by name, not the oldest upload first), the
    header "Document" ("Name"), the app's own wording (`upload-manager`'s texts, en and de).

- The minutes editor (BlockNote) still looks like BlockNote, not like Mantine (2026-10-01): `MANTINE_LOOK` (a BlockNote
  theme with Mantine's variables, `minutes.tsx`) showed no visible difference. To check in the browser: which `--bn-*`
  variables BlockNote's stylesheet really reads where (editor, menus, toolbar), whether the theme's variables reach
  them (set on the editor container, `applyThemedRoot` for the popups), and whether the scheme still follows the app
  (`SchemeContext`).
- The demo tab with the shadow root of the `<board-manager>` element (2026-10-01, open; its class without a shadow
  root since 2026-10-20, `createBoardManagerClass({ shadowRoot: false })`). The obstacle: the CSS, which only `build:board-manager` puts into the module (its marker); under
  `dev` and `build:pages` Vite adds it to `<head>`. Ideas: copy the page's stylesheets into the shadow root while the
  marker is unreplaced (a `MutationObserver` on `<head>` for HMR; the page's own CSS gets in too, check `ui.css` for
  element selectors), or load the built module in the demo (no HMR).
- The color custom properties are read once (2026-10-02): a token that differs in dark mode (e.g. `light-dark()`, or a
  value set under a dark scheme selector) is not followed. That would need a new look on every change of the scheme.

- The start page's charts (2026-10-09, the user's wish: `@mantine/charts` with `recharts`, a tab "Insights") were
  removed 2026-10-17 (the user's wish: a demo of a chart library, not of the app; the two dependencies with them).
- The start page (`routes/index.tsx`; `home-page.tsx` before 2026-10-18; 2026-10-09, the user's wishes): the four module tiles (icon, name and a count line; links to the modules, as before 2026-10-09), then two tabs (local state, not in the route): "Up next" (the next meetings and the minutes to approve, as rows with a date block and a relative badge) and "Attention" (`home-attention.tsx`: overdue planned meetings, boards without a planned meeting or a chair, people without an organization; each with its count and the first five as links).
