import type { ArchiveEntry } from '@local/archive';
import { createGzip, createTar, createZip } from '@local/archive';
import type { CreateTableController, DataTableElement, TableController } from '@local/data-table';
import {
  dateRangeFilter,
  defineColumns,
  defineFilters,
  generalAction,
  multiRowAction,
  selectFilter,
  singleRowAction,
  textFilter,
} from '@local/data-table';
import type { createDialogsController } from '@local/dialogs';
import { h } from '@local/dialogs/dom';
import type { ToastsController } from '@local/toasts';
import type { FileUploadElement } from '@local/ui-elements/file-upload';

import type { I18nAdapter } from '../api/i18n.js';
import type { UploadManagerElement, UploadMode, UploadPosition, UploadService } from '../api/upload-manager.js';
import type { Localizer } from '../core/texts.js';
import { createLocalizer } from '../core/texts.js';
import type { UploadedFileRow } from '../core/uploaded-files.js';
import { DEFAULT_FILE_TYPES, pageOfFiles, rowsOf, SIZE_CLASSES } from '../core/uploaded-files.js';
import { constant } from '../core/utils.js';
import { createIcon } from './icons.js';
import { createRenameField } from './rename-field.js';

export type { ManagedUpload, UploadManagerParts };
export { UploadManagerElementBase };

// What every element of one class shares: the internal elements (registered once per class), the dialogs and toasts.
type UploadManagerParts = {
  readonly i18n: I18nAdapter | undefined;
  readonly tableTag: string;
  readonly createTableController: CreateTableController<Node>;
  readonly uploadTag: string;
  readonly dialogs: ReturnType<typeof createDialogsController<Node>>;
  readonly toasts: ToastsController<string | Node>;
  // The class config's: the service of an element whose app sets none.
  readonly defaultService: ((element: UploadManagerElement) => UploadService | null) | undefined;
  // The stylesheet of the staged files' buttons, in the data table's look.
  readonly buttonStyles: string;
};

// The manager's file upload (the internal class of `createParts`): `goHome` puts it back into its manager when the
// drawer it is in leaves the page.
type ManagedUpload = FileUploadElement & { goHome: (() => void) | null; clearFiles: () => void };

const UPLOAD_POSITIONS = constant(['inline', 'drawer'] as const satisfies readonly UploadPosition[]);

const isUploadPosition = (value: unknown): value is UploadPosition =>
  (UPLOAD_POSITIONS as readonly unknown[]).includes(value);

const UPLOAD_MODES = constant(['direct', 'staged'] as const satisfies readonly UploadMode[]);

const isUploadMode = (value: unknown): value is UploadMode => (UPLOAD_MODES as readonly unknown[]).includes(value);

const SIZE_TEXTS = constant({ small: 'sizeSmall', medium: 'sizeMedium', large: 'sizeLarge' } as const);

// The properties that an app may set before the element is upgraded (see `#upgradeProperty`).
const PROPERTIES = constant(
  [
    'heading',
    'service',
    'uploadPosition',
    'uploadMode',
    'fileTypes',
  ] as const satisfies readonly (keyof UploadManagerElement)[],
);

// The archives the files download as: a ZIP (every system opens it without a tool) and a gzipped TAR.
type ArchiveFormat = 'zip' | 'tgz';

const ARCHIVE_FORMATS: readonly ArchiveFormat[] = ['zip', 'tgz'];

const ARCHIVES = constant(
  {
    zip: { label: 'ZIP', name: 'download.zip', create: (entries: AsyncIterable<ArchiveEntry>) => createZip(entries) },
    tgz: {
      label: 'TAR.GZ',
      name: 'download.tar.gz',
      create: (entries: AsyncIterable<ArchiveEntry>) => createTar(entries, { gzip: true }),
    },
  } as const,
);

const PAGE_SIZE = 25;

const PAGE_SIZE_OPTIONS = constant([10, 25, 50, 100]);

// From top to bottom: the table, the upload (its dropzone at its top, its list of running uploads below it), the
// staged files' buttons, a little apart. The element grows with its uploads: the table keeps its height, the upload
// grows below it. The height limits: the table's `40rem` (the part `table`; a rule of the page wins, e.g.
// `upload-manager::part(table) { max-height: 15rem; }`), then its rows scroll; the upload's `15rem`, then its list
// scrolls (the file upload is never lower than its dropzone). The table's host is a flex column: its root's
// `max-height: 100%` does not resolve in an element without a definite height.
const STYLES = `
  :host { display: flex; flex-direction: column; gap: 0.5rem; }
  :host([hidden]) { display: none; }
  [data-data-table-host] { display: flex; flex-direction: column; min-height: 0; max-height: 40rem; }
  .upload-manager__upload { max-height: 15rem; }
`;

