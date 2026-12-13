import type { ReactNode } from 'react';
import { useContext, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import type { Menu, MenuHandle, MenuPlacement, MenuState } from '@local/ui-elements';
import { createMenu } from '@local/ui-elements';

import { flag } from '../../utils.js';
import { LayerContext } from '../layer.js';

export type { KitMenu };
export { MenuPopup, useKitMenu };

type KitMenuOptions = {
  // The number of items. The menu's items are their indices: React renders them, the kit only counts them.
  count: number;
  onSelect: (index: number) => void;
  // Choosing the item keeps the menu open (a check or radio item).
  keepOpen?: (index: number) => boolean;
  isDisabled?: (index: number) => boolean;
  // The item's submenu (a menu of `useKitMenu` with this one as its `parent`).
  submenu?: (index: number) => MenuHandle | undefined;
  placement?: MenuPlacement;
  // Opened by a button (`triggerRef`); without one, by `openAt()` (a context menu) or by its parent (a submenu).
  trigger?: boolean;
  // A submenu: its parent's menu, `null` while the parent has none yet.
  parent?: MenuHandle | null;
};

type KitMenu = {
  menu: Menu<number> | null;
  open: boolean;
  activeIndex: number;
  // The item whose submenu is open, `-1`: none.
  submenuIndex: number;
  triggerRef: (element: HTMLElement | null) => void;
  popupRef: (element: HTMLElement | null) => void;
  // What an item's element needs: its id (the popup's `aria-activedescendant`), the highlight, the pointer's events.
  itemProps: (index: number) => {
    id: string | undefined;
    'aria-disabled': true | undefined;
    'data-disabled': '' | undefined;
    'data-highlighted': '' | undefined;
    onPointerMove: () => void;
    onPointerLeave: () => void;
    onClick: () => void;
  };
};

function indices(count: number): readonly number[] {
  return Array.from({ length: count }, (_, index) => index);
}

// A menu of `@local/ui-elements` (`createMenu()`, headless) for React: the kit handles the trigger, the keys, the focus,
// the highlight, a click outside, submenus, and shows and places the popup (a popover in the top layer); React renders
// the items in the table's look (see `MenuPopup`). The items' labels for the type-ahead are their texts in the popup.
function useKitMenu(options: KitMenuOptions): KitMenu {
  const { count, placement, trigger: withTrigger = true, parent } = options;
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const [popup, setPopup] = useState<HTMLElement | null>(null);
  const [menu, setMenu] = useState<Menu<number> | null>(null);
  const [state, setState] = useState<MenuState<number> | null>(null);
  // The latest options: the kit calls them later, from its own listeners.
  const latest = useRef(options);

  latest.current = options;

  useLayoutEffect(() => {
    if (popup === null || (withTrigger && trigger === null) || parent === null) {
      return;
    }

    const created: Menu<number> = createMenu<number>({
      popupContainer: popup,
      triggerElement: trigger ?? undefined,
      parent,
      placement,
      items: indices(latest.current.count),
      onSelect: (index) => latest.current.onSelect(index),
      keepOpen: (index) => latest.current.keepOpen?.(index) ?? false,
      isDisabled: (index) => latest.current.isDisabled?.(index) ?? false,
      submenu: (index) => latest.current.submenu?.(index),
      getLabel: (index): string =>
        popup.querySelector(`[id="${created.state.itemId(index)}"]`)?.textContent?.trim() ?? '',
    });

    const unsubscribe = created.subscribe(setState);

    setMenu(created);
    setState(created.state);

    return () => {
      unsubscribe();
      created.destroy();
      setMenu(null);
      setState(null);
    };
  }, [popup, trigger, withTrigger, parent, placement]);

  useLayoutEffect(() => {
    if (menu !== null && menu.state.items.length !== count) {
      menu.update({ items: indices(count) });
    }
  }, [menu, count]);

  const activeIndex = state?.activeIndex ?? -1;

  return {
    menu,
    open: state?.open ?? false,
    activeIndex,
    submenuIndex: state?.submenuIndex ?? -1,
    triggerRef: setTrigger,
    popupRef: setPopup,
    itemProps: (index) => {
      const disabled = options.isDisabled?.(index) ?? false;

      return {
        id: state?.itemId(index),
        'aria-disabled': disabled ? true : undefined,
        'data-disabled': flag(disabled),
        'data-highlighted': flag(activeIndex === index),
        onPointerMove: () => menu?.highlight(index),
        onPointerLeave: () => menu?.highlight(-1),
        onClick: () => menu?.select(index),
      };
    },
  };
}

type MenuPopupProps = {
  kit: KitMenu;
  className: string;
  // The menu's name (the trigger's text).
  label?: string;
  children: ReactNode;
};

// The popup of a kit menu, in the layer of the root (so it gets the theme's rules): a popover from the start, so it is
// never seen before the kit takes it over. Its items only while it is open. `aria-hidden` while closed: a test's DOM
// has no Popover API, which hides it in a browser.
function MenuPopup({ kit, className, label, children }: MenuPopupProps) {
  const layer = useContext(LayerContext);

  if (layer === null) {
    return null;
  }

  return createPortal(
    <div
      ref={kit.popupRef}
      popover="manual"
      className={className}
      aria-label={label}
      aria-hidden={!kit.open || undefined}
    >
      {kit.open ? children : null}
    </div>,
    layer,
  );
}
