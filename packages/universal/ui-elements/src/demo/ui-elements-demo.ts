import type {
  AutocompleteFieldElement,
  CheckboxGroupElement,
  ComboFieldElement,
  ContextMenuElement,
  MenuButtonElement,
  RadioGroupElement,
  SelectFieldElement,
  TextFieldElement,
} from '../main/index.js';
import { TabsElement } from '../main/index.js';
import { createUiElementsTheme } from '../main/themes/index.js';
// Every element under the design language's prefix (`<ui-text-field>`, …).
import '../main/ui/index.js';
import {
  ANSWERS,
  COUNTRIES,
  DELIVERIES,
  LANGUAGES,
  loadPeople,
  PAGE_SIZES,
  PIZZA_SIZES,
  SKILLS,
  START_TEAM,
  TOPPINGS,
  USERNAME_TAKEN,
} from './choices.js';
import type { DemoNote } from './content.js';
import { DEMO_TABS, noteHtml } from './content.js';
import './demo.css';

import { CockpitDemo } from './cockpit/cockpit-demo.js';
import { DataTableDemo } from './data-table/data-table-demo.js';
import { DatePickerDemo } from './date-picker/date-picker-demo.js';
import { DialogsDemo } from './dialogs/dialogs-demo.js';
import { selectNameOnFocus } from './file-name.js';
import { FileUploadDemo } from './file-upload/file-upload-demo.js';
import { demoI18nAdapter } from './i18n.js';
import { LoginDemo } from './login/login-demo.js';
import { MenuDemo } from './menu/menu-demo.js';
import type { DemoView } from './menus.js';
import { actionItems, exportItems, viewItems } from './menus.js';
import { NavTreeDemo } from './nav-tree/nav-tree-demo.js';
import { mountReactDemo } from './react/react-demo.js';
import { StatusViewDemo } from './status-view/status-view-demo.js';
import { ToastsDemo } from './toasts/toasts-demo.js';
import { TopBarDemo } from './top-bar/top-bar-demo.js';
import { setupUi } from './ui.js';
import { UploadManagerDemo } from './upload-manager/upload-manager-demo.js';

export { UiElementsDemo };

// The theme switch's other theme: rounder fields and round buttons.
const ROUND_THEME = createUiElementsTheme({
  borderRadius: '8px',
  buttonBorderRadius: '999px',
  popupBorderRadius: '10px',
});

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
function panel(note: DemoNote, fields: string): string {
  return `
    <section class="ui-tabs__panel ui-split__main ui-stack">
      <p class="ui-note">${noteHtml(note, 'vanilla')}</p>
      <form class="ui-elements-demo__form">
        ${fields}
        <div class="ui-toolbar">
          <${BUTTON_TAG} variant="primary">Submit</${BUTTON_TAG}>
          <${BUTTON_TAG} type="reset">Reset</${BUTTON_TAG}>
        </div>
      </form>
      <output class="ui-result ui-elements-demo__result"></output>
    </section>
  `;
}

// A kind of field inside a tab's form: its heading and its note.
function heading(title: string, note: DemoNote): string {
  return `<h3 class="ui-elements-demo__heading">${title}</h3><p class="ui-note">${noteHtml(note, 'vanilla')}</p>`;
}

