import {
  AbstractAutocompleteField,
  AbstractButton,
  AbstractCheckbox,
  AbstractCheckboxGroup,
  AbstractComboField,
  AbstractDateField,
  AbstractRadioGroup,
  AbstractSelectField,
  AbstractTextField,
} from '../main/index.js';
import { COUNTRIES, DELIVERIES, LANGUAGES, loadPeople, PIZZA_SIZES, SKILLS, TOPPINGS } from './choices.js';
import './demo.css';
import { demoI18nAdapter } from './i18n.js';
import { mountReactDemo, REACT_TABS } from './react/react-demo.js';
import { setupUi } from './ui.js';

export { FormsDemo };

// The host's own element: the abstract class with the app's adapter, under a tag of the host's choice.
class TextFieldElement extends AbstractTextField {
  constructor() {
    super(demoI18nAdapter);
  }
}

class SelectFieldElement extends AbstractSelectField {
  constructor() {
    super(demoI18nAdapter);
  }
}

class ComboFieldElement extends AbstractComboField {
  constructor() {
    super(demoI18nAdapter);
  }
}

class AutocompleteFieldElement extends AbstractAutocompleteField {
  constructor() {
    super(demoI18nAdapter);
  }
}

class DateFieldElement extends AbstractDateField {
  constructor() {
    super(demoI18nAdapter);
  }
}

class CheckboxElement extends AbstractCheckbox {
  constructor() {
    super(demoI18nAdapter);
  }
}

class CheckboxGroupElement extends AbstractCheckboxGroup {
  constructor() {
    super(demoI18nAdapter);
  }
}

class RadioGroupElement extends AbstractRadioGroup {
  constructor() {
    super(demoI18nAdapter);
  }
}

// The button has no texts: no adapter.
class ButtonElement extends AbstractButton {}

// The host's tags: the design language's prefix.
const ELEMENTS: Readonly<Record<string, CustomElementConstructor>> = {
  'ui-text-field': TextFieldElement,
  'ui-select-field': SelectFieldElement,
  'ui-combo-field': ComboFieldElement,
  'ui-autocomplete-field': AutocompleteFieldElement,
  'ui-date-field': DateFieldElement,
  'ui-checkbox': CheckboxElement,
  'ui-checkbox-group': CheckboxGroupElement,
  'ui-radio-group': RadioGroupElement,
  'ui-button': ButtonElement,
};

const BUTTON_TAG = 'ui-button';

const VARIANTS = ['secondary', 'primary', 'danger', 'subtle', 'link'];

const SIZES = ['small', 'medium', 'large'];

// Every variant in every size, and disabled.
const BUTTONS =
  SIZES.map((size) =>
    `<div class="ui-toolbar">${
      VARIANTS.map((variant) =>
        `<${BUTTON_TAG} type="button" variant="${variant}" size="${size}">${variant}</${BUTTON_TAG}>`
      )
        .join('')
    }</div>`
  ).join('') + `<div class="ui-toolbar">${
    VARIANTS.map((variant) => `<${BUTTON_TAG} type="button" variant="${variant}" disabled>${variant}</${BUTTON_TAG}>`)
      .join('')
  }</div>`;

// A tab of a component: a note, then its fields in a form of their own, with Submit, Reset and the submitted data.
function panel(note: string, fields: string): string {
  return `
    <section class="ui-tabs__panel ui-split__main ui-stack">
      <p class="ui-note">${note}</p>
      <form class="forms-demo__form">
        ${fields}
        <div class="ui-toolbar">
          <${BUTTON_TAG} variant="primary">Submit</${BUTTON_TAG}>
          <${BUTTON_TAG} type="reset">Reset</${BUTTON_TAG}>
        </div>
      </form>
      <output class="ui-result forms-demo__result"></output>
    </section>
  `;
}

