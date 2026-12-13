import type { CSSProperties, MouseEvent, ReactNode, TouchEvent } from 'react';
import { useLayoutEffect, useRef, useState } from 'react';

import type { MenuHandle } from '@local/ui-elements';

import type { TableAction } from '../../api/react/index.js';
import type { ActionItem, ContextMenuItem } from '../actions.js';
import type { ContextTarget } from '../state/use-context-menu.js';
import { flag, hasContent } from '../utils.js';
import * as classes from './classes.js';
import { icons } from './icons.js';
import type { KitMenu } from './widgets/kit-menu.js';
import { MenuPopup, useKitMenu } from './widgets/kit-menu.js';

export { RowContextMenu };

type RowContextMenuProps<Row> = {
  items: readonly ContextMenuItem<Row>[];
  available: (target: ContextTarget) => boolean;
  prepare: (target: ContextTarget) => boolean;
  invoke: (action: TableAction<Row>) => void;
  className: string;
  style?: CSSProperties;
  // The role of the trigger: the grid (`table`), or the list of cards in a narrow table (`list`).
  role?: 'table' | 'list';
  children: ReactNode;
};

// Where the browser's own menu is what the user wants: on a link, a field to type in (not on a checkbox or a radio,
// like the row's selection), and on text selected in the row (to copy it).
const BROWSER_MENU_TARGETS = [
  'a[href]',
  'input:not([type="checkbox"], [type="radio"], [type="button"], [type="submit"], [type="reset"])',
  'textarea',
  'select',
  '[contenteditable]:not([contenteditable="false"])',
].join(', ');

function keepsBrowserMenu(target: Element, row: Element): boolean {
  if (target.closest(BROWSER_MENU_TARGETS) !== null) {
    return true;
  }

  const selection = row.ownerDocument.getSelection();

  // A selection that is not empty and reaches into the row (the whole row or a part of it).
  return Array.from({ length: selection?.rangeCount ?? 0 }, (_, index) => selection?.getRangeAt(index))
    .some((range) => range !== undefined && !range.collapsed && range.intersectsNode(row));
}

// The data row (or its detail row) or the group header an event happened in, if any.
function rowOf(target: EventTarget | null | undefined): HTMLElement | null {
  return target instanceof Element ? target.closest<HTMLElement>('[data-row-key], [data-group-key]') : null;
}

function targetOf(row: HTMLElement): ContextTarget {
  const group = row.dataset['groupKey'];

  return group !== undefined ? { type: 'group', key: group } : { type: 'row', key: row.dataset['rowKey'] ?? '' };
}

// A press on touch this long opens the menu (where the browser fires no `contextmenu` for it), unless the finger moved
// further than `LONG_PRESS_SLOP` pixels.
const LONG_PRESS_MS = 500;
const LONG_PRESS_SLOP = 10;

// The text of an action or menu in the menu: its label, or the tip of an icon-only one.
function textOf<Row>(item: ActionItem<Row>): ReactNode {
  return item.label ?? item.tip;
}

// Whether a menu (or submenu) shows an icon column: when at least one of its entries has an icon.
function hasIcons<Row>(list: readonly ContextMenuItem<Row>[]): boolean {
  return list.some((item) => item.type !== 'separator' && hasContent(item.icon));
}

// The class of a (sub)menu's popup: with icons, a grid, so the texts line up (see `.menuWithIcons`).
function popupClassOf<Row>(list: readonly ContextMenuItem<Row>[]): string {
  return hasIcons(list) ? `${classes.popup} ${classes.menuWithIcons}` : classes.popup;
}

// The entries of a menu's list that are its items (not the separators), in order: the kit counts these.
function itemsOf<Row>(list: readonly ContextMenuItem<Row>[]): readonly ActionItem<Row>[] {
  return list.filter((item): item is ActionItem<Row> => item.type !== 'separator');
}

// The entries of the menu, or of a submenu (whose children are actions and separators). With icons in the list, every
// entry gets the icon's place, empty where it has none. A menu is the item of its submenu.
function Entries<Row>({ list, kit }: { list: readonly ContextMenuItem<Row>[]; kit: KitMenu }) {
  const withIcons = hasIcons(list);
  const indexOf = new Map(itemsOf(list).map((item, index) => [item.key, index]));

  return list.map((item) => {
    if (item.type === 'separator') {
      return <div key={item.key} role="separator" className={classes.menuSeparator} />;
    }

    const index = indexOf.get(item.key) ?? -1;
    const icon = withIcons ? <span className={classes.menuIcon}>{item.icon}</span> : null;

    if (item.type === 'menu') {
      const expanded = kit.submenuIndex === index;

      return (
        <div
          key={item.key}
          role="menuitem"
          className={classes.menuItem}
          data-variant={item.variant}
          aria-haspopup="menu"
          aria-expanded={expanded}
          data-popup-open={flag(expanded)}
          {...kit.itemProps(index)}
        >
          {icon}
          <span className={classes.menuText}>{textOf(item)}</span>
          <icons.ChevronRight size={14} className={classes.submenuChevron} />
        </div>
      );
    }

    return (
      <div
        key={item.key}
        role="menuitem"
        className={classes.menuItem}
        data-variant={item.variant}
        {...kit.itemProps(index)}
      >
        {icon}
        <span className={classes.menuText}>{textOf(item)}</span>
      </div>
    );
  });
}

type ContextSubmenuProps<Row> = {
  parent: MenuHandle | null;
  index: number;
  list: readonly ContextMenuItem<Row>[];
  invoke: (action: TableAction<Row>) => void;
  register: (index: number, menu: MenuHandle | undefined) => void;
};