const UNIVERSAL = `
  <p class="ui-note">
    The elements registered by <code>@local/ui-elements/all</code> (<code>&lt;ui-text-field&gt;</code>, …), each in a plain
    <code>&lt;form&gt;</code>: submit it empty to see the messages; the language follows the page. All inside a
    <code>&lt;ui-elements-provider&gt;</code> with the demo's adapter: its <code>theme</code> changes every field in place.
  </p>
  <ui-elements-provider>
  <div class="ui-split">
    <nav class="ui-tabs ui-tabs--vertical ui-split__side" aria-label="Components">
      ${DEMO_TABS.map((tab) => `<button class="ui-tabs__tab" type="button">${tab.title}</button>`).join('')}
    </nav>
    ${
  panel(
    'inputs',
    `
      <ui-form-layout labels="aside">
        ${heading('Text field', 'textField')}
        <ui-text-field name="name" label="Name" placeholder="Jane Doe" required minlength="2"></ui-text-field>
        <ui-text-field name="city" label="City" description="Where the invoices go" value="Berlin" maxlength="30"></ui-text-field>
        <ui-text-field name="customer" label="Customer number" value="C-1042" readonly></ui-text-field>
        <ui-text-field name="username" label="Username" required data-username></ui-text-field>
        <ui-text-field name="file" label="File name" description="On focus, the name without its extension is selected" value="minutes.pdf" data-file-name></ui-text-field>
        <ui-text-field name="search" label="Search" placeholder="Part of a name" value="Smith" clearable>
          <select slot="start" class="ui-elements-demo__match" aria-label="Match"><option>Contains</option><option>Starts with</option><option>Ends with</option></select>
        </ui-text-field>
        <fieldset class="ui-elements-demo__fieldset" disabled>
          <legend>A disabled fieldset</legend>
          <ui-text-field name="note" label="Note" value="Not submitted"></ui-text-field>
        </fieldset>
        ${heading('Textarea', 'textarea')}
        <ui-textarea-field name="message" label="Message" description="Grows up to 6 lines" rows="3" max-rows="6" required minlength="10"></ui-textarea-field>
        <ui-textarea-field name="remarks" label="Remarks" value="Grows without a limit."></ui-textarea-field>
        ${heading('Email', 'email')}
        <ui-email-field name="email" label="Email" placeholder="jane@example.com" required></ui-email-field>
        <ui-email-field name="cc" label="Copy to" description="Optional"></ui-email-field>
        ${heading('Password', 'password')}
        <ui-password-field name="password" label="Password" required minlength="8" autocomplete="new-password"></ui-password-field>
        <ui-password-field name="old" label="Current password" value="secret" disabled></ui-password-field>
        ${heading('Number field', 'number')}
        <ui-number-field name="amount" label="Amount" description="From 0 to 10,000, steps of 0.5" min="0" max="10000" step="0.5" required></ui-number-field>
        <ui-number-field name="temperature" label="Temperature" value="-3.5"></ui-number-field>
        <ui-number-field name="population" label="Population" value="83200000" readonly></ui-number-field>
      </ui-form-layout>
    `,
  )
}
    ${
  panel(
    'choices',
    `
      <ui-form-layout labels="aside">
        ${heading('Select', 'select')}
        <ui-select-field name="language" label="Language" placeholder="Pick one" required></ui-select-field>
        <ui-select-field name="languages" label="Other languages" multiple></ui-select-field>
        <ui-select-field name="spoken" label="Spoken" description="As text (maxChips 0)" multiple max-chips="0"></ui-select-field>
        <ui-select-field name="pageSize" label="Page size" variant="subtle" required></ui-select-field>
        ${heading('Combo', 'combo')}
        <ui-combo-field name="country" label="Country" placeholder="Type to search"></ui-combo-field>
        <ui-combo-field name="skills" label="Skills" description="As many as fit" multiple></ui-combo-field>
        <ui-combo-field name="strengths" label="Strengths" description="At most two chips, then +N" multiple max-chips="2"></ui-combo-field>
        ${heading('Autocomplete', 'autocomplete')}
        <ui-autocomplete-field name="mentor" label="Mentor" placeholder="Type a name"></ui-autocomplete-field>
        <ui-autocomplete-field name="team" label="Team" multiple></ui-autocomplete-field>
      </ui-form-layout>
    `,
  )
}
    ${
  panel(
    'date',
    `
      <ui-form-layout labels="aside">
        <ui-date-field name="start" label="Start" placeholder="Pick a day" required></ui-date-field>
        <ui-date-field name="period" label="Period" selection-mode="dateTimeRange" min-date="2026-01-01" max-sheet-count="2"></ui-date-field>
        <ui-date-field name="days" label="Days off" selection-mode="dates"></ui-date-field>
        <ui-date-field name="week" label="Week" selection-mode="week"></ui-date-field>
        <ui-date-field name="quarter" label="Quarter" selection-mode="quarter"></ui-date-field>
        <ui-date-field name="meeting" label="Meeting" selection-mode="dateTime"></ui-date-field>
        <ui-date-field name="time" label="Time" selection-mode="time"></ui-date-field>
        <ui-date-field name="hours" label="Office hours" selection-mode="timeRange"></ui-date-field>
      </ui-form-layout>
    `,
  )
}
    ${
  panel(
    'checkbox',
    `
      <ui-checkbox name="terms" label="I accept the terms" required></ui-checkbox>
      <ui-checkbox name="newsletter" label="Newsletter" description="Once a month, no more" checked></ui-checkbox>
      <ui-checkbox name="locked" label="Not available" disabled></ui-checkbox>
    `,
  )
}
    ${
  panel(
    'switch',
    `
      <ui-switch name="notifications" label="Notifications" description="By email" checked></ui-switch>
      <ui-switch name="consent" label="I agree to be contacted" required></ui-switch>
      <ui-switch name="beta" label="Beta features" disabled></ui-switch>
    `,
  )
}
    ${
  panel(
    'checkboxGroup',
    `
      <ui-checkbox-group name="toppings" label="Toppings" description="As many as you like" required></ui-checkbox-group>
    `,
  )
}
    ${
  panel(
    'radioGroup',
    `
      <ui-radio-group name="size" label="Size" orientation="horizontal" required></ui-radio-group>
      <ui-radio-group name="delivery" label="Delivery"></ui-radio-group>
      <ui-radio-group name="paid" label="Paid" appearance="segmented"></ui-radio-group>
    `,
  )
}
    <section class="ui-tabs__panel ui-split__main ui-stack">
      <p class="ui-note">${noteHtml('buttons', 'vanilla')}</p>
      <div class="ui-stack">${BUTTONS}</div>
      <p class="ui-note">${noteHtml('menuButtons', 'vanilla')}</p>
      <div class="ui-toolbar">
        <ui-menu-button variant="primary" data-menu="actions">Actions</ui-menu-button>
        <ui-menu-button data-menu="view">View</ui-menu-button>
        <ui-menu-button data-menu="export" placement="bottom-end">Export</ui-menu-button>
        <ui-menu-button disabled>Disabled</ui-menu-button>
      </div>
      <p class="ui-note">${noteHtml('contextMenu', 'vanilla')}</p>
      <ui-context-menu data-context-menu>
        <div class="ui-elements-demo__area" tabindex="0">Right click here, or focus it and press the context menu key or Shift+F10.</div>
      </ui-context-menu>
      <output class="ui-result" data-menu-chosen>Nothing chosen yet</output>
    </section>
    <section class="ui-tabs__panel ui-split__main ui-stack" data-tabs-demo>
      <p class="ui-note">${noteHtml('tabs', 'vanilla')}</p>
      <ui-tabs label="Settings">
      <ui-tab value="account">Account</ui-tab>
      <ui-tab value="security">Security</ui-tab>
      <ui-tab value="billing" disabled>Billing</ui-tab>
      <ui-tab value="team">Team</ui-tab>
      <ui-tab-panel value="account"><ui-text-field label="Display name" value="Ada"></ui-text-field></ui-tab-panel>
      <ui-tab-panel value="security"><p>Two-factor authentication is on.</p></ui-tab-panel>
      <ui-tab-panel value="billing"><p>Invoices.</p></ui-tab-panel>
      <ui-tab-panel value="team"><p>Five members.</p></ui-tab-panel>
      </ui-tabs>
      <ui-tabs label="Settings" tab-align="end" value="team">
      <ui-tab value="account">Account</ui-tab>
      <ui-tab value="security">Security</ui-tab>
      <ui-tab value="billing" disabled>Billing</ui-tab>
      <ui-tab value="team">Team</ui-tab>
      <ui-tab-panel value="account"><ui-text-field label="Display name" value="Ada"></ui-text-field></ui-tab-panel>
      <ui-tab-panel value="security"><p>Two-factor authentication is on.</p></ui-tab-panel>
      <ui-tab-panel value="billing"><p>Invoices.</p></ui-tab-panel>
      <ui-tab-panel value="team"><p>Five members.</p></ui-tab-panel>
      </ui-tabs>
      <ui-tabs label="Settings" orientation="vertical" value="security">
      <ui-tab value="account">Account</ui-tab>
      <ui-tab value="security">Security</ui-tab>
      <ui-tab value="billing" disabled>Billing</ui-tab>
      <ui-tab value="team">Team</ui-tab>
      <ui-tab-panel value="account"><ui-text-field label="Display name" value="Ada"></ui-text-field></ui-tab-panel>
      <ui-tab-panel value="security"><p>Two-factor authentication is on.</p></ui-tab-panel>
      <ui-tab-panel value="billing"><p>Invoices.</p></ui-tab-panel>
      <ui-tab-panel value="team"><p>Five members.</p></ui-tab-panel>
      </ui-tabs>
      <output class="ui-result" data-tabs-chosen>Nothing chosen yet</output>
    </section>
    ${
  panel(
    'formLayout',
    `
      <ui-form-layout labels="aside">
        <ui-form-section heading="Person">
          <ui-text-field name="full-name" label="Full name" description="As on the passport" required></ui-text-field>
          <ui-email-field name="contact" label="Email"></ui-email-field>
          <ui-date-field name="birthday" label="Date of birth"></ui-date-field>
        </ui-form-section>
        <ui-form-section heading="Address">
          <ui-button slot="actions" type="button" variant="subtle" size="small" data-use-office>Use the office</ui-button>
          <ui-combo-field name="home-country" label="Country"></ui-combo-field>
          <ui-text-field name="home-city" label="City"></ui-text-field>
        </ui-form-section>
        <fieldset class="ui-elements-demo__fieldset" disabled>
          <ui-form-section heading="Account (a disabled fieldset)">
            <ui-text-field name="account" label="Account" value="jane.doe"></ui-text-field>
          </ui-form-section>
        </fieldset>
        <ui-form-section heading="More">
          <ui-textarea-field name="bio" label="About you"></ui-textarea-field>
          <ui-checkbox name="updates" label="Send me updates"></ui-checkbox>
        </ui-form-section>
      </ui-form-layout>
    `,
  )
}
  </div>
  </ui-elements-provider>
`;