/**
 * The files of one place (from its service): a data table (search, filters by name, size, date and author, sorting, paging),
 * a dropzone below it for uploads, download, and delete with a confirmation, with toasts for what happened. The base class of
 * every class that `createUploadManagerClass` creates; the app registers its class under a tag of its choice.
 *
 * @csspart table - The data table of the files (its height limit: `max-height`, `40rem` by default).
 * @customElement
 */
class UploadManagerElementBase extends HTMLElement implements UploadManagerElement {
  static readonly observedAttributes: readonly string[] = ['heading', 'upload-position', 'upload-mode'];

  readonly #parts: UploadManagerParts;
  readonly #shadow: ShadowRoot;
  readonly #upload: ManagedUpload;
  readonly #table: DataTableElement<Node>;
  // Staged, below the dropzone: "Add files" and "Discard" while files are staged.
  readonly #staged: HTMLElement;
  readonly #add: HTMLButtonElement;
  readonly #discard: HTMLButtonElement;
  #service: UploadService | null = null;
  #fileTypes: readonly string[] = DEFAULT_FILE_TYPES;
  // The service the element uses now (its own, or the class config's default).
  #current: UploadService | null = null;
  #currentMode: UploadMode = 'direct';
  #controller: TableController<UploadedFileRow, Node> | undefined;

  constructor(parts: UploadManagerParts) {
    super();

    this.#parts = parts;

    const shadow = this.attachShadow({ mode: 'open' });

    this.#shadow = shadow;

    const style = document.createElement('style');

    style.textContent = STYLES + parts.buttonStyles;
    // The dropzone: each file goes to the service at once (no staging), and the table loads again after each one. An
    // uploaded file then leaves the dropzone's list by itself (it is in the table); a failed one stays there.
    this.#upload = document.createElement(parts.uploadTag) as ManagedUpload;
    this.#upload.multiple = true;
    this.#upload.classList.add('upload-manager__upload');
    this.#upload.dropzonePosition = 'top';
    this.#upload.removeDone = true;
    this.#upload.goHome = () => this.#parkUpload();
    this.#table = document.createElement(parts.tableTag) as DataTableElement<Node>;
    // Compact: the pager in the toolbar, on the search's line (its range has the total), 10 rows a page.
    this.#table.setAttribute('part', 'table');
    this.#table.searchable = true;
    this.#table.reloadable = true;
    this.#table.density = 'compact';
    this.#table.pagerPosition = 'toolbar';
    this.#table.pageSizeOptions = PAGE_SIZE_OPTIONS;
    this.#table.pageSize = PAGE_SIZE;
    this.#add = button('primary');
    this.#discard = button('secondary');
    this.#add.addEventListener('click', () => void this.#addStaged());
    this.#discard.addEventListener('click', () => void this.#discardStaged());
    this.#staged = h('div', { class: 'upload-manager__staged', hidden: true }, this.#discard, this.#add) as HTMLElement;
    this.#upload.addEventListener('change', () => this.#renderStaged());
    shadow.append(style, this.#table, this.#upload, this.#staged);

    for (const property of PROPERTIES) {
      this.#upgradeProperty(property);
    }
  }

  get heading(): string {
    return this.getAttribute('heading') ?? '';
  }

  set heading(value: string) {
    this.setAttribute('heading', value);
  }

  get service(): UploadService | null {
    return this.#service;
  }

  set service(value: UploadService | null) {
    this.#service = value;
    this.#setup();
  }

  get uploadPosition(): UploadPosition {
    const value = this.getAttribute('upload-position');

    return isUploadPosition(value) ? value : 'inline';
  }

  set uploadPosition(value: UploadPosition) {
    if (!isUploadPosition(value)) {
      throw new RangeError(`Invalid uploadPosition: ${String(value)}`);
    }

    this.setAttribute('upload-position', value);
  }

  get uploadMode(): UploadMode {
    const value = this.getAttribute('upload-mode');

    return isUploadMode(value) ? value : 'direct';
  }

  set uploadMode(value: UploadMode) {
    if (!isUploadMode(value)) {
      throw new RangeError(`Invalid uploadMode: ${String(value)}`);
    }

    this.setAttribute('upload-mode', value);
  }

  get fileTypes(): readonly string[] {
    return this.#fileTypes;
  }

  // A copy in capitals (the column's); the table is set up again.
  set fileTypes(value: readonly string[]) {
    this.#fileTypes = Object.freeze(value.map((type) => type.toUpperCase()));
    this.#setup();
  }

  reload(): void {
    this.#controller?.reload();
  }

  // Another heading (or an attribute of a subclass that its `defaultService` reads, e.g. XWiki's `page`): the table
  // starts again (its first page).
  attributeChangedCallback(): void {
    this.#setup();
  }

  connectedCallback(): void {
    if (this.#controller === undefined) {
      this.#setup();
    }
  }

  // Off the page (not only moved): the staged files are discarded.
  disconnectedCallback(): void {
    queueMicrotask(() => {
      if (!this.isConnected) {
        this.#forgetStaged();
      }
    });
  }

  // A property set before the element was upgraded is an own property of the instance that hides our accessor.
  #upgradeProperty(property: string): void {
    if (Object.hasOwn(this, property)) {
      const value: unknown = Reflect.get(this, property);

      Reflect.deleteProperty(this, property);
      Reflect.set(this, property, value);
    }
  }

