import type { ReactNode } from 'react';
import { useId } from 'react';

import type { ActionLook } from '../../../api/react/index.js';
import * as styles from '../classes.js';
import { icons } from '../icons.js';
import type { Option } from './basics.js';
import { WithTip } from './basics.js';
import { buttonAttributes, buttonContent } from './buttons.js';
import { MenuPopup, useKitMenu } from './kit-menu.js';

export type { ToggleEntry };
export { ToggleMenu };

// One entry of a toggle menu: something that is on or off (a column that is shown or hidden).
type ToggleEntry = { key: string; label: ReactNode; checked: boolean; disabled: boolean };

// One action of a toggle menu, above its entries: a plain item that closes the menu.
type ToggleAction = { key: string; label: string; icon: ReactNode; disabled: boolean; onSelect: () => void };

// One choice of a toggle menu, at its top: a labeled group of radio items (e.g. the layout of the table).
type ToggleChoice = {
  label: string;
  value: string;
  options: readonly Option[];
  onChange: (value: string) => void;
};

type ToggleMenuProps = {
  icon: ReactNode;
  // The accessible name and the tooltip of the icon-only button.
  label: string;
  // At the top, with a separator after it.
  choice?: ToggleChoice;
  // Above the entries, with a separator between them (none without entries).
  actions?: readonly ToggleAction[];
  entries: readonly ToggleEntry[];
  onToggle: (key: string, checked: boolean) => void;
};

// An icon-only ghost button with a menu of checkbox items (a menu of `@local/menu-kit`), e.g. the columns to show. The
// menu stays open while its items are toggled or chosen (Escape or a click outside closes it); its actions close it.
// Every checkbox item shows a checkbox in front, only as a picture of its state (like the options of a multiple
// select). It opens below the button, aligned to its end. A choice (radio items with a check at the chosen one, under
// its label) comes first, then the actions (plain items), then the entries, with separators between them. The items
// are counted in that order.
function ToggleMenu({ icon, label, choice, actions = [], entries, onToggle }: ToggleMenuProps) {
  const options = choice?.options ?? [];
  const look: ActionLook = { icon, tip: label };

  const itemAt = (index: number) =>
    index < options.length
      ? { type: 'option' as const, option: options[index]! }
      : index < options.length + actions.length
      ? { type: 'action' as const, action: actions[index - options.length]! }
      : { type: 'entry' as const, entry: entries[index - options.length - actions.length]! };

  const kit = useKitMenu({
    count: options.length + actions.length + entries.length,
    placement: 'bottom-end',
    keepOpen: (index) => itemAt(index).type !== 'action',
    isDisabled: (index) => {
      const item = itemAt(index);

      return item.type === 'action' ? item.action.disabled : item.type === 'entry' && item.entry.disabled;
    },
    onSelect: (index) => {
      const item = itemAt(index);

      if (item.type === 'option') {
        choice?.onChange(item.option.value);
      } else if (item.type === 'action') {
        item.action.onSelect();
      } else {
        onToggle(item.entry.key, !item.entry.checked);
      }
    },
  });

  const groupLabelId = useId();

  return (
    <>
      <WithTip tip={label} describe={false} disabled={kit.open}>
        <button ref={kit.triggerRef} {...buttonAttributes(look, 'secondary', 'tool')}>
          {buttonContent(look, false)}
        </button>
      </WithTip>
      <MenuPopup kit={kit} className={`${styles.popup} ${styles.menuWithIcons}`} label={label}>
        {choice !== undefined && (
          <>
            <div role="group" className={styles.menuGroup} aria-labelledby={groupLabelId}>
              <div id={groupLabelId} className={styles.menuGroupLabel}>{choice.label}</div>
              {options.map((option, index) => (
                <div
                  key={option.value}
                  role="menuitemradio"
                  className={styles.menuItem}
                  aria-checked={option.value === choice.value}
                  {...kit.itemProps(index)}
                >
                  <span className={styles.menuIcon}>
                    <span className={styles.selectCheck}>
                      {option.value === choice.value && <icons.Check size={14} />}
                    </span>
                  </span>
                  <span className={styles.menuText}>{option.label}</span>
                </div>
              ))}
            </div>
            {(actions.length > 0 || entries.length > 0) && <div role="separator" className={styles.menuSeparator} />}
          </>
        )}
        {actions.map((action, index) => (
          <div key={action.key} role="menuitem" className={styles.menuItem} {...kit.itemProps(options.length + index)}>
            <span className={styles.menuIcon}>{action.icon}</span>
            <span className={styles.menuText}>{action.label}</span>
          </div>
        ))}
        {actions.length > 0 && entries.length > 0 && <div role="separator" className={styles.menuSeparator} />}
        {entries.map((entry, index) => (
          <div
            key={entry.key}
            role="menuitemcheckbox"
            className={styles.menuItem}
            aria-checked={entry.checked}
            {...kit.itemProps(options.length + actions.length + index)}
          >
            <span className={styles.menuIcon}>
              <input
                type="checkbox"
                className={styles.check}
                checked={entry.checked}
                readOnly
                tabIndex={-1}
                aria-hidden
              />
            </span>
            <span className={styles.menuText}>{entry.label}</span>
          </div>
        ))}
      </MenuPopup>
    </>
  );
}