const HTML = `
  <div class="ui-toolbar">
    <label class="ui-field">Theme
      <select class="ui-select" data-theme-switch>
        <option value="default">Default</option>
        <option value="round">Round</option>
      </select>
    </label>
  </div>
  <nav class="ui-tabs" aria-label="Forms">
    <button class="ui-tabs__tab" type="button">Vanilla</button>
    <button class="ui-tabs__tab" type="button">React</button>
    <button class="ui-tabs__tab" type="button">Data table</button>
    <button class="ui-tabs__tab" type="button">Status view</button>
    <button class="ui-tabs__tab" type="button">Login</button>
    <button class="ui-tabs__tab" type="button">Nav tree</button>
    <button class="ui-tabs__tab" type="button">Top bar</button>
    <button class="ui-tabs__tab" type="button">Cockpit</button>
    <button class="ui-tabs__tab" type="button">Dialogs</button>
    <button class="ui-tabs__tab" type="button">Toasts</button>
    <button class="ui-tabs__tab" type="button">Menus</button>
    <button class="ui-tabs__tab" type="button">Date picker</button>
    <button class="ui-tabs__tab" type="button">File upload</button>
    <button class="ui-tabs__tab" type="button">Upload manager</button>
  </nav>
  <section class="ui-tabs__panel ui-stack">${UNIVERSAL}</section>
  <section class="ui-tabs__panel ui-stack" hidden>
    <p class="ui-note">
      <code>TextField</code>, <code>SelectField</code>, …, <code>Button</code> inside a
      <code>UiElementsProvider i18n={…}</code>: they register their own classes (<code>&lt;internal-text-field-1&gt;</code>,
      <code>&lt;internal-button-1&gt;</code>, …).
    </p>
    <div class="ui-split">
      <nav class="ui-tabs ui-tabs--vertical ui-split__side" aria-label="Components">
        ${DEMO_TABS.map((tab) => `<button class="ui-tabs__tab" type="button">${tab.title}</button>`).join('')}
      </nav>
      ${
  DEMO_TABS.map((tab) => `<section class="ui-tabs__panel ui-split__main" data-react-demo="${tab.id}"></section>`)
    .join('')
}
    </div>
  </section>
  <section class="ui-tabs__panel ui-stack" hidden><ui-elements-data-table-demo></ui-elements-data-table-demo></section>
  <section class="ui-tabs__panel ui-stack" hidden><ui-elements-status-view-demo></ui-elements-status-view-demo></section>
  <section class="ui-tabs__panel ui-stack" hidden><ui-elements-login-demo></ui-elements-login-demo></section>
  <section class="ui-tabs__panel ui-stack" hidden><ui-elements-nav-tree-demo></ui-elements-nav-tree-demo></section>
  <section class="ui-tabs__panel ui-stack" hidden><ui-elements-top-bar-demo></ui-elements-top-bar-demo></section>
  <section class="ui-tabs__panel ui-stack" hidden><ui-elements-cockpit-demo></ui-elements-cockpit-demo></section>
  <section class="ui-tabs__panel ui-stack" hidden><ui-elements-dialogs-demo></ui-elements-dialogs-demo></section>
  <section class="ui-tabs__panel ui-stack" hidden><ui-elements-toasts-demo></ui-elements-toasts-demo></section>
  <section class="ui-tabs__panel ui-stack" hidden><ui-elements-menu-demo></ui-elements-menu-demo></section>
  <section class="ui-tabs__panel ui-stack" hidden><ui-elements-date-picker-demo></ui-elements-date-picker-demo></section>
  <section class="ui-tabs__panel ui-stack" hidden><ui-elements-file-upload-demo></ui-elements-file-upload-demo></section>
  <section class="ui-tabs__panel ui-stack" hidden><ui-elements-upload-manager-demo></ui-elements-upload-manager-demo></section>
`;

