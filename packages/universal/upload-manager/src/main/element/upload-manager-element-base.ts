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
import type { FileUploadElement } from '@local/file-upload';
import type { ToastsController } from '@local/toasts';

import type { I18nAdapter } from '../api/i18n.js';
import type { UploadManagerElement, UploadPosition, UploadService } from '../api/upload-manager.js';
import type { Localizer } from '../core/texts.js';
import { createLocalizer } from '../core/texts.js';
import type { UploadedFileRow } from '../core/uploaded-files.js';
import { pageOfFiles, rowsOf, SIZE_CLASSES } from '../core/uploaded-files.js';
import { constant } from '../core/utils.js';
import { createIcon } from './icons.js';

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
};

// The manager's file upload (the internal class of `createParts`): `goHome` puts it back into its manager when the
// drawer it is in leaves the page.
type ManagedUpload = FileUploadElement & { goHome: (() => void) | null };

const UPLOAD_POSITIONS = constant(['inline', 'drawer'] as const satisfies readonly UploadPosition[]);

const isUploadPosition = (value: unknown): value is UploadPosition =>
  (UPLOAD_POSITIONS as readonly unknown[]).includes(value);

const SIZE_TEXTS = constant({ small: 'sizeSmall', medium: 'sizeMedium', large: 'sizeLarge' } as const);

// The properties that an app may set before the element is upgraded (see `#upgradeProperty`).
const PROPERTIES = constant(
  ['heading', 'service', 'uploadPosition'] as const satisfies readonly (keyof UploadManagerElement)[],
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

// The table, and the dropzone below it, a little apart (like the file upload's own drop line below its list: the
// uploaded files, the running uploads, where to drop more); with the upload in a drawer, the table alone (the hidden
// upload takes no row). The element's height is limited (a rule of the page wins over
// `:host`): the dropzone keeps its height, the table gets the rest, and its rows scroll.
const STYLES = `
  :host { display: grid; grid-template-rows: minmax(0, 1fr) auto; gap: 0.5rem; max-height: 40rem; }
  :host([hidden]) { display: none; }
`;

/**
 * The files of one place (from its service): a data table (search, filters by name, size, date and author, sorting, paging),
 * a dropzone below it for uploads, download, and delete with a confirmation, with toasts for what happened. The base class of
 * every class that `createUploadManagerClass` creates; the app registers its class under a tag of its choice.
 *
 * @customElement
 */
class UploadManagerElementBase extends HTMLElement implements UploadManagerElement {
  static readonly observedAttributes: readonly string[] = ['heading', 'upload-position'];

  readonly #parts: UploadManagerParts;
  readonly #shadow: ShadowRoot;
  readonly #upload: ManagedUpload;
  readonly #table: DataTableElement<Node>;
  #service: UploadService | null = null;
  #controller: TableController<UploadedFileRow, Node> | undefined;

  constructor(parts: UploadManagerParts) {
    super();

    this.#parts = parts;

    const shadow = this.attachShadow({ mode: 'open' });

    this.#shadow = shadow;

    const style = document.createElement('style');

    style.textContent = STYLES;
    // The dropzone: each file goes to the service at once (no staging), and the table loads again after each one. An
    // uploaded file then leaves the dropzone's list by itself (it is in the table); a failed one stays there.
    this.#upload = document.createElement(parts.uploadTag) as ManagedUpload;
    this.#upload.multiple = true;
    this.#upload.removeDone = true;
    this.#upload.goHome = () => this.#parkUpload();
    this.#table = document.createElement(parts.tableTag) as DataTableElement<Node>;
    // Compact: the pager in the toolbar, on the search's line (its range has the total), 10 rows a page.
    this.#table.searchable = true;
    this.#table.reloadable = true;
    this.#table.density = 'compact';
    this.#table.pagerPosition = 'toolbar';
    this.#table.pageSizeOptions = PAGE_SIZE_OPTIONS;
    this.#table.pageSize = PAGE_SIZE;
    shadow.append(style, this.#table, this.#upload);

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

    // Without a service the element is empty (no dropzone either).
    this.#controller = service === null ? undefined : this.#createController(service);
    this.#parkUpload();
    this.#upload.upload = service === null
      ? null
      : async (params) => {
        try {
          await service.upload(params);
        } catch (error) {
          // The drawer is closed: the file upload's own message is not on screen.
          if (this.#upload.parentNode === this.#shadow && this.uploadPosition === 'drawer') {
            this.#parts.toasts.error({
              message: this.#texts().text('uploadFailed', { name: params.file.name, error: messageOf(error) }),
            });
          }

          throw error;
        }

        this.reload();
      };
    this.#table.controller = this.#controller as TableController<unknown, Node> | undefined;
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
      this.#shadow.append(this.#upload);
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

    await this.#parts.dialogs.info({
      surface: 'drawer',
      icon: false,
      title: text('uploadTitle', null),
      content: this.#upload,
      buttons: { ok: text('close', null) },
    });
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

// A link with `download`, clicked by script.
function download(row: UploadedFileRow): void {
  const link = document.createElement('a');

  link.href = row.url;
  link.download = row.name;
  link.click();
}
