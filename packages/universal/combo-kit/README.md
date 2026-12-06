# @local/combo-kit

The behavior of a select, combobox or autocomplete, headless and without a framework: the input's keys and typing,
loading, the selection, and showing and placing the popup (in the top layer, by CSS anchor positioning). The client
renders the popup's content and the chips from the state, with whatever it uses.

```ts
import { createCombo } from '@local/combo-kit';

const combo = createCombo({
  inputElement: document.querySelector('#country')!,
  popupContainer: document.querySelector('#country-popup')!,
  items: ['Austria', 'Germany', 'Switzerland'],
  render: (state) => renderOptions(state), // ids from state.listboxId and state.optionId(index); clicks: combo.pick(index)
  onChange: (selected) => console.log(selected),
});
```

`npm run dev`: the demo. `npm test`: the tests.
