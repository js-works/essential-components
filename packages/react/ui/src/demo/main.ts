import { UiDemo } from './ui-demo.js';

// The demo page: the demo element alone. The language (`<html lang>`) and the color scheme are the page's: to try the
// German texts, set `document.documentElement.lang = 'de-DE'` in the console.
customElements.define('ui-demo', UiDemo);
