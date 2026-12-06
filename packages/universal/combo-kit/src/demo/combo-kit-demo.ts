import { constant } from '../main/core/utils.js';
import type { Combo, ComboSettings, ComboState } from '../main/index.js';
import { createCombo } from '../main/index.js';
import './demo.css';

export { ComboKitDemo };

type Fruit = { id: number; name: string; kind: string; soldOut?: boolean };
type Person = { id: number; name: string; email: string; department: string };

const FRUITS = constant<readonly Fruit[]>([
  { id: 1, name: 'Apple', kind: 'Pome' },
  { id: 2, name: 'Pear', kind: 'Pome' },
  { id: 3, name: 'Quince', kind: 'Pome', soldOut: true },
  { id: 4, name: 'Cherry', kind: 'Stone fruit' },
  { id: 5, name: 'Peach', kind: 'Stone fruit' },
  { id: 6, name: 'Plum', kind: 'Stone fruit' },
  { id: 7, name: 'Apricot', kind: 'Stone fruit' },
  { id: 8, name: 'Blueberry', kind: 'Berry' },
  { id: 9, name: 'Raspberry', kind: 'Berry' },
  { id: 10, name: 'Strawberry', kind: 'Berry' },
  { id: 11, name: 'Lemon', kind: 'Citrus' },
  { id: 12, name: 'Orange', kind: 'Citrus' },
  { id: 13, name: 'Grapefruit', kind: 'Citrus', soldOut: true },
]);

const COUNTRIES = constant([
  'Argentina',
  'Australia',
  'Austria',
  'Belgium',
  'Brazil',
  'Canada',
  'Chile',
  'China',
  'Denmark',
  'Egypt',
  'Finland',
  'France',
  'Germany',
  'Greece',
  'India',
  'Ireland',
  'Italy',
  'Japan',
  'Mexico',
  'Netherlands',
  'New Zealand',
  'Norway',
  'Poland',
  'Portugal',
  'South Africa',
  'Spain',
  'Sweden',
  'Switzerland',
  'United Kingdom',
  'United States',
]);

const COLORS = constant(['Red', 'Orange', 'Yellow', 'Green', 'Teal', 'Blue', 'Indigo', 'Violet', 'Pink', 'Gray']);

const FIRST_NAMES = constant(['Anna', 'Ben', 'Clara', 'David', 'Emma', 'Felix', 'Greta', 'Hugo', 'Ida', 'Jonas']);
const LAST_NAMES = constant(['Adler', 'Becker', 'Fischer', 'Hoffmann', 'Klein', 'Lang', 'Meyer', 'Schulz', 'Wolf']);
const DEPARTMENTS = constant(['Finance', 'Legal', 'Marketing', 'Sales', 'IT']);

// 90 made-up colleagues.
const PEOPLE = constant<readonly Person[]>(
  FIRST_NAMES.flatMap((first, i) =>
    LAST_NAMES.map((last, j) => ({
      id: i * LAST_NAMES.length + j + 1,
      name: `${first} ${last}`,
      email: `${first}.${last}@example.com`.toLowerCase(),
      department: DEPARTMENTS[(i + j) % DEPARTMENTS.length]!,
    }))
  ),
);

// A made-up server: 400 ms per query, at most 20 results; the query "error" fails.
function searchPeople(query: string, { signal }: { signal: AbortSignal }): Promise<readonly Person[]> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (query.trim().toLowerCase() === 'error') {
        reject(new Error('The server failed.'));
        return;
      }

      const text = query.trim().toLowerCase();

      resolve(PEOPLE.filter((person) => person.name.toLowerCase().includes(text)).slice(0, 20));
    }, 400);

    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

// One example: its title, a note, whether its field is a select, the combo's settings (without `render`), and how its
// options look.
type Example<T> = {
  title: string;
  note: string;
  select?: boolean;
  settings: () => Omit<ComboSettings<T>, 'render'>;
  label: (item: T) => string;
  group?: (item: T) => string | undefined;
  content?: (item: T) => Node;
  describe: (selected: readonly T[]) => string;
};

const example = <T>(value: Example<T>) => value as unknown as Example<unknown>;

const twoLines = (person: Person) => {
  const element = document.createElement('div');
  const email = document.createElement('small');

  element.className = 'combo-kit-demo__person';
  email.textContent = person.email;
  element.append(person.name, email);

  return element;
};