  // Only while on the page: an element that is only created (e.g. before its properties are set) loads nothing.
  #setup(): void {
    if (!this.isConnected) {
      return;
    }

    const service = this.#service ?? this.#parts.defaultService?.(this) ?? null;
    const staged = this.uploadMode === 'staged';

    if (staged && service !== null && service.commit === undefined) {
      throw new TypeError('uploadMode "staged" needs the service\'s commit');
    }

    // Another service or mode: what is staged for the old one is discarded.
    if (service !== this.#current || this.uploadMode !== this.#currentMode) {
      this.#forgetStaged();
    }

    this.#current = service;
    this.#currentMode = this.uploadMode;
    // Staged, an uploaded file stays in the list until it is added or discarded.
    this.#upload.removeDone = !staged;

    // Without a service the element is empty (no dropzone either).
    this.#controller = service === null ? undefined : this.#createController(service);
    this.#parkUpload();
    this.#upload.upload = service === null
      ? null
      : async (params) => {
        let id: string | void;

        try {
          id = await service.upload(params);
        } catch (error) {
          // The drawer is closed: the file upload's own message is not on screen.
          if (this.#upload.parentNode === this.#shadow && this.uploadPosition === 'drawer') {
            this.#parts.toasts.error({
              message: this.#texts().text('uploadFailed', { name: params.file.name, error: messageOf(error) }),
            });
          }

