import type { PropertyValues, TemplateResult } from 'lit';
import { html, LitElement, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import type { Texts } from '../core/texts.js';
import { textsOf } from '../core/texts.js';
import type { CockpitTheme } from '../index.js';
import { closeAllIcon, closeIcon, closeOthersIcon, closeRightIcon, initialsIcon } from './icons.js';
import { Menu } from './menu.js';
import { menuPopup } from './menu-templates.js';
import { taskbarStyles } from './taskbar-styles.js';

export type { Task, TaskEventDetail, TaskMoveEventDetail };
export { taskbarTagFor };

// An entry of the taskbar: an open item. `icon`: SVG markup, drawn in `currentColor`. `closable: false`: no close
// button.
type Task = {
  id: string;
  title: string;
  icon?: string;
  closable?: boolean;
};

type TaskEventDetail = { id: string };

// `index`: the task's new place in `tasks` (counted after taking it out).
type TaskMoveEventDetail = { id: string; index: number };

// The entries of a task's context menu.
type TaskMenuEntry = 'close' | 'others' | 'right' | 'all';

// A pressed task. `slots`: every task's place when the drag started (empty until it has moved far enough); `from`, `to`:
// its old and its new index; `gap`: the room between two tasks.
type Drag = {
  id: string;
  task: HTMLElement;
  pointerId: number;
  startX: number;
  from: number;
  to: number;
  slots: { element: HTMLElement; left: number; width: number }[];
  gap: number;
};

// The taskbar (private, see `taskbarTagFor`): the open apps in a row, to switch between them and close them. It keeps
// no state: the host sets `tasks` (in the order to show) and `active`, and gets `task-select` and `task-close` (a
// `CustomEvent<{ id }>`, bubbling, not composed). The cockpit uses it below the open item (`taskbar: true`).
//
// - A toolbar: one tab stop (the active task), Left and Right (Home, End) move between its buttons; Delete closes the
//   focused task, so does a middle click.
// - A task's context menu (the right click, the ContextMenu key, Shift+F10): Close, Close others, Close to the right,
//   Close all (only with `allClosable`); the entries that would close nothing are left out. Each closed task is a
//   `task-close`, the active one last (so the host shows another one only once).
// - Reordering: a task is dragged sideways (pointer events: mouse, touch, pen; after 4px, so a click still   selects;
// the others slide aside; Escape cancels), or moved by Ctrl+Shift+Left/Right; then `task-move`.
// - Its look: its `theme` (the cockpit passes its own), else the defaults (the design language's values; its `--ui-*`
//   tokens are for demos only).
class TaskbarElement extends LitElement {
  static override properties = {
    tasks: { attribute: false },
    active: {},
    allClosable: { attribute: false },
    theme: { attribute: false },
    texts: { attribute: false },
  };

  declare tasks: readonly Task[];
  declare active: string | undefined;
  // Every task can be closed, the last one too (the cockpit's start page): the menu's "Close all".
  declare allClosable: boolean;
  // The look: the cockpit passes its own; alone, the defaults. Its stylesheet is built from it.
  declare theme: CockpitTheme;
  // The cockpit's texts (through its adapter).
  declare texts: Texts;
  readonly #themeSheet = new CSSStyleSheet();

  // A task was closed from inside: the focus goes to the active task once the host has removed it.
  #refocus = false;
  // A task moved by the keys: its button gets the focus back once the host has reordered (moving the node loses it).
  #refocusId: string | undefined;
  // A press on a task, until it is released: a drag once it has moved far enough.
  #drag: Drag | undefined;
  // The click that ends a drag does not select.
  #dragged = false;
  // The tasks' context menus, by task (made on first use; dropped with their task).
  readonly #menus = new Map<string, Menu>();
  #menuCount = 0;

  constructor() {
    super();
    this.tasks = [];
    this.active = undefined;
    this.allClosable = false;
    this.theme = {};
    this.texts = textsOf(undefined);
  }

  // The theme's stylesheet (see `theme`).
  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    const root = super.createRenderRoot();

    if (root instanceof ShadowRoot) {
      root.adoptedStyleSheets = [this.#themeSheet];
    }

    return root;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#endDrag(false);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('theme')) {
      this.#themeSheet.replaceSync(taskbarStyles(this.theme));
    }
  }

  protected override updated(changed: PropertyValues): void {
    for (const menu of this.#menus.values()) {
      menu.rendered();
    }

    if (changed.has('tasks') && this.#refocusId !== undefined) {
      this.renderRoot.querySelector<HTMLElement>(`.task-button[data-id="${CSS.escape(this.#refocusId)}"]`)?.focus();
      this.#refocusId = undefined;
    }

    if (changed.has('tasks') && this.#refocus) {
      this.#refocus = false;

      if (this.shadowRoot?.activeElement === null) {
        this.#buttons().find((button) => button.matches('.task-button[aria-pressed="true"]'))?.focus();
      }
    }

    if (changed.has('tasks') || changed.has('active')) {
      this.#reveal();
    }
  }

  // The active task scrolled into the bar's view (only the bar: `scrollIntoView` would scroll the page too).
  #reveal(): void {
    const bar = this.renderRoot.querySelector<HTMLElement>('.bar');
    const task = this.renderRoot.querySelector<HTMLElement>('.task[data-active]');

    if (bar === null || task === null) {
      return;
    }

    if (task.offsetLeft < bar.scrollLeft) {
      bar.scrollLeft = task.offsetLeft - 6;
    } else if (task.offsetLeft + task.offsetWidth > bar.scrollLeft + bar.clientWidth) {
      bar.scrollLeft = task.offsetLeft + task.offsetWidth - bar.clientWidth + 6;
    }
  }

  #buttons(): HTMLButtonElement[] {
    return [...this.renderRoot.querySelectorAll<HTMLButtonElement>('.bar button')];
  }

  #emit(type: 'task-select' | 'task-close', id: string): void {
    this.dispatchEvent(new CustomEvent<TaskEventDetail>(type, { detail: { id }, bubbles: true }));
  }

  #move(id: string, index: number): void {
    this.dispatchEvent(
      new CustomEvent<TaskMoveEventDetail>('task-move', { detail: { id, index }, bubbles: true }),
    );
  }

  // --- Dragging ------------------------------------------------------------------------------------------------------

  readonly #onPointerDown = (event: PointerEvent, id: string) => {
    if (event.button !== 0 || this.#drag !== undefined || (event.target as Element).closest('.task-close') !== null) {
      return;
    }

    const task = event.currentTarget as HTMLElement;

    this.#drag = { id, task, pointerId: event.pointerId, startX: event.clientX, from: 0, to: 0, slots: [], gap: 0 };
    addEventListener('pointermove', this.#onPointerMove);
    addEventListener('pointerup', this.#onPointerUp);
    addEventListener('pointercancel', this.#onPointerCancel);
    addEventListener('keydown', this.#onDragKey, true);
  };

  readonly #onPointerMove = (event: PointerEvent) => {
    const drag = this.#drag;

    if (drag === undefined || event.pointerId !== drag.pointerId) {
      return;
    }

    const dx = event.clientX - drag.startX;

    if (drag.slots.length === 0) {
      if (Math.abs(dx) < 4) {
        return;
      }

      // The drag starts: where every task is now.
      const tasks = [...this.renderRoot.querySelectorAll<HTMLElement>('.task')];

      drag.slots = tasks.map((element) => ({ element, left: element.offsetLeft, width: element.offsetWidth }));
      drag.from = tasks.indexOf(drag.task);
      drag.to = drag.from;
      drag.gap = (drag.slots[1]?.left ?? 0) - ((drag.slots[0]?.left ?? 0) + (drag.slots[0]?.width ?? 0));
      this.renderRoot.querySelector('.bar')?.setAttribute('data-dragging', '');
      drag.task.setAttribute('data-dragged', '');
    }

    const self = drag.slots[drag.from];
    const first = drag.slots[0];
    const last = drag.slots[drag.slots.length - 1];

    if (self === undefined || first === undefined || last === undefined) {
      return;
    }

    event.preventDefault();

    // Inside the row of tasks.
    const shift = Math.max(first.left - self.left, Math.min(last.left + last.width - self.left - self.width, dx));
    const left = self.left + shift;
    const middle = (slot: { left: number; width: number }) => slot.left + slot.width / 2;

    drag.task.style.translate = `${shift}px 0`;
    // Its new place: past every task on its right whose middle its right edge has passed, and before every task on its
    // left whose middle its left edge has passed.
    drag.to = drag.from
      + drag.slots.filter((slot, index) => index > drag.from && left + self.width > middle(slot)).length
      - drag.slots.filter((slot, index) => index < drag.from && left < middle(slot)).length;

    // The others between its old and its new place slide aside by its width.
    drag.slots.forEach((slot, index) => {
      if (index === drag.from) {
        return;
      }

      const by = index > drag.from && index <= drag.to
        ? -(self.width + drag.gap)
        : index < drag.from && index >= drag.to
        ? self.width + drag.gap
        : 0;

      slot.element.style.translate = by === 0 ? '' : `${by}px 0`;
    });
  };

  readonly #onPointerUp = (event: PointerEvent) => {
    if (event.pointerId === this.#drag?.pointerId) {
      this.#endDrag(true);
    }
  };

  readonly #onPointerCancel = (event: PointerEvent) => {
    if (event.pointerId === this.#drag?.pointerId) {
      this.#endDrag(false);
    }
  };

  readonly #onDragKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && this.#drag !== undefined && this.#drag.slots.length > 0) {
      event.preventDefault();
      event.stopPropagation();
      this.#endDrag(false);
    }
  };

  // `drop`: the task goes to its new place (the host reorders, before the next paint: the translations are removed
  // at once, without their transition).
  #endDrag(drop: boolean): void {
    const drag = this.#drag;

    this.#drag = undefined;
    removeEventListener('pointermove', this.#onPointerMove);
    removeEventListener('pointerup', this.#onPointerUp);
    removeEventListener('pointercancel', this.#onPointerCancel);
    removeEventListener('keydown', this.#onDragKey, true);

    if (drag === undefined || drag.slots.length === 0) {
      return;
    }

    this.renderRoot.querySelector('.bar')?.removeAttribute('data-dragging');
    drag.task.removeAttribute('data-dragged');

    for (const slot of drag.slots) {
      slot.element.style.translate = '';
    }

    // The click that follows the release (if any) does not select.
    this.#dragged = true;
    setTimeout(() => (this.#dragged = false));

    if (drop && drag.to !== drag.from) {
      this.#move(drag.id, drag.to);
    }
  }

  // --- The context menu ----------------------------------------------------------------------------------------------

  // The menu of a task (its trigger: the task's button).
  #menuOf(id: string): Menu {
    let menu = this.#menus.get(id);

    if (menu === undefined) {
      this.#menuCount += 1;
      menu = new Menu(this, `task-menu-${this.#menuCount}`, {
        placement: 'top-start',
        onSelect: (value) => this.#closeBy(id, value as TaskMenuEntry),
      });
      this.#menus.set(id, menu);
    }

    return menu;
  }

  // The tasks an entry of the menu of task `id` closes (only those that can be closed).
  #closedBy(id: string, entry: TaskMenuEntry): Task[] {
    const index = this.tasks.findIndex((task) => task.id === id);
    const closable = (task: Task) => task.closable !== false;

    switch (entry) {
      case 'close':
        return this.tasks.filter((task) => task.id === id && closable(task));
      case 'others':
        return this.tasks.filter((task) => task.id !== id && closable(task));
      case 'right':
        return this.tasks.filter((task, other) => other > index && closable(task));
      case 'all':
        return this.allClosable ? this.tasks.filter(closable) : [];
    }
  }

  // The entries that would close something.
  #entries(id: string): TaskMenuEntry[] {
    return (['close', 'others', 'right', 'all'] as const).filter((entry) => this.#closedBy(id, entry).length > 0);
  }

  #closeBy(id: string, entry: TaskMenuEntry): void {
    const tasks = this.#closedBy(id, entry);
    // The active one last: the host shows another one once.
    const ordered = [
      ...tasks.filter((task) => task.id !== this.active),
      ...tasks.filter((task) => task.id === this.active),
    ];

    this.#refocus = true;

    for (const task of ordered) {
      this.#emit('task-close', task.id);
    }
  }

  #showMenu(id: string, at?: 'first'): boolean {
    if (this.#entries(id).length === 0) {
      return false;
    }

    const menu = this.#menuOf(id);

    if (!menu.open) {
      this.requestUpdate();
      void this.updateComplete.then(() => menu.show(at));
    }

    return true;
  }

  readonly #onContextMenu = (event: MouseEvent, id: string) => {
    if (this.#showMenu(id, event.button === 2 ? undefined : 'first')) {
      event.preventDefault();
    }
  };

  #menuPopups(): unknown[] {
    const texts = this.texts;
    const icons: Record<TaskMenuEntry, () => TemplateResult> = {
      close: closeIcon,
      others: closeOthersIcon,
      right: closeRightIcon,
      all: closeAllIcon,
    };
    const labels: Record<TaskMenuEntry, string> = {
      close: texts.taskbarMenuClose,
      others: texts.taskbarMenuCloseOthers,
      right: texts.taskbarMenuCloseRight,
      all: texts.taskbarMenuCloseAll,
    };

    return this.tasks.map((task) => {
      const menu = this.#menus.get(task.id);

      // Rendered while the menu exists (hidden while closed): it finds its entries when it opens.
      return menu !== undefined
        ? menuPopup(
          menu,
          'menu-popup',
          this.#entries(task.id).map((entry) =>
            html`<div
              class="menu-item"
              role="menuitem"
              id=${menu.itemId(entry)}
              data-value=${entry}
              ?data-highlighted=${menu.highlighted === entry}
            ><span class="menu-icon" aria-hidden="true">${icons[entry]()}</span><span class="menu-label">${
              labels[entry]
            }</span></div>`
          ),
        )
        : nothing;
    });
  }

  #close(task: Task): void {
    if (task.closable === false) {
      return;
    }

    this.#refocus = this.shadowRoot?.activeElement !== null;
    this.#emit('task-close', task.id);
  }

  readonly #onKeyDown = (event: KeyboardEvent) => {
    const buttons = this.#buttons();
    const index = buttons.indexOf(this.shadowRoot?.activeElement as HTMLButtonElement);

    if (index < 0) {
      return;
    }

    // The ContextMenu key and Shift+F10: the task's menu, at its first entry.
    if (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) {
      const id = buttons[index]?.dataset['id'];

      if (id !== undefined && this.#showMenu(id, 'first')) {
        event.preventDefault();
      }

      return;
    }

    // Ctrl+Shift+Left/Right: the focused task one place to the left or right.
    if (event.ctrlKey && event.shiftKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      const id = buttons[index]?.dataset['id'];
      const from = this.tasks.findIndex((task) => task.id === id);
      const to = from + (event.key === 'ArrowLeft' ? -1 : 1);

      event.preventDefault();

      if (id !== undefined && from >= 0 && to >= 0 && to < this.tasks.length) {
        this.#refocusId = id;
        this.#move(id, to);
      }

      return;
    }

    const target = event.key === 'ArrowRight'
      ? buttons[(index + 1) % buttons.length]
      : event.key === 'ArrowLeft'
      ? buttons[(index - 1 + buttons.length) % buttons.length]
      : event.key === 'Home'
      ? buttons[0]
      : event.key === 'End'
      ? buttons[buttons.length - 1]
      : undefined;

    if (target !== undefined) {
      event.preventDefault();
      target.focus();
    } else if (event.key === 'Delete') {
      const task = this.tasks.find((candidate) => candidate.id === buttons[index]?.dataset['id']);

      if (task !== undefined) {
        event.preventDefault();
        this.#close(task);
      }
    }
  };

  protected override render(): TemplateResult {
    const texts = this.texts;
    // The one tab stop: the active task, else the first.
    const stop = this.tasks.some((task) => task.id === this.active) ? this.active : this.tasks[0]?.id;

    // The menus of closed tasks are dropped.
    for (const id of this.#menus.keys()) {
      if (!this.tasks.some((task) => task.id === id)) {
        this.#menus.get(id)?.close();
        this.#menus.delete(id);
      }
    }

    return html`
      <div class="bar" role="toolbar" aria-label=${texts.taskbarLabel} @keydown=${this.#onKeyDown}>
        ${
      repeat(this.tasks, (task) => task.id, (task) => {
        const active = task.id === this.active;

        return html`
            <div
              class="task"
              ?data-active=${active}
              @pointerdown=${(event: PointerEvent) => this.#onPointerDown(event, task.id)}
              @mousedown=${(event: MouseEvent) => event.button === 1 && event.preventDefault()}
              @auxclick=${(event: MouseEvent) => event.button === 1 && this.#close(task)}
              @contextmenu=${(event: MouseEvent) => this.#onContextMenu(event, task.id)}
            >
              <button
                type="button"
                class="task-button"
                id=${this.#menus.get(task.id)?.triggerId ?? nothing}
                data-id=${task.id}
                aria-haspopup=${this.#menus.has(task.id) ? 'menu' : nothing}
                aria-expanded=${this.#menus.has(task.id) ? String(this.#menus.get(task.id)?.open) : nothing}
                aria-pressed=${active ? 'true' : 'false'}
                tabindex=${task.id === stop ? 0 : -1}
                title=${task.title}
                @click=${() => this.#dragged || this.#emit('task-select', task.id)}
              >
                ${
          task.icon === undefined
            ? html`<span class="task-icon" aria-hidden="true">${initialsIcon(task.title)}</span>`
            : html`<span class="task-icon" aria-hidden="true">${unsafeHTML(task.icon)}</span>`
        }
                <span class="task-title">${task.title}</span>
              </button>
              ${
          task.closable === false
            ? nothing
            : html`<button
                type="button"
                class="task-close"
                data-id=${task.id}
                tabindex="-1"
                aria-label=${texts.taskbarClose({ title: task.title })}
                title=${texts.taskbarClose({ title: task.title })}
                @click=${() => this.#close(task)}
              >${closeIcon()}</button>`
        }
            </div>
          `;
      })
    }
      </div>
      ${this.#menuPopups()}
    `;
  }
}

// The tags of the taskbars, by the cockpit class (one `createCockpitClass()` call) that uses it.
const taskbarTags = new WeakMap<object, string>();

// The tag of the taskbar of a cockpit class (a package never takes a tag name of its own): registered on first use as
// `internal-cockpit-taskbar-<n>`, `n` the first number not registered yet, with a class of its own (a registry takes
// each class once). The same tag for every cockpit of that class.
function taskbarTagFor(owner: object): string {
  let tag = taskbarTags.get(owner);

  if (tag === undefined) {
    let n = 1;

    while (customElements.get(`internal-cockpit-taskbar-${n}`) !== undefined) {
      n += 1;
    }

    tag = `internal-cockpit-taskbar-${n}`;
    customElements.define(tag, class extends TaskbarElement {});
    taskbarTags.set(owner, tag);
  }

  return tag;
}