const EXAMPLES: readonly Example<unknown>[] = [
  example<Fruit>({
    title: 'Select',
    note: '`editable: false`, groups, two sold out. Type letters to jump; the chevron is `toggle()`.',
    select: true,
    settings: () => ({
      items: FRUITS,
      editable: false,
      getValue: (fruit) => fruit.id,
      getLabel: (fruit) => fruit.name,
      getGroup: (fruit) => fruit.kind,
      isDisabled: (fruit) => fruit.soldOut === true,
    }),
    label: (fruit) => fruit.name,
    group: (fruit) => fruit.kind,
    describe: (selected) => selected.map((fruit) => fruit.id).join(', '),
  }),
  example<string>({
    title: 'Combobox',
    note: 'Plain strings, filtered as you type.',
    settings: () => ({ items: COUNTRIES }),
    label: String,
    describe: (selected) => selected.join(', '),
  }),
  example<string>({
    title: 'Multiple',
    note: '`multiple`: chips; Backspace removes the last one.',
    settings: () => ({ items: COLORS, multiple: true }),
    label: String,
    describe: (selected) => selected.join(', '),
  }),
  example<Person>({
    title: 'Autocomplete',
    note: 'An async source (400 ms, at most 20) from 2 letters on (`minQueryLength`); "error" fails.',
    settings: () => ({
      items: searchPeople,
      minQueryLength: 2,
      getValue: (person) => person.id,
      getLabel: (person) => person.name,
    }),
    label: (person) => person.name,
    describe: (selected) => selected.map((person) => person.id).join(', '),
  }),
  example<Person>({
    title: 'Custom options',
    note: 'Two lines per option; `multiple`, grouped by department.',
    settings: () => ({
      items: PEOPLE,
      multiple: true,
      getValue: (person) => person.id,
      getLabel: (person) => person.name,
      getGroup: (person) => person.department,
      filter: (person, query) => `${person.name} ${person.email}`.toLowerCase().includes(query.trim().toLowerCase()),
    }),
    label: (person) => person.name,
    group: (person) => person.department,
    content: twoLines,
    describe: (selected) => selected.map((person) => person.id).join(', '),
  }),
];

const CHECK_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5l10 -10"/></svg>';

const CHEVRON_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6l6 -6"/></svg>';

const REMOVE_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6l-12 12"/><path d="M6 6l12 12"/></svg>';

function element(tag: string, className: string, attributes: Readonly<Record<string, string>> = {}): HTMLElement {
  const result = document.createElement(tag);

  result.className = className;

  for (const [name, value] of Object.entries(attributes)) {
    result.setAttribute(name, value);
  }

  return result;
}

// The demo's own rendering of the popup: a listbox (a heading per group), and a status line. The combo gives the ids;
// a pointer over an option highlights it, a click picks it.
function renderPopup<T>(popup: HTMLElement, state: ComboState<T>, combo: Combo<T>, example: Example<T>): void {
  const listbox = element('div', 'combo-kit-demo__listbox', {
    id: state.listboxId,
    role: 'listbox',
    'aria-multiselectable': String(state.multiple),
  });

  let parent: HTMLElement = listbox;
  let currentGroup: string | undefined;

  state.options.forEach((item, index) => {
    const group = example.group?.(item);

    if (index === 0 || group !== currentGroup) {
      currentGroup = group;
      parent = listbox;

      if (group !== undefined) {
        const labelId = `${state.listboxId}-group-${index}`;
        const heading = element('div', 'combo-kit-demo__group-label', { id: labelId });

        heading.textContent = group;
        parent = element('div', 'combo-kit-demo__group', { role: 'group', 'aria-labelledby': labelId });
        parent.append(heading);
        listbox.append(parent);
      }
    }

    const option = element('div', 'combo-kit-demo__option', {
      id: state.optionId(index),
      role: 'option',
      'aria-selected': String(state.isSelected(item)),
    });

    const check = element('span', 'combo-kit-demo__check', { 'aria-hidden': 'true' });

    check.innerHTML = CHECK_ICON;
    option.toggleAttribute('data-active', index === state.activeIndex);

    if (state.isDisabled(item)) {
      option.setAttribute('aria-disabled', 'true');
    }

    option.append(check, example.content?.(item) ?? example.label(item));
    option.addEventListener('pointermove', () => combo.highlight(index));
    option.addEventListener('click', () => combo.pick(index));
    parent.append(option);
  });

  const status = element('div', 'combo-kit-demo__status', { role: 'status' });

  status.textContent = state.error
    ? 'The options could not be loaded.'
    : state.loading && state.options.length === 0
    ? 'Loading…'
    : state.options.length === 0 && state.query.trim() !== ''
    ? 'No matches'
    : '';

  listbox.hidden = state.options.length === 0;
  status.hidden = status.textContent === '';
  popup.replaceChildren(listbox, status);
}

