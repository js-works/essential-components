# @local/menu-kit

The behavior of a menu without a framework: the trigger, the keys, the focus, submenus, a context menu, and showing and
placing the popup (in the top layer, by CSS anchor positioning). The popup: the library's, themeable
(`createPopupMenu()`, items of a fixed type), or headless: the client renders the items from the state.

```ts
import { createMenuTheme, createPopupMenu } from '@local/menu-kit';

const menu = createPopupMenu({
  triggerElement: document.querySelector('#actions')!,
  container: document.querySelector('#actions-menu')!,
  items: [
    { label: 'Edit', shortcut: 'E', onSelect: edit },
    { label: 'Export as', submenu: [{ label: 'PDF', onSelect: exportPdf }] },
    { items: [{ label: 'Delete', danger: true, onSelect: remove }] },
  ],
  theme: createMenuTheme({ minWidth: '14rem' }),
});
```

Headless: `createMenu({ items, render: (state) => …, onSelect })` with items of any type (ids from
`state.itemId(index)`; clicks: `menu.select(index)`).

`npm run dev`: the demo. `npm test`: the tests.
