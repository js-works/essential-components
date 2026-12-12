# upload-manager

The files of one place (a page, a record): a data table of them (search, filters, sorting, paging, download, delete)
and the upload, a dropzone below it or in a drawer. A custom element, without any framework.

## Conventions

The general rules (`packages/ai`, always copied along with this package). Read them before changing anything
here; they apply to this package:

@../../ai/instructions/common/general.md
@../../ai/instructions/common/typescript.md
@../../ai/instructions/frontend/general.md
@../../ai/instructions/frontend/css.md
@../../ai/instructions/frontend/i18n.md
@../../ai/instructions/frontend/custom-elements.md

This repository's rules for it (see the root's `AGENTS.md`):

- Tier 1 (for any stack), built from the tier-1 packages `data-table`, `file-upload`, `dialogs`, `toasts` and
  `archive` (dependencies; a copy needs them too, with their `date-picker`, `menu-kit` and `combo-kit`). No UI
  library, no i18n library (an `I18nAdapter`, the same one for every component inside).
- The look: the components' default themes (the design language). No theme of its own yet.

## Decisions

- Not a component of `file-upload`: the paging, sorting and filtering are the data table's.
- One name (`frontend/general.md`): `upload-manager` in every form: `<upload-manager>` (the suggested tag),
  `createUploadManagerClass()`, the types `UploadManager…` (and `UploadedFile`, `UploadService`, `UploadServiceParams`;
  not `UploadParams`, the file upload's), the i18n namespace `'uploadManager'`, the translations in
  `locales/<language>.json`.
- The data: `UploadService` (`list`, `upload`, `delete`), so the element does not depend on where the data comes
  from. An `UploadedFile`: `name`, `size`, `author?` (a name as shown), `date`, `url`.
  - `list` gives all files at once: the search, the filters, the sort and the paging are in memory (`localPage`
    of the data table), every load asks the service again (the list may have changed).
- The element: the attribute `heading` (the table's title; `''` none), reflected; the property `service` (`null` by
  default: the element is empty); `reload()`. A change of `heading` or `service` sets the table up again (its first
  page). It loads only while on the page.
- The class config: `i18n`, and `defaultService(element)`: the service of an element whose app sets none, asked
  whenever the element sets its table up (connected, a new `heading` or `service`, any attribute a subclass
  observes). For a subclass bound to one system, e.g. `@local/xwiki-ui`'s `<xwiki-attachment-manager>`: its attribute
  `page` (`static observedAttributes = ['heading', 'upload-position', 'page']`), read by its `defaultService`.
- Inside its shadow root: the data table, registered as an internal element (`internal-upload-manager-table-<n>`),
  searchable, reloadable, compact (`density`), the pager in the toolbar on the search's line (`pagerPosition`; its
  range "1-25 of 57" has the total, and is the menu of the page sizes: 10, 25, 50, 100), 25 rows a page at the start.
  The file upload likewise (`internal-upload-manager-upload-<n>`). Both, and the dialogs and toasts controllers (the
  DOM adapters; toasts bottom right), once per class, when its first element is created; all with the class config's
  `i18n`.
- The table: Name (a download link), Type (the extension in capitals), Size, Uploaded (the upload date), Uploaded by
  (the same words, so both read as the upload's); sorted by name. The search: name, type and author. Filters: name and
  author (text), size (small < 100 kB, medium < 1 MB, large; several at once), the upload date (a range). The size
  classes' labels are in the language the table was set up in.
- The height: at most `40rem` (`max-height` on `:host`; a rule of the page wins, e.g. `upload-manager { max-height:
  60vh; }`). The element is a grid (`minmax(0, 1fr) auto`): the dropzone keeps its height, the table gets the rest,
  and only its rows scroll (the toolbar and the header stay).
- The upload: a dropzone below the table (like the file upload's drop line below its list: the uploaded files, the
  running uploads, where to drop more; the file upload, several files, compact; `0.5rem` apart), no action and no
  drawer: each file goes to the service at once (no staging), the table loads again after each, so a new file shows
  in it at once. An uploaded file then leaves the dropzone's list by itself (`removeDone` of the file upload: after
  2 s, faded out); a failed one stays there (retry, remove). Hidden without a service.
