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

import type { AttachmentRow } from '../core/attachments.js';
import { pageOfAttachments, rowsOf, SIZE_CLASSES } from '../core/attachments.js';
import { createRestAttachmentService } from '../core/rest.js';
import type { Localizer } from '../core/texts.js';
import { createLocalizer } from '../core/texts.js';
import { constant } from '../core/utils.js';
import type { I18nAdapter, XWikiAttachmentManagerElement, XWikiAttachmentService } from '../index.js';
import { createIcon } from './icons.js';

export type { AttachmentManagerParts };
export { XWikiAttachmentManagerElementBase };

// What every element of one class shares: the internal elements (registered once per class), the dialogs and toasts.
type AttachmentManagerParts = {
  readonly i18n: I18nAdapter | undefined;
  readonly tableTag: string;
  readonly createTableController: CreateTableController<Node>;
  readonly uploadTag: string;
  readonly dialogs: ReturnType<typeof createDialogsController<Node>>;
  readonly toasts: ToastsController<string | Node>;
};

const SIZE_TEXTS = constant({ small: 'sizeSmall', medium: 'sizeMedium', large: 'sizeLarge' } as const);

// The properties that an app may set before the element is upgraded (see `#upgradeProperty`).
const PROPERTIES = constant(
  ['page', 'heading', 'service'] as const satisfies readonly (keyof XWikiAttachmentManagerElement)[],
);

const STYLES = ':host { display: block; } :host([hidden]) { display: none; }';

/**
 * The attachments of an XWiki page: a data table (search, filters by name, size, date and author, sorting, paging),
 * an upload in a drawer, download, and delete with a confirmation, with toasts for what happened. The base class of
 * every class that `createXWikiAttachmentManagerClass` creates; the app registers its class under a tag of its choice.
 *
 * @customElement
 */
class XWikiAttachmentManagerElementBase extends HTMLElement implements XWikiAttachmentManagerElement {
  static readonly observedAttributes = ['page', 'heading'] as const;

  readonly #parts: AttachmentManagerParts;
  readonly #table: DataTableElement<Node>;
  #service: XWikiAttachmentService | null = null;
  #controller: TableController<AttachmentRow, Node> | undefined;

  constructor(parts: AttachmentManagerParts) {
    super();

    this.#parts = parts;

    const shadow = this.attachShadow({ mode: 'open' });
    const style = document.createElement('style');

    style.textContent = STYLES;
    this.#table = document.createElement(parts.tableTag) as DataTableElement<Node>;
    this.#table.searchable = true;
    this.#table.reloadable = true;
    this.#table.showTotal = true;
    shadow.append(style, this.#table);

    for (const property of PROPERTIES) {
      this.#upgradeProperty(property);
    }
  }

  get page(): string {
    return this.getAttribute('page') ?? '';
  }

  set page(value: string) {
    this.setAttribute('page', value);
  }

  get heading(): string {
    return this.getAttribute('heading') ?? '';
  }

  set heading(value: string) {
    this.setAttribute('heading', value);
  }

  get service(): XWikiAttachmentService | null {
    return this.#service;
  }

  set service(value: XWikiAttachmentService | null) {
    this.#service = value;
    this.#setup();
  }

  reload(): void {
    this.#controller?.reload();
  }

  // Another page or heading: the table starts again (its title, its first page).
  attributeChangedCallback(): void {
    this.#setup();
  }

  connectedCallback(): void {
    if (this.#controller === undefined) {
      this.#setup();
    }
  }

  // A property set before the element was upgraded is an own property of the instance that hides our accessor.
  #upgradeProperty(property: (typeof PROPERTIES)[number]): void {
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

    this.#controller = this.#createController(this.#service ?? createRestAttachmentService(this.page));
    this.#table.controller = this.#controller as TableController<unknown, Node>;
  }

  // New each time: the texts follow the language (the table calls its text functions again when it changes).
  #texts(): Localizer {
    return createLocalizer(this.#parts.i18n);
  }

  #createController(service: XWikiAttachmentService): TableController<AttachmentRow, Node> {
    const text: Localizer['text'] = (key, params) => this.#texts().text(key, params);
    const heading = this.heading;

    const columns = defineColumns<AttachmentRow>([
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
        render: (row) => row.authorName,
      },
      { key: 'version', header: () => text('columnVersion', null), width: 1, sortable: true, align: 'end' },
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

    return this.#parts.createTableController<AttachmentRow>({
      source: async (query, signal) => pageOfAttachments(rowsOf(await service.list(signal)), query),
      rowKey: 'name',
      ...(heading === '' ? {} : { title: heading }),
      empty: () => text('empty', null),
      defaultSort: { key: 'name', direction: 'asc' },
      columns,
      filters,
      actions: [
        generalAction('upload', () => this.#upload(service), {
          label: () => text('upload', null),
          icon: () => createIcon('upload'),
          variant: 'primary',
        }),
        multiRowAction<AttachmentRow>('delete', (rows) => this.#delete(service, rows), {
          label: () => text('delete', null),
          icon: () => createIcon('delete'),
          variant: 'danger',
        }),
        singleRowAction<AttachmentRow>('download', download, {
          icon: () => createIcon('download'),
          tip: () => text('download', null),
          show: 'column',
        }),
        singleRowAction<AttachmentRow>('delete-one', (row) => this.#delete(service, [row]), {
          icon: () => createIcon('delete'),
          tip: () => text('deleteOne', null),
          show: 'column',
        }),
      ],
    });
  }

  // A drawer with the file upload. The files go to XWiki at once (XWiki has no staging): the table loads again after
  // each one. "Done" closes the drawer; closing it cancels the uploads still running (the upload element is removed).
  async #upload(service: XWikiAttachmentService): Promise<void> {
    const { text } = this.#texts();
    const upload = document.createElement(this.#parts.uploadTag) as FileUploadElement;
    let count = 0;

    upload.multiple = true;
    upload.previews = true;
    upload.upload = async (params) => {
      await service.upload(params);
      count++;
      this.reload();
    };

    await this.#parts.dialogs.info({
      surface: 'drawer',
      width: 'wide',
      icon: false,
      title: text('uploadTitle', null),
      content: upload,
      buttons: { ok: text('uploadDone', null) },
    });

    if (count > 0) {
      this.#parts.toasts.success({ message: text('uploaded', { count }) });
    }
  }

  // Asks first (critical: no confirm on Enter); the dialog stays open until the files are deleted (a scope).
  async #delete(service: XWikiAttachmentService, rows: readonly AttachmentRow[]): Promise<void> {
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

// A link with `download`, clicked by script.
function download(row: AttachmentRow): void {
  const link = document.createElement('a');

  link.href = row.url;
  link.download = row.name;
  link.click();
}