const UNIVERSAL = `
  <p class="ui-note">
    The host's subclasses (<code>class TextFieldElement extends AbstractTextField</code>, …) under tags of its choice,
    each in a plain <code>&lt;form&gt;</code>: submit it empty to see the messages; the language follows the page.
  </p>
  <div class="ui-split">
    <nav class="ui-tabs ui-tabs--vertical ui-split__side" aria-label="Components">
      <button class="ui-tabs__tab" type="button">Text field</button>
      <button class="ui-tabs__tab" type="button">Select</button>
      <button class="ui-tabs__tab" type="button">Combo</button>
      <button class="ui-tabs__tab" type="button">Autocomplete</button>
      <button class="ui-tabs__tab" type="button">Date field</button>
      <button class="ui-tabs__tab" type="button">Checkbox</button>
      <button class="ui-tabs__tab" type="button">Checkbox group</button>
      <button class="ui-tabs__tab" type="button">Radio group</button>
      <button class="ui-tabs__tab" type="button">Button</button>
    </nav>
    ${
  panel(
    '<code>&lt;ui-text-field&gt;</code>: required with a minimum, a description and a maximum, read-only, in a disabled fieldset.',
    `
      <ui-text-field name="name" label="Name" placeholder="Jane Doe" required minlength="2" autocomplete="off"></ui-text-field>
      <ui-text-field name="city" label="City" description="Where the invoices go" value="Berlin" maxlength="30"></ui-text-field>
      <ui-text-field name="customer" label="Customer number" value="C-1042" readonly></ui-text-field>
      <fieldset class="forms-demo__fieldset" disabled>
        <legend>A disabled fieldset</legend>
        <ui-text-field name="note" label="Note" value="Not submitted"></ui-text-field>
      </fieldset>
    `,
  )
}
    ${
  panel(
    '<code>&lt;ui-select-field&gt;</code>: a fixed list (<code>options</code>, set by script); typing jumps to an option.',
    `
      <ui-select-field name="language" label="Language" placeholder="Pick one" required></ui-select-field>
      <ui-select-field name="languages" label="Other languages" multiple></ui-select-field>
    `,
  )
}
    ${
  panel(
    '<code>&lt;ui-combo-field&gt;</code>: a fixed list, narrowed by typing.',
    `
      <ui-combo-field name="country" label="Country" placeholder="Type to search"></ui-combo-field>
      <ui-combo-field name="skills" label="Skills" description="As many as fit" multiple></ui-combo-field>
    `,
  )
}
    ${
  panel(
    '<code>&lt;ui-autocomplete-field&gt;</code>: options loaded while typing (<code>load</code>), here after 400 ms.',
    `
      <ui-autocomplete-field name="mentor" label="Mentor" placeholder="Type a name (&quot;fail&quot; fails)"></ui-autocomplete-field>
      <ui-autocomplete-field name="team" label="Team" multiple></ui-autocomplete-field>
    `,
  )
}
    ${
  panel(
    '<code>&lt;ui-date-field&gt;</code>: every mode of the date picker (<code>selection-mode</code>); the value is its text.',
    `
      <ui-date-field name="start" label="Start" placeholder="Pick a day" required></ui-date-field>
      <ui-date-field name="period" label="Period" selection-mode="dateRange" min-date="2026-01-01" max-sheet-count="2"></ui-date-field>
      <ui-date-field name="week" label="Week" selection-mode="week"></ui-date-field>
      <ui-date-field name="meeting" label="Meeting" selection-mode="dateTime"></ui-date-field>
    `,
  )
}
    ${
  panel(
    '<code>&lt;ui-checkbox&gt;</code>: like a checkbox input (<code>checked</code>, <code>value</code>); required: it must be checked.',
    `
      <ui-checkbox name="terms" label="I accept the terms" required></ui-checkbox>
      <ui-checkbox name="newsletter" label="Newsletter" description="Once a month, no more" checked></ui-checkbox>
      <ui-checkbox name="locked" label="Not available" disabled></ui-checkbox>
    `,
  )
}
    ${
  panel(
    '<code>&lt;ui-checkbox-group&gt;</code>: a checkbox per option (<code>options</code>, set by script); its <code>values</code>.',
    `
      <ui-checkbox-group name="toppings" label="Toppings" description="As many as you like" required></ui-checkbox-group>
    `,
  )
}
    ${
  panel(
    '<code>&lt;ui-radio-group&gt;</code>: a radio button per option; its <code>value</code>. One tab stop, the arrow keys choose.',
    `
      <ui-radio-group name="size" label="Size" orientation="horizontal" required></ui-radio-group>
      <ui-radio-group name="delivery" label="Delivery"></ui-radio-group>
    `,
  )
}
    <section class="ui-tabs__panel ui-split__main ui-stack">
      <p class="ui-note">
        <code>class ButtonElement extends AbstractButton</code>, registered as <code>&lt;${BUTTON_TAG}&gt;</code>: the
        variants in the three sizes, then disabled. Every form of this page submits and resets with it.
      </p>
      <div class="ui-stack">${BUTTONS}</div>
    </section>
  </div>
`;

