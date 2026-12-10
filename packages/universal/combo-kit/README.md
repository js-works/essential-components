# @local/combo-kit

The behavior of a select, combobox or autocomplete without a framework: the input's keys and typing, loading, the
selection, and showing and placing the popup (in the top layer, by CSS anchor positioning). The popup: the library's,
themeable (`comboPopup()`), or headless: the client renders it from the state.

```ts
import { comboPopup, createCombo, createComboTheme } from '@local/combo-kit';

const combo = createCombo({
  inputElement: document.querySelector('#country')!,
  popupContainer: document.querySelector('#country-popup')!,
  items: ['Austria', 'Germany', 'Switzerland'],
  render: comboPopup({ theme: createComboTheme({ maxHeight: '24rem' }), i18n }), // i18n: optional, an I18nAdapter
  onChange: (selected) => console.log(selected),
});
```

Headless: `render: (state, combo) => …` renders the popup's content (ids from `state.listboxId` and
`state.optionId(index)`; clicks: `combo.pick(index)`). The texts: `locales/*.json` (MessageFormat 2), the namespace
`comboKit`.

`npm run dev`: the demo. `npm test`: the tests.