// The whole demo of the forms, as a light DOM custom element without attributes, so a page can show it alone
// (index.html) or together with the demos of other components. Exported and not registered: the page registers it
// under a tag name of its choice.
class UiElementsDemo extends HTMLElement {
  #cleanups: (() => void)[] = [];

  connectedCallback(): void {
    // The data table's, the dialogs', the toasts', the menus', the date picker's and the file upload's demos, as elements of their own.
    if (customElements.get('ui-elements-data-table-demo') === undefined) {
      customElements.define('ui-elements-data-table-demo', class extends DataTableDemo {});
    }

    if (customElements.get('ui-elements-dialogs-demo') === undefined) {
      customElements.define('ui-elements-dialogs-demo', class extends DialogsDemo {});
    }

    if (customElements.get('ui-elements-upload-manager-demo') === undefined) {
      customElements.define('ui-elements-upload-manager-demo', class extends UploadManagerDemo {});
    }

    if (customElements.get('ui-elements-status-view-demo') === undefined) {
      customElements.define('ui-elements-status-view-demo', class extends StatusViewDemo {});
    }

    if (customElements.get('ui-elements-login-demo') === undefined) {
      customElements.define('ui-elements-login-demo', class extends LoginDemo {});
    }

    if (customElements.get('ui-elements-nav-tree-demo') === undefined) {
      customElements.define('ui-elements-nav-tree-demo', class extends NavTreeDemo {});
    }

    if (customElements.get('ui-elements-cockpit-demo') === undefined) {
      customElements.define('ui-elements-cockpit-demo', class extends CockpitDemo {});
    }

    if (customElements.get('ui-elements-top-bar-demo') === undefined) {
      customElements.define('ui-elements-top-bar-demo', class extends TopBarDemo {});
    }

    if (customElements.get('ui-elements-toasts-demo') === undefined) {
      customElements.define('ui-elements-toasts-demo', class extends ToastsDemo {});
    }

    if (customElements.get('ui-elements-menu-demo') === undefined) {
      customElements.define('ui-elements-menu-demo', class extends MenuDemo {});
    }

    if (customElements.get('ui-elements-date-picker-demo') === undefined) {
      customElements.define('ui-elements-date-picker-demo', class extends DatePickerDemo {});
    }

    if (customElements.get('ui-elements-file-upload-demo') === undefined) {
      customElements.define('ui-elements-file-upload-demo', class extends FileUploadDemo {});
    }

    this.classList.add('ui-elements-demo', 'ui-stack');
    this.innerHTML = HTML;

    const provider = this.querySelector('ui-elements-provider')!;
    const themeSwitch = this.querySelector<HTMLSelectElement>('[data-theme-switch]')!;

    provider.i18n = demoI18nAdapter;

    const reactDemo = mountReactDemo(this);

    // One theme for both pages.
    themeSwitch.addEventListener('change', () => {
      const theme = themeSwitch.value === 'round' ? ROUND_THEME : null;

      for (const each of this.querySelectorAll('ui-elements-provider')) {
        each.theme = theme;
      }

      reactDemo.setTheme(theme ?? undefined);
    });

    const field = <E extends Element>(name: string) => this.querySelector<E>(`[name="${name}"]`)!;

    // The options are a property (JS), not markup.
    field<SelectFieldElement>('language').options = LANGUAGES;
    field<SelectFieldElement>('languages').options = LANGUAGES;
    field<SelectFieldElement>('spoken').options = LANGUAGES;
    field<SelectFieldElement>('spoken').values = ['de', 'en', 'fr'];
    field<SelectFieldElement>('pageSize').options = PAGE_SIZES;
    field<SelectFieldElement>('pageSize').value = '25';
    field<ComboFieldElement>('country').options = COUNTRIES;
    field<ComboFieldElement>('skills').options = SKILLS;
    field<ComboFieldElement>('home-country').options = COUNTRIES;
    field<ComboFieldElement>('strengths').options = SKILLS;
    field<AutocompleteFieldElement>('mentor').load = loadPeople;

    field<CheckboxGroupElement>('toppings').options = TOPPINGS;
    field<RadioGroupElement>('size').options = PIZZA_SIZES;

    // The address section's action: fills its fields like a pick of the user's would.
    this.querySelector('[data-use-office]')!.addEventListener('click', () => {
      field<ComboFieldElement>('home-country').value = 'germany';
      field<TextFieldElement>('home-city').value = 'Berlin';
    });

    const tabsDemo = this.querySelector('[data-tabs-demo]')!;
    const tabsChosen = this.querySelector('[data-tabs-chosen]')!;

    tabsDemo.addEventListener('change', (event) => {
      if (event.target instanceof TabsElement) {
        tabsChosen.textContent = `Chosen: ${event.target.value}`;
      }
    });

    const paid = field<RadioGroupElement>('paid');

    paid.options = ANSWERS;
    paid.value = 'all';

    const delivery = field<RadioGroupElement>('delivery');

    delivery.options = DELIVERIES;
    delivery.value = 'standard';

    const team = field<AutocompleteFieldElement>('team');

    team.load = loadPeople;
    team.selectedOptions = START_TEAM;

    selectNameOnFocus(this.querySelector<TextFieldElement>('[data-file-name]')!);

    // An error of the app's form, like a form engine's: "admin" is taken, shown once the field was left.
    const username = this.querySelector<TextFieldElement>('[data-username]')!;
    let usernameLeft = false;

    const checkUsername = () => {
      username.error = usernameLeft && username.value === 'admin' ? USERNAME_TAKEN : '';
    };

    username.addEventListener('input', checkUsername);

    username.addEventListener('focusout', () => {
      usernameLeft = true;
      checkUsername();
    });

    // The menu buttons' items, and what was chosen.
    const chosenOutput = this.querySelector<HTMLOutputElement>('[data-menu-chosen]')!;
    const menuButton = (menu: string) => this.querySelector<MenuButtonElement>(`[data-menu="${menu}"]`)!;
    const chosen = (text: string) => {
      chosenOutput.value = `Chosen: ${text}`;
    };

    const changeView = (view: DemoView) => {
      menuButton('view').items = viewItems(view, changeView);
      chosen(`View: ${JSON.stringify(view)}`);
    };

    menuButton('actions').items = actionItems(chosen);
    menuButton('view').items = viewItems({ grid: true, details: false, sort: 'name' }, changeView);
    menuButton('export').items = exportItems(chosen);
    this.querySelector<ContextMenuElement>('[data-context-menu]')!.items = actionItems(chosen);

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

    this.#cleanups = [setupUi(this), reactDemo.unmount];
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