const HTML = `
  <nav class="ui-tabs" aria-label="Forms">
    <button class="ui-tabs__tab" type="button">Universal</button>
    <button class="ui-tabs__tab" type="button">React</button>
  </nav>
  <section class="ui-tabs__panel ui-stack">${UNIVERSAL}</section>
  <section class="ui-tabs__panel ui-stack" hidden>
    <p class="ui-note">
      <code>createTextFieldComponent({ useI18n })</code>, <code>createSelectFieldComponent({ useI18n })</code>, …,
      <code>createButtonComponent()</code>: they register their own classes (<code>&lt;internal-text-field-1&gt;</code>,
      <code>&lt;internal-button-1&gt;</code>, …).
    </p>
    <div class="ui-split">
      <nav class="ui-tabs ui-tabs--vertical ui-split__side" aria-label="Components">
        ${REACT_TABS.map((tab) => `<button class="ui-tabs__tab" type="button">${tab.title}</button>`).join('')}
      </nav>
      ${
  REACT_TABS.map((tab) => `<section class="ui-tabs__panel ui-split__main" data-react-demo="${tab.id}"></section>`)
    .join('')
}
    </div>
  </section>
`;

// The whole demo of the forms, as a light DOM custom element without attributes, so a page can show it alone
// (index.html) or together with the demos of other components. Exported and not registered: the page registers it
// under a tag name of its choice.
class FormsDemo extends HTMLElement {
  #cleanups: (() => void)[] = [];

  connectedCallback(): void {
    for (const [tag, element] of Object.entries(ELEMENTS)) {
      if (customElements.get(tag) === undefined) {
        customElements.define(tag, element);
      }
    }

    this.classList.add('forms-demo', 'ui-stack');
    this.innerHTML = HTML;

    const field = <E extends Element>(name: string) => this.querySelector<E>(`[name="${name}"]`)!;

    // The options are a property (JS), not markup.
    field<AbstractSelectField>('language').options = LANGUAGES;
    field<AbstractSelectField>('languages').options = LANGUAGES;
    field<AbstractComboField>('country').options = COUNTRIES;
    field<AbstractComboField>('skills').options = SKILLS;
    field<AbstractAutocompleteField>('mentor').load = loadPeople;

    field<AbstractCheckboxGroup>('toppings').options = TOPPINGS;
    field<AbstractRadioGroup>('size').options = PIZZA_SIZES;

    const delivery = field<AbstractRadioGroup>('delivery');

    delivery.options = DELIVERIES;
    delivery.value = 'standard';

    const team = field<AbstractAutocompleteField>('team');

    team.load = loadPeople;
    team.selectedOptions = [{ value: 'u10', label: 'Jane Doe' }];

    // Each form shows its data in the output after it.
    for (const form of this.querySelectorAll('form')) {
      const result = form.nextElementSibling as HTMLOutputElement;

      form.addEventListener('submit', (event) => {
        event.preventDefault();
        result.value = JSON.stringify(formEntries(new FormData(form)));
      });

      form.addEventListener('reset', () => {
        result.value = '';
      });
    }

    this.#cleanups = [setupUi(this), mountReactDemo(this)];
  }

  disconnectedCallback(): void {
    for (const cleanup of this.#cleanups) {
      cleanup();
    }

    this.#cleanups = [];
  }
}

// The form's data as an object, a name with several values as an array.
function formEntries(data: FormData): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  for (const key of new Set(data.keys())) {
    const values = data.getAll(key);

    result[key] = values.length === 1 ? values[0] : values;
  }

  return result;
}
