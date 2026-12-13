import type { CockpitElement, NavTreeNavigateDetail, UiElementsProviderElement } from '../../main/index.js';
import { demoI18nAdapter } from '../i18n.js';
import { FOLDERS, ICONS, ITEMS, LOGO } from '../top-bar/data.js';

export { CockpitDemo };

const HTML = /* html */ `
  <p class="ui-note">
    <code>&lt;ui-cockpit&gt;</code>: the frame of an app: its navigation (a top bar, or a sidebar with the nav tree; a
    drawer in a narrow cockpit), the app's content in the default slot, and a start page of the items as cards while
    none is active (the brand leads back to it). A click fires <code>navigate</code> (here a made-up router).
  </p>
  <form class="ui-toolbar" data-switches>
    <label class="ui-field">nav
      <select class="ui-select" name="nav"><option>top</option><option>side</option></select>
    </label>
    <label class="ui-field">width
      <select class="ui-select" name="width"><option>100%</option><option>40rem</option><option>24rem</option></select>
    </label>
    <label class="ui-check"><input type="checkbox" name="start" checked> start-page</label>
    <label class="ui-check"><input type="checkbox" name="end"> slot end</label>
  </form>
  <ui-elements-provider>
    <div class="cockpit-demo__frame" data-frame>
      <ui-cockpit headline="Back Office" subheadline="Acme Corporate"></ui-cockpit>
    </div>
  </ui-elements-provider>
  <output class="ui-result" data-result>Nothing happened yet</output>
`;

const END = /* html */ `<ui-button slot="end" size="small">Feedback</ui-button>`;

// The demo of the cockpit, as a light DOM custom element without attributes, so a page can show it alone or together
// with the demos of other components. Exported and not registered: the page registers it under a tag name of its
// choice.
class CockpitDemo extends HTMLElement {
  #rendered = false;

  connectedCallback(): void {
    if (this.#rendered) {
      return;
    }

    this.#rendered = true;
    this.classList.add('ui-stack');
    this.innerHTML = HTML;

    const provider = this.querySelector<UiElementsProviderElement>('ui-elements-provider')!;
    const switches = this.querySelector<HTMLFormElement>('[data-switches]')!;
    const frame = this.querySelector<HTMLElement>('[data-frame]')!;
    const cockpit = this.querySelector<CockpitElement>('ui-cockpit')!;
    const result = this.querySelector<HTMLOutputElement>('[data-result]')!;

    const log = (text: string) => {
      result.textContent = text;
    };

    provider.i18n = demoI18nAdapter;
    cockpit.items = ITEMS;
    cockpit.folders = FOLDERS;
    cockpit.user = { name: 'Anna Schmidt', detail: 'Administrator' };
    cockpit.userMenu = [
      { label: 'Profile', onSelect: () => log('Profile') },
      { items: [{ label: 'Sign out', onSelect: () => log('Sign out') }] },
    ];
    cockpit.actions = [
      { id: 'notifications', label: 'Notifications', icon: ICONS.bell, onSelect: () => log('Notifications') },
      { id: 'settings', label: 'Settings', icon: ICONS.settings, menu: [{ label: 'Preferences' }, { label: 'About' }] },
    ];

    // The made-up router: the page of the active item.
    const show = (id: string): void => {
      const item = ITEMS.find((each) => each.id === id);
      const data = new FormData(switches);

      cockpit.active = item === undefined ? (data.has('start') ? '' : 'hr') : id;

      const shown = ITEMS.find((each) => each.id === cockpit.active);

      cockpit.innerHTML = `${LOGO}${data.has('end') ? END : ''}<div class="cockpit-demo__page"><h2>${
        shown?.label ?? ''
      }</h2><p>${shown?.description ?? 'The page of this item.'}</p></div>`;
    };

    const apply = (): void => {
      const data = new FormData(switches);

      frame.style.width = String(data.get('width'));
      cockpit.nav = data.get('nav') === 'side' ? 'side' : 'top';
      cockpit.startPage = data.has('start');
      show(cockpit.active);
    };

    switches.addEventListener('change', apply);

    cockpit.addEventListener('navigate', (event) => {
      const { id, href } = (event as CustomEvent<NavTreeNavigateDetail>).detail;

      event.preventDefault();
      show(id);
      log(`navigate: ${id === '' ? '(start page)' : id} (${href})`);
    });
    apply();
  }
}