- Where the upload is: `uploadPosition` (`UploadPosition`; the attribute `upload-position`, reflected, observed: the
  table is set up again), `inline` (the default) or `drawer`; an invalid attribute is `inline`, an invalid property
  throws a `RangeError`.
  - `drawer`: no dropzone below the table (the table gets the whole height). An action "Upload" (`primary`, the
    upload icon; a general action, so only without a selection and in the context menu of the table's background)
    opens a drawer of the dialogs (an info dialog, no icon, the title "Upload files", the button "Close") with the
    file upload in normal density. The uploads as inline: each file at once, the table loads again after each.
  - Closing the drawer while files upload: they go on. The file upload is one element per manager, moved into the
    drawer and back (hidden in the manager's shadow root while the drawer is closed): the file upload aborts its
    uploads when it leaves the page, so the internal class (`createParts`) puts it back (`goHome`) in its
    `disconnectedCallback`, when the drawer is taken off the page after its slide-out, before the file upload's own
    callback sees it gone. Reopened, the drawer shows them (a failed one with retry and remove).
  - A failure while the drawer is closed is a toast ("Could not upload "name": …"); with the drawer open the file
    upload shows it.
- The actions: per row download (the file as it is) and delete (icons in the row); "Delete" for the selected rows; a
  menu "Download" (its menus have no submenus):
  - In the selection bar: "Selected file" while one is selected (the file as it is; a `singleRowAction` shown in the
    toolbar only, not in the context menu, where the row's own "Download" is) and "Selected file as GZ" (the file
    gzipped, `<name>.gz`, `createGzip()` of `@local/archive`; gzip holds one file, so only for a single one);
    a separator; "Selected files as ZIP" and "… as TAR.GZ" ("Selected file as …" while one is selected: the label
    reads the selection, the data table reads it again when the selection changes); a separator; "All files as ZIP"
    and "… as TAR.GZ".
  - In the bar (without a selection): "All files as ZIP" and "… as TAR.GZ".
  - In the context menu of a row: the row's "Download" (the file as it is, one click like its icon), and the menu
    "Download" as a submenu, with what applies there ("Selected file as GZ", the archives, "All files"; a right-click
    selects the row): so the formats are at the row too, and its icon stays one click.
  - "All files": every file of the service, not only the page (its failure a toast). The data table shows a general
    action only in the bar and a selection's only in the selection bar, so they are there twice: a general action,
    and in the selection bar a `multiRowAction` that ignores the selected rows (not in the context menu, where the
    general one is). The table leaves out a separator with nothing before it.
  - The files download as one archive, made in the browser, also a single one (the format was chosen): a ZIP
    (`download.zip`, `createZip()`; every system opens it without a tool) or a gzipped TAR (`download.tar.gz`,
    `createTar()`), of `@local/archive` (`ARCHIVES`). Each file is fetched from its `url` while it is packed (the page's
    cookies on its own server; another one needs CORS), its date the upload's. A toast while packing ("Packing 3
    files as ZIP…", the GZ too), then done, or the error (a file that cannot be fetched: its name and status; nothing
    is saved).
- Delete asks first (critical, the names listed when several), in a scope (the dialog stays until the files are
  deleted), then a toast: deleted, or the error's message.
- The build: one ES module with everything in it (React and the components; minified, `process.env.NODE_ENV` set), so
  a page without a bundler loads a single file.

## Layout

- `src/main/index.ts`: the one entry (`createUploadManagerClass` and the types, flat).
- `src/main/api/`: `upload-manager.ts`, `texts.ts`, `i18n.ts` (a verbatim copy of `frontend/i18n.md`).
- `src/main/core/`: `uploaded-files.ts` (the rows, the size classes, the page of a query), `texts.ts` (the
  localizer), `utils.ts` (`constant`).
- `src/main/element/`: the factory (`create-upload-manager-class.ts`, with the shared parts), the element
  (`upload-manager-element-base.ts`), the icons (Tabler), the internal tags.
- `src/main/texts/en.ts`: the English texts, the master of `locales/`.
- `src/test/`: the rows and queries, the texts against the master, the element in jsdom (with a made-up service: the
  list, compact paging, `defaultService`, the downloads as a ZIP and a TAR.GZ with `fetch` stubbed, a failed one, a drop on the
  dropzone); `setup.ts`: jsdom polyfills (the data table's and the file upload's).
- `src/demo/` + `index.html`: the demo (`npm run dev`): `upload-manager-demo.ts` (a light DOM custom element,
  registered by the page as `upload-manager-demo`; the root page shows it under Internals, "Data"), with
  `fake-service.ts` (120 made-up files, the server's behavior switchable: works, slow, fails; and the upload's position: inline, drawer), `i18n.ts` (i18next with
  MessageFormat 2 and the translations of all five namespaces; i18next only in the demo, a dev dependency), `ui/` (the
  design language), `demo.css` (the manager's height limited to `15rem`, about five rows, so its rows scroll).
- Commands: `npm run dev`, `npm run build`, `npm run typecheck`, `npm test`, `npm run format`.

## Todo

- The themes of the components inside (the accent of the page; today their default themes, a neutral accent): an
  option `themes` of the class config, one optional key per component (`dataTable`, `fileUpload`, `dialogs`; toasts
  have no accent), passed to their classes; the demo with the page's accent (`var(--ui-color-accent)`).
- A page of the documentation site (`docs/index.mdx`, see `packages/docs/AGENTS.md`).
- A React wrapper (`/react`), when an app needs it.
