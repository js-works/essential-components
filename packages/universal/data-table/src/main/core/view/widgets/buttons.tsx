import { Menu as BaseMenu } from '@base-ui/react/menu';
import type { ReactNode } from 'react';
import { useContext, useState } from 'react';

import type { ActionLook, ActionVariant, SortDirection } from '../../../api/react/index.js';
import { flag, hasContent } from '../../utils.js';
import * as styles from '../classes.js';
import { icons } from '../icons.js';
import { LayerContext } from '../layer.js';
import { WithTip } from './basics.js';

export type { ButtonPlacement, MenuEntry };
export { ActionButton, ActionMenu, buttonAttributes, buttonContent, PageButton, PagerButton, SortButton };

// Where a button sits. The actions of the toolbar are the standard buttons (outlined, or filled for primary and
// danger), its view controls (`tool`: filter, reload) are ghost buttons, the buttons in a row are link-like and smaller.
type ButtonPlacement = 'toolbar' | 'tool' | 'row';

// One entry of an open action menu. The row is already bound, so `onClick` takes no argument.
type MenuEntry =
  | { type: 'separator'; key: string }
  | {
    type: 'action';
    key: string;
    label: ReactNode;
    icon: ReactNode;
    variant: ActionVariant;
    onClick: () => void;
  };

const pagerIcons = {
  previous: icons.ChevronLeft,
  next: icons.ChevronRight,
} as const;

type PagerButtonProps = {
  icon: keyof typeof pagerIcons;
  label: string;
  disabled: boolean;
  onClick: () => void;
};

function PagerButton({ icon, label, disabled, onClick }: PagerButtonProps) {
  const Icon = pagerIcons[icon];

  return (
    <button
      type="button"
      className={`${styles.iconButton} ${styles.pagerButton}`}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      <Icon />
    </button>
  );
}

// A page number of the pager. The current page is marked (`aria-current`, a light accent tint) and does nothing.
// `width`: its least width (the one every slot of the pager gets, see `Footer`). `pending`: its page is being loaded (a
// turning ring around it, `data-pending`).
function PageButton(
  { page, label, current, pending = false, width, onClick }: {
    page: number;
    label: string;
    current: boolean;
    pending?: boolean;
    width: string;
    onClick: () => void;
  },
) {
  return (
    <button
      type="button"
      className={styles.pageButton}
      data-pending={flag(pending)}
      style={{ minWidth: width }}
      aria-label={label}
      aria-current={current ? 'page' : undefined}
      onClick={current ? undefined : onClick}
    >
      {page}
    </button>
  );
}

// A sortable column header. The whole header cell around it handles the click, so it has no onClick of its own.
// Without a direction the column is not sorted, and its icon is faint (the stylesheet does that).
function SortButton(
  props: { tip: string; header: ReactNode; direction: SortDirection | undefined },
) {
  const { tip, header, direction } = props;
  const icon = direction === undefined
    ? <icons.SortHeads size={14} className={styles.unsortedIcon} />
    : direction === 'asc'
    ? <icons.ArrowUp size={14} />
    : <icons.ArrowDown size={14} />;

  return (
    // The tooltip is anchored to the header text, so it keeps a bigger gap: it sits above the whole header cell (its
    // padding and the rounded hover shape), not over it.
    <WithTip tip={tip} describe offset={12}>
      <button type="button" className={styles.sortButton}>
        <span className={styles.headerText}>{header}</span>
        {icon}
      </button>
    </WithTip>
  );
}

type ActionButtonProps = {
  look: ActionLook;
  variant: ActionVariant;
  placement: ButtonPlacement;
  busy?: boolean;
  // Shown, but not usable (e.g. Reset and Clear of the filter drawer while they would change nothing).
  disabled?: boolean;
  onClick: () => void;
};

// The inside of an action button: the icon in front, then the label. Without a label it is an icon-only button, whose
// accessible name is the tip.
function buttonContent(look: ActionLook, chevron: boolean): ReactNode {
  return (
    <>
      {hasContent(look.icon) && <span className={styles.buttonIcon}>{look.icon}</span>}
      {look.label !== undefined && <span className={styles.buttonLabel}>{look.label}</span>}
      {chevron && <icons.ChevronDown size={look.label === undefined ? 12 : 14} />}
    </>
  );
}

function buttonAttributes(look: ActionLook, variant: ActionVariant, placement: ButtonPlacement) {
  return {
    type: 'button',
    className: styles.button,
    'aria-label': look.label === undefined ? look.tip : undefined,
    'data-variant': variant,
    'data-placement': placement,
    'data-icon-only': flag(look.label === undefined),
  } as const;
}

// `busy`: something is running (the Reload button while loading): its icon turns.
function ActionButton(
  { look, variant, placement, busy = false, disabled = false, onClick }: ActionButtonProps,
) {
  return (
    <WithTip tip={look.tip} describe={look.label !== undefined}>
      <button
        {...buttonAttributes(look, variant, placement)}
        data-busy={flag(busy)}
        disabled={disabled}
        onClick={onClick}
      >
        {buttonContent(look, false)}
      </button>
    </WithTip>
  );
}

type ActionMenuProps = Omit<ActionButtonProps, 'onClick' | 'busy' | 'disabled'> & {
  // A chevron after the content (an icon-only button then is no longer square).
  chevron: boolean;
  entries: readonly MenuEntry[];
};

// A button with a flat list of actions (Base UI's Menu): arrow keys, Home, End and typing move between the items,
// Enter chooses one, Escape and a click outside close it, and the focus goes back to the button. The list opens below
// the button, aligned to its end (the actions of the toolbar and the action column both sit at the right), so it does
// not reach past the table. It is rendered in the layer of the root (so it gets the tokens of the theme). It is not modal. The
// tooltip of the button is disabled while the menu is open.
function ActionMenu({ look, variant, placement, chevron, entries }: ActionMenuProps) {
  const layer = useContext(LayerContext);
  const [open, setOpen] = useState(false);
  const withIcons = entries.some((entry) => entry.type !== 'separator' && hasContent(entry.icon));

  return (
    <BaseMenu.Root modal={false} open={open} onOpenChange={setOpen}>
      <WithTip tip={look.tip} describe={look.label !== undefined} disabled={open}>
        <BaseMenu.Trigger {...buttonAttributes(look, variant, placement)} data-chevron={flag(chevron)}>
          {buttonContent(look, chevron)}
        </BaseMenu.Trigger>
      </WithTip>
      <BaseMenu.Portal container={layer}>
        <BaseMenu.Positioner
          className={styles.popupPositioner}
          side="bottom"
          align="end"
          sideOffset={4}
          positionMethod="fixed"
        >
          {/* With icons (at least one entry has one), every entry gets the icon's place, so the texts line up. */}
          <BaseMenu.Popup className={withIcons ? `${styles.popup} ${styles.menuWithIcons}` : styles.popup}>
            {entries.map((entry) =>
              entry.type === 'separator'
                ? <BaseMenu.Separator key={entry.key} className={styles.menuSeparator} />
                : (
                  <BaseMenu.Item
                    key={entry.key}
                    className={styles.menuItem}
                    data-variant={entry.variant}
                    onClick={entry.onClick}
                  >
                    {withIcons && <span className={styles.menuIcon}>{entry.icon}</span>}
                    <span className={styles.menuText}>{entry.label}</span>
                  </BaseMenu.Item>
                )
            )}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}