// The chips: the label and a remove button each (not in the tab order: Backspace in the input removes too; a press on
// it keeps the focus in the input).
function renderChips<T>(chips: HTMLElement, state: ComboState<T>, combo: Combo<T>, example: Example<T>): void {
  chips.replaceChildren(
    ...(state.multiple ? state.selected : []).map((item) => {
      const chip = element('span', 'combo-kit-demo__chip');
      const text = element('span', 'combo-kit-demo__chip-label');
      const label = example.label(item);

      const remove = element('button', 'combo-kit-demo__chip-remove', {
        type: 'button',
        tabindex: '-1',
        'aria-label': `Remove ${label}`,
      }) as HTMLButtonElement;

      text.textContent = label;
      remove.innerHTML = REMOVE_ICON;
      remove.disabled = state.disabled;
      remove.addEventListener('pointerdown', (event) => event.preventDefault());
      remove.addEventListener('click', () => combo.remove(item));
      chip.append(text, remove);

      return chip;
    }),
  );
}

// The whole demo of combo-kit, as a light DOM custom element without attributes, so a page can show it alone
// (index.html) or together with the demos of other components. Exported and not registered: the page registers it
// under a tag name of its choice. A field per example: the frame, the input, the chips and the popup's content are the
// demo's (`renderPopup`, `renderChips`, `demo.css`); the combo does the rest. The picks' values below each field; the
// "Disabled" switch above changes every combo (`update()`).
class ComboKitDemo extends HTMLElement {
  #combos: Combo<unknown>[] = [];

  connectedCallback(): void {
    if (this.#combos.length === 0) {
      this.#render();
    }
  }

  disconnectedCallback(): void {
    for (const combo of this.#combos) {
      combo.destroy();
    }

    this.#combos = [];
  }

  #render(): void {
    this.innerHTML = `
  <div class="combo-kit-demo ui-stack">
    <div class="ui-toolbar">
      <label class="ui-field"><input class="ui-checkbox" type="checkbox" data-disabled> Disabled</label>
    </div>
    <div class="combo-kit-demo__examples">
      ${
      EXAMPLES.map((each, index) => `
        <section class="combo-kit-demo__example">
          <label class="ui-label" for="combo-kit-demo-${index}">${each.title}</label>
          <div class="combo-kit-demo__field" data-anchor>
            <div class="combo-kit-demo__chips" data-chips></div>
            <input class="combo-kit-demo__input" id="combo-kit-demo-${index}" placeholder="${
        each.select ? 'Pick one' : 'Type to search'
      }">${
        each.select
          ? `
            <button class="combo-kit-demo__chevron" type="button" tabindex="-1" aria-label="Show the options" data-chevron>${CHEVRON_ICON}</button>`
          : ''
      }
          </div>
          <div class="combo-kit-demo__popup" data-popup></div>
          <p class="ui-note">${each.note.replace(/`([^`]+)`/g, '<code>$1</code>')}</p>
          <output class="ui-result" data-value>–</output>
        </section>`).join('')
    }
    </div>
  </div>`;

    const sections = [...this.querySelectorAll<HTMLElement>('.combo-kit-demo__example')];

    this.#combos = sections.map((section, index) => {
      const definition = EXAMPLES[index]!;
      const output = section.querySelector<HTMLOutputElement>('[data-value]')!;
      const popup = section.querySelector<HTMLElement>('[data-popup]')!;
      const chips = section.querySelector<HTMLElement>('[data-chips]')!;

      const combo = createCombo<unknown>({
        ...definition.settings(),
        inputElement: section.querySelector('input')!,
        popupContainer: popup,
        anchorElement: section.querySelector<HTMLElement>('[data-anchor]')!,
        onChange: (selected) => {
          output.textContent = definition.describe(selected) || '–';
        },
      });

      // Rendered by a subscription (not `render`): `combo` is there when the handlers are made.
      const draw = (state: ComboState<unknown>) => {
        renderPopup(popup, state, combo, definition);
        renderChips(chips, state, combo, definition);
      };

      combo.subscribe(draw);
      draw(combo.state);

      // A press on the chevron keeps the focus where it is; a click opens or closes.
      const chevron = section.querySelector<HTMLButtonElement>('[data-chevron]');

      chevron?.addEventListener('pointerdown', (event) => event.preventDefault());
      chevron?.addEventListener('click', () => combo.toggle());

      return combo;
    });

    this.querySelector<HTMLInputElement>('[data-disabled]')!.addEventListener('change', (event) => {
      const disabled = (event.target as HTMLInputElement).checked;

      this.#combos.forEach((combo) => combo.update({ disabled }));
    });
  }
}