          throw error;
        }

        if (staged) {
          return id ?? params.file.name;
        }

        this.reload();

        return undefined;
      };
    this.#table.controller = this.#controller as TableController<unknown, Node> | undefined;
    this.#renderStaged();
  }

  // The ids of the staged files (the uploaded ones), and whether one is still on its way or failed.
  #stagedState(): { ids: string[]; unfinished: boolean } {
    const items = this.#upload.items;

    return {
      ids: items.flatMap((item) => (item.status === 'done' && item.result !== undefined ? [item.result] : [])),
      unfinished: items.some((item) => item.status !== 'done' && item.status !== 'rejected'),
    };
  }

  // The buttons below the dropzone: staged and inline, while there are files.
  #renderStaged(): void {
    const { text } = this.#texts();
    const { ids } = this.#stagedState();
    const shown = this.uploadMode === 'staged' && this.uploadPosition === 'inline' && this.#controller !== undefined
      && this.#upload.items.length > 0;

    this.#staged.hidden = !shown;
    this.#add.textContent = text('addFiles', { count: ids.length });
    this.#discard.textContent = text('discardFiles', null);
  }

  // Adds the staged files (the service's `commit`): a toast, the list emptied, the table loaded again. Not while one
  // is unfinished: the message below the dropzone, or the drawer's note (`refuse`). Resolves whether they were added.
  async #commitStaged(refuse: (message: string) => void): Promise<boolean> {
    const { text } = this.#texts();
    const { ids, unfinished } = this.#stagedState();
    const service = this.#current;

    if (unfinished) {
      refuse(text('stagedPending', null));

      return false;
    }

    if (ids.length === 0 || service === null) {
      return true;
    }

    try {
      await service.commit?.(ids);
    } catch (error) {
      refuse(text('addFailed', { error: messageOf(error) }));

      return false;
    }

    this.#upload.clearFiles();
    this.#parts.toasts.success({ message: text('added', { count: ids.length }) });
    this.reload();

    return true;
  }

  async #addStaged(): Promise<void> {
    this.#upload.error = '';
    await this.#commitStaged((message) => {
      this.#upload.error = message;
    });
  }

  #discardStaged(): void {
    this.#upload.error = '';
    this.#forgetStaged();
  }

  // The staged files discarded at the service (its failure ignored: they are forgotten anyway), the list emptied.
  #forgetStaged(): void {
    const { ids } = this.#stagedState();

    if (this.#upload.items.length === 0) {
      return;
    }

    if (ids.length > 0) {
      void this.#current?.discard?.(ids).catch(() => {});
    }

    this.#upload.clearFiles();
  }

  // New each time: the texts follow the language (the table calls its text functions again when it changes).
  #texts(): Localizer {
    return createLocalizer(this.#parts.i18n);
  }

  #createController(service: UploadService): TableController<UploadedFileRow, Node> {
    const text: Localizer['text'] = (key, params) => this.#texts().text(key, params);
    const heading = this.heading;

    const columns = defineColumns<UploadedFileRow>([
      {
        key: 'name',
        header: () => text('columnName', null),
        width: 3,
        sortable: true,
        render: (row) => h('a', { href: row.url, download: row.name }, row.name),
      },
      { key: 'type', header: () => text('columnType', null), width: 1, sortable: true },
      {
        key: 'size',
        header: () => text('columnSize', null),
        width: 1.2,
        sortable: true,
        align: 'end',
        render: (row) => this.#texts().formatSize(row.size),
      },
      {
        key: 'date',
        header: () => text('columnDate', null),
        width: 2,
        sortable: true,
        wrap: true,
        render: (row) => this.#texts().formatDate(row.date),
      },
      {
        key: 'author',
        header: () => text('columnAuthor', null),
        width: 1.5,
        sortable: true,
      },
    ]);

    // The size classes' labels in the language the table was set up in.
    const filters = defineFilters({
      name: textFilter(),
      ...(this.#fileTypes.length === 0 ? {} : { type: selectFilter({ options: this.#fileTypes, multiple: true }) }),
      size: selectFilter({
        options: SIZE_CLASSES.map(({ value }) => ({ value, label: text(SIZE_TEXTS[value], null) })),
        multiple: true,
      }),
      date: dateRangeFilter(),
      author: textFilter(),
    });

    return this.#parts.createTableController<UploadedFileRow>({
      source: async (query, signal) => pageOfFiles(rowsOf(await service.list(signal)), query),
      rowKey: 'name',
      ...(heading === '' ? {} : { title: heading }),
      empty: () => text('empty', null),
      defaultSort: { key: 'name', direction: 'asc' },
      columns,
      filters,
      actions: [
        // Only with the upload in a drawer: inline, the dropzone is on screen.
        ...(this.uploadPosition === 'drawer'
          ? [
            generalAction('upload', () => this.#openUploadDrawer(), {
              label: () => text('upload', null),
              icon: () => createIcon('upload'),
              variant: 'primary',
            }),
          ]
          : []),
        // The selected files in the selection bar (one also as it is), all files in the bar (each place shows only
        // its own items), in each format.
        {
          type: 'menu',
          key: 'download',
          label: () => text('download', null),
          icon: () => createIcon('download'),
          actions: [
            // Not in the context menu: the row's own "Download" is there.
            singleRowAction<UploadedFileRow>('download-selected-file', download, {
              label: () => text('downloadSelectedFile', null),
              show: 'toolbar',
              contextMenu: false,
            }),
            // gzip holds one file: only for a single one.
            singleRowAction<UploadedFileRow>('download-selected-file-gz', (row) => this.#downloadGzipped(row), {
              label: () => text('downloadSelectedFileGz', null),
              show: 'toolbar',
            }),
            // Between the single file's items and the archives (the table leaves it out when nothing comes before it).
            { type: 'separator' },
            ...ARCHIVE_FORMATS.map((format) =>
              multiRowAction<UploadedFileRow>(`download-selected-${format}`, (rows) => this.#download(rows, format), {
                // "Selected file as ZIP" while one is selected (the table reads the labels again when it changes).
                label: () =>
                  text('downloadSelected', {
                    count: this.#controller?.getSelectedRows().length ?? 0,
                    format: ARCHIVES[format].label,
                  }),
              })
            ),
            { type: 'separator' },
            // All files in both bars: a general action shows only without a selection, so in the selection bar the
            // same as an action of the selected rows, which ignores them (not in the context menu: the general one
            // is there).
            ...ARCHIVE_FORMATS.flatMap((format) => [
              generalAction(`download-all-${format}`, () => this.#downloadAll(service, format), {
                label: () => text('downloadAll', { format: ARCHIVES[format].label }),
              }),
              multiRowAction<UploadedFileRow>(
                `download-all-${format}-with-selection`,
                () => this.#downloadAll(service, format),
                {
                  label: () => text('downloadAll', { format: ARCHIVES[format].label }),
                  contextMenu: false,
                },
              ),
            ]),
          ],
        },
        multiRowAction<UploadedFileRow>('delete', (rows) => this.#delete(service, rows), {
          label: () => text('delete', null),
          icon: () => createIcon('delete'),
          variant: 'danger',
        }),
        singleRowAction<UploadedFileRow>('download-one', download, {
          icon: () => createIcon('download'),
          tip: () => text('download', null),
          show: 'column',
        }),
        // Only where the service can rename.
        ...(service.rename === undefined
          ? []
          : [
            singleRowAction<UploadedFileRow>('rename', (row) => this.#rename(service, row), {
              icon: () => createIcon('rename'),
              label: () => text('rename', null),
              tip: () => text('renameTitle', null),
              show: 'column',
            }),
          ]),
        singleRowAction<UploadedFileRow>('delete-one', (row) => this.#delete(service, [row]), {
          icon: () => createIcon('delete'),
          tip: () => text('deleteOne', null),
          show: 'column',
        }),
      ],
    });
  }

  // The file upload in the manager's shadow root: below the table (inline, compact), or hidden while the drawer is
  // closed, so its running uploads go on (they would abort off the page) and the drawer shows them again.
  #parkUpload(): void {
    if (this.#upload.parentNode !== this.#shadow) {
      this.#shadow.insertBefore(this.#upload, this.#staged);
    }

    this.#upload.density = 'compact';
    // Without a service (no table either), or while it waits for the drawer.
    this.#upload.hidden = this.#controller === undefined || this.uploadPosition === 'drawer';
  }

  // The drawer with the file upload (normal density: it has the room). Closing it puts the upload back, after the
  // drawer's slide-out (`goHome`).
  async #openUploadDrawer(): Promise<void> {
    const { text } = this.#texts();

    this.#upload.hidden = false;
    this.#upload.density = 'normal';

    if (this.uploadMode === 'direct') {
      await this.#parts.dialogs.info({
        surface: 'drawer',
        icon: false,
        title: text('uploadTitle', null),
        content: this.#upload,
        buttons: { ok: text('close', null) },
      });

      return;
    }

    // Staged: Apply adds the files, Cancel (also Escape, ×) discards them, after a question when there are some.
    const form = this.#parts.dialogs.form({
      surface: 'drawer',
      title: text('uploadTitle', null),
      content: this.#upload,
      buttons: { confirm: text('apply', null) },
      guardClose: true,
    });

    for await (const attempt of form) {
      if (attempt.kind === 'close') {
        const discard = this.#upload.items.length === 0 || (await attempt.askDiscard());

        if (discard) {
          this.#forgetStaged();
          attempt.accept();
        } else {
          attempt.reject();
        }
      } else if (await this.#commitStaged((message) => attempt.reject(message))) {
        attempt.accept();
      }
    }
  }

  // Every file of the service, not only the page.
  async #downloadAll(service: UploadService, format: ArchiveFormat): Promise<void> {
    let rows: readonly UploadedFileRow[];

    try {
      rows = rowsOf(await service.list(new AbortController().signal));
    } catch (error) {
      this.#parts.toasts.error({ message: this.#texts().text('downloadFailed', { error: messageOf(error) }) });

      return;
    }

    await this.#download(rows, format);
  }

  // The files as one archive made here, also a single one (the format was chosen; the row's own button downloads it
  // as it is), each file fetched from its URL while it is packed, with a toast while packing, then done or the error.
  async #download(rows: readonly UploadedFileRow[], format: ArchiveFormat): Promise<void> {
    const { text } = this.#texts();
    const { label, name, create } = ARCHIVES[format];
    const count = rows.length;

    try {
      const archive = await this.#parts.toasts.promise(create(fetched(rows)), {
        loading: { message: text('packing', { count, format: label }) },
        success: { message: text('packed', { count, format: label }) },
        error: (error) => ({ message: text('downloadFailed', { error: messageOf(error) }) }),
      });

      save(archive, name);
    } catch {
      // Told by the toast.
    }
  }

  // One file gzipped (`<name>.gz`), with a toast while packing, then done or the error.
  async #downloadGzipped(row: UploadedFileRow): Promise<void> {
    const { text } = this.#texts();

    try {
      const gzipped = await this.#parts.toasts.promise(gzip(row), {
        loading: { message: text('packing', { count: 1, format: 'GZ' }) },
        success: { message: text('packed', { count: 1, format: 'GZ' }) },
        error: (error) => ({ message: text('downloadFailed', { error: messageOf(error) }) }),
      });

      save(gzipped, `${row.name}.gz`);
    } catch {
      // Told by the toast.
    }
  }

  // The name in a form dialog, preselected without its extension; it stays open until the service renamed it, a
  // refusal its note. An empty name is refused, the same name changes nothing.
  async #rename(service: UploadService, row: UploadedFileRow): Promise<void> {
    const { text } = this.#texts();
    const field = createRenameField(row.name, text('renameName', null));
    const form = this.#parts.dialogs.form({
      title: text('renameTitle', null),
      content: field.host,
      buttons: { confirm: text('rename', null) },
    });
    let renamed: string | undefined;

    requestAnimationFrame(() => field.input.focus());

    for await (const attempt of form) {
      const name = field.input.value.trim();

      if (name === '') {
        attempt.reject(text('renameEmpty', null));
        continue;
      }

      try {
        if (name !== row.name) {
          await service.rename?.(row.name, name);
          renamed = name;
        }

        attempt.accept();
      } catch (error) {
        attempt.reject(messageOf(error));
      }
    }

    if (renamed !== undefined) {
      this.#parts.toasts.success({ message: text('renamed', { name: renamed }) });
      this.reload();
    }
  }

  // Asks first (critical: no confirm on Enter); the dialog stays open until the files are deleted (a scope).
  async #delete(service: UploadService, rows: readonly UploadedFileRow[]): Promise<void> {
    const { text } = this.#texts();
    const names = rows.map((row) => row.name);
    const count = names.length;
    using scope = this.#parts.dialogs.scope();

    const answer = await scope.confirm({
      critical: true,
      title: text('deleteTitle', { count }),
      content: count === 1
        ? text('deleteQuestion', { name: names[0] ?? '' })
        : h(
          'div',
          null,
          h('p', null, text('deleteQuestionMany', { count })),
          h('ul', null, ...names.map((name) => h('li', null, name))),
        ),
      buttons: { confirm: text('delete', null) },
    });

    if (answer.canceled) {
      return;
    }

    try {
      await Promise.all(names.map((name) => service.delete(name)));
      this.#parts.toasts.success({ message: text('deleted', { count }) });
    } catch (error) {
      this.#parts.toasts.error({
        message: text('deleteFailed', { error: error instanceof Error ? error.message : String(error) }),
      });
    } finally {
      this.#controller?.clearRowSelection();
      this.reload();
    }
  }
}

