# @local/menu-kit

The behavior of a menu, headless and without a framework: the trigger, the keys, the focus, submenus, a context menu,
and showing and placing the popup (in the top layer, by CSS anchor positioning). The client renders the items from the
state, with whatever it uses.

```ts
import { createMenu } from '@local/menu-kit';

const menu = createMenu({
  triggerElement: document.querySelector('#actions')!,
  popupContainer: document.querySelector('#actions-menu')!,
  items: ['Edit', 'Duplicate', 'Delete'],
  render: (state) => renderItems(state), // ids from state.itemId(index); clicks: menu.select(index)
  onSelect: (item) => console.log(item),
});
```

`npm run dev`: the demo. `npm test`: the tests.
