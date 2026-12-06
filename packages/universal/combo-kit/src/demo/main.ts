// The design language first, so the demo's own CSS comes after it.
import './ui/ui.css';
import { ComboKitDemo } from './combo-kit-demo.js';

// The page around the demo: its global switch sets the color scheme for everything on the page.
const switches = document.querySelector<HTMLFormElement>('#page-switches');

function apply(): void {
  if (switches === null) {
    return;
  }

  const data = new FormData(switches);

  document.documentElement.dataset['scheme'] = String(data.get('scheme') ?? 'system');
}

switches?.addEventListener('change', apply);
apply();
customElements.define('combo-kit-demo', ComboKitDemo);