// The files of the rows for the ZIP, each fetched only when it is packed (the page's cookies go along on its own
// server; another one needs CORS).
async function* fetched(rows: readonly UploadedFileRow[]): AsyncGenerator<ArchiveEntry> {
  for (const row of rows) {
    const response = await fetch(row.url);

    if (!response.ok) {
      throw new Error(`${row.name}: ${response.status} ${response.statusText}`.trim());
    }

    yield { name: row.name, data: await response.blob(), date: row.date };
  }
}

// The file of a row, fetched from its URL and gzipped.
async function gzip(row: UploadedFileRow): Promise<Blob> {
  const response = await fetch(row.url);

  if (!response.ok) {
    throw new Error(`${row.name}: ${response.status} ${response.statusText}`.trim());
  }

  return createGzip(await response.blob());
}

// A made file, saved by a link to its object URL (released after the click has taken it).
function save(blob: Blob, name: string): void {
  const link = document.createElement('a');

  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// A button below the dropzone.
function button(variant: 'primary' | 'secondary'): HTMLButtonElement {
  const element = document.createElement('button');

  element.type = 'button';
  element.className = 'upload-manager__button';
  element.dataset['variant'] = variant;

  return element;
}

// A link with `download`, clicked by script.
function download(row: UploadedFileRow): void {
  const link = document.createElement('a');

  link.href = row.url;
  link.download = row.name;
  link.click();
}
