import type { StatusViewElement, StatusViewKind, UiElementsProviderElement } from '../../main/index.js';
import { demoI18nAdapter } from '../i18n.js';

export { StatusViewDemo };

const KINDS: readonly StatusViewKind[] = [
  'empty',
  'no-results',
  'not-found',
  'forbidden',
  'expired',
  'maintenance',
  'error',
  'default',
];

const LOGO = /* html */ `
  <svg slot="logo" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/>
    <rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>
  </svg>
`;

const HTML = /* html */ `
  <p class="ui-note">
    <code>&lt;ui-status-view&gt;</code>: why there is nothing (else) to show, inline in a page or as a screen of its
    own. A <code>kind</code> gives the icon, the heading and the message (in the provider's language); the app's
    <code>heading</code> and <code>message</code> replace them. Its button fires <code>action</code>.
  </p>
  <form class="ui-toolbar" data-switches>
    <label class="ui-field">kind
      <select class="ui-select" name="kind">${KINDS.map((kind) => `<option>${kind}</option>`).join('')}</select>
    </label>
    <label class="ui-field">layout
      <select class="ui-select" name="layout"><option>inline</option><option>screen</option></select>
    </label>
    <label class="ui-check"><input type="checkbox" name="action" checked> button</label>
    <label class="ui-check"><input type="checkbox" name="brand"> brand</label>
    <label class="ui-check"><input type="checkbox" name="texts"> own texts</label>
    <label class="ui-check"><input type="checkbox" name="extras"> extras, footer, hint</label>
  </form>
  <ui-elements-provider>
    <div class="status-view-demo__frame" data-frame>
      <ui-status-view></ui-status-view>
    </div>
  </ui-elements-provider>
  <output class="ui-result" data-result>Nothing happened yet</output>
`;

const EXTRAS = /* html */ `
  <code>Error id: 7f3a-22c1</code>
  <a slot="footer" href="#status-view">Back to the start page</a>
  <span slot="hint">Version 1.2.3</span>
`;

// The demo of the status view, as a light DOM custom element without attributes, so a page can show it alone or
// together with the demos of other components. Exported and not registered: the page registers it under a tag name
// of its choice.
class StatusViewDemo extends HTMLElement {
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
    const view = this.querySelector<StatusViewElement>('ui-status-view')!;
    const result = this.querySelector<HTMLOutputElement>('[data-result]')!;
    let actions = 0;

    provider.i18n = demoI18nAdapter;

    const apply = (): void => {
      const data = new FormData(switches);
      const layout = data.get('layout') === 'screen' ? 'screen' : 'inline';

      view.kind = data.get('kind') as StatusViewKind;
      view.layout = layout;
      frame.toggleAttribute('data-screen', layout === 'screen');
      view.actionLabel = data.has('action') ? 'Back to the start page' : '';
      view.headline = data.has('brand') ? 'Back Office' : '';
      view.subheadline = data.has('brand') ? 'Acme Corporate' : '';
      view.heading = data.has('texts') ? 'No employees yet' : '';
      view.message = data.has('texts') ? 'Add the first one with "New employee".' : '';
      view.innerHTML = (data.has('brand') ? LOGO : '') + (data.has('extras') ? EXTRAS : '');
    };

    switches.addEventListener('change', apply);
    view.addEventListener('action', () => {
      result.textContent = `action (${++actions})`;
    });
    apply();
  }
}