// The submenu of a menu's item: a kit menu with the context menu as its parent, opened at its item (→, Enter, a
// click). Its popup is a sibling of the menu's in the layer, never inside it.
function ContextSubmenu<Row>({ parent, index, list, invoke, register }: ContextSubmenuProps<Row>) {
  const items = itemsOf(list);

  const kit = useKitMenu({
    count: items.length,
    trigger: false,
    parent,
    onSelect: (child) => {
      const item = items[child];

      if (item !== undefined && item.type !== 'menu') {
        invoke(item);
      }
    },
  });

  useLayoutEffect(() => {
    if (kit.menu === null) {
      return;
    }

    register(index, kit.menu);

    return () => register(index, undefined);
  }, [kit.menu, index, register]);

  return (
    <MenuPopup kit={kit} className={popupClassOf(list)}>
      <Entries list={list} kit={kit} />
    </MenuPopup>
  );
}

// The context menu of the rows and of the group headers (a menu of `createMenu()` of `@local/ui-elements` at a point): a right-click, a
// long press on touch, the context menu key or Shift+F10 on a row (at its corner, its first item highlighted). See
// contextMenuItems for its entries. Where the browser's menu is wanted (outside the data rows, see keepsBrowserMenu,
// and when there is nothing to show), the event is left alone. It is rendered in the layer of the root (so it gets
// the tokens of the theme).
function RowContextMenu<Row>(props: RowContextMenuProps<Row>) {
  const { items, available, prepare, invoke, className, style, role = 'table', children } = props;
  const entries = itemsOf(items);
  const submenus = useRef(new Map<number, MenuHandle>());
  // Where to open, once the menu's items for that row are rendered (`prepare` changes them).
  const [pending, setPending] = useState<{ x: number; y: number; at: 'first' | undefined }>();
  // A long press on touch: its timer and start, and whether it opened the menu.
  const press = useRef<{ timer: ReturnType<typeof setTimeout>; x: number; y: number; opened: boolean }>(undefined);

  const [register] = useState(() => (index: number, menu: MenuHandle | undefined) => {
    if (menu === undefined) {
      submenus.current.delete(index);
    } else {
      submenus.current.set(index, menu);
    }
  });

  const kit = useKitMenu({
    count: entries.length,
    trigger: false,
    submenu: (index) => submenus.current.get(index),
    onSelect: (index) => {
      const item = entries[index];

      if (item !== undefined && item.type !== 'menu') {
        invoke(item);
      }
    },
  });

  const { menu } = kit;

  useLayoutEffect(() => {
    if (pending !== undefined && menu !== null) {
      menu.openAt(pending.x, pending.y, pending.at);
      setPending(undefined);
    }
  }, [pending, menu]);

  // Opens the menu for the row or group header of the target, if it has one and the browser's menu is not wanted
  // there (then false). From the keyboard: at the target's corner, the first item highlighted.
  const openFor = (target: EventTarget | null, x: number, y: number, keyboard: boolean): boolean => {
    const row = rowOf(target);

    if (
      row === null || !(target instanceof Element) || !available(targetOf(row)) || keepsBrowserMenu(target, row)
      || !prepare(targetOf(row))
    ) {
      return false;
    }

    const corner = keyboard ? target.getBoundingClientRect() : undefined;

    setPending({ x: corner?.left ?? x, y: corner?.bottom ?? y, at: keyboard ? 'first' : undefined });

    return true;
  };

  // A context menu from the keyboard has no pointer (`pointerType` empty, or no position at all).
  const onContextMenu = (event: MouseEvent<HTMLDivElement>) => {
    const native = event.nativeEvent;
    const keyboard = ('pointerType' in native && native.pointerType === '')
      || (event.clientX === 0 && event.clientY === 0);

    if (openFor(event.target, event.clientX, event.clientY, keyboard)) {
      event.preventDefault();
    }
  };

  const endPress = () => {
    clearTimeout(press.current?.timer);
    press.current = undefined;
  };

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    const target = event.target;

    endPress();

    if (event.touches.length !== 1 || touch === undefined) {
      return;
    }

    const { clientX: x, clientY: y } = touch;

    press.current = {
      x,
      y,
      opened: false,
      timer: setTimeout(() => {
        if (press.current !== undefined) {
          press.current.opened = openFor(target, x, y, false);
        }
      }, LONG_PRESS_MS),
    };
  };

  const onTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];

    if (
      press.current !== undefined && !press.current.opened && touch !== undefined
      && Math.hypot(touch.clientX - press.current.x, touch.clientY - press.current.y) > LONG_PRESS_SLOP
    ) {
      endPress();
    }
  };

  // The press that opened the menu clicks nothing (the row would be clicked when the finger is lifted).
  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (press.current?.opened === true) {
      event.preventDefault();
    }

    endPress();
  };

  return (
    <>
      <div
        role={role}
        className={className}
        style={style}
        onContextMenu={onContextMenu}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={endPress}
      >
        {children}
      </div>
      <MenuPopup kit={kit} className={popupClassOf(items)}>
        <Entries list={items} kit={kit} />
      </MenuPopup>
      {entries.map((item, index) =>
        item.type === 'menu'
          ? (
            <ContextSubmenu
              key={item.key}
              parent={menu}
              index={index}
              list={item.actions}
              invoke={invoke}
              register={register}
            />
          )
          : null
      )}
    </>
  );
}
