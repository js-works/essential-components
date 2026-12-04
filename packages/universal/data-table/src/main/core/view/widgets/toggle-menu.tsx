import { Menu as BaseMenu } from '@base-ui/react/menu';
import type { ReactNode } from 'react';
import { useContext, useState } from 'react';

import type { ActionLook } from '../../../api/react/index.js';
import * as styles from '../classes.js';
import { icons } from '../icons.js';
import { LayerContext } from '../layer.js';
import type { Option } from './basics.js';
import { WithTip } from './basics.js';
import { buttonAttributes, buttonContent } from './buttons.js';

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

// An icon-only ghost button with a menu of checkbox items (Base UI's Menu.CheckboxItem), e.g. the columns to show. The
// menu stays open while its items are toggled or chosen (Escape or a click outside closes it). Every item shows a
// checkbox in front, only as a picture of its state (like the options of a multiple select). It opens below the button,
// aligned to its end. A choice (radio items with a check at the chosen one, under its label) comes first, then the
// actions (plain items), then the entries, with separators between them.
function ToggleMenu({ icon, label, choice, actions = [], entries, onToggle }: ToggleMenuProps) {
  const layer = useContext(LayerContext);
  const [open, setOpen] = useState(false);
  const look: ActionLook = { icon, tip: label };

  return (
    <BaseMenu.Root modal={false} open={open} onOpenChange={setOpen}>
      <WithTip tip={label} describe={false} disabled={open}>
        <BaseMenu.Trigger {...buttonAttributes(look, 'secondary', 'tool')}>
          {buttonContent(look, false)}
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
          <BaseMenu.Popup className={`${styles.popup} ${styles.menuWithIcons}`}>
            {choice !== undefined && (
              <>
                <BaseMenu.Group className={styles.menuGroup}>
                  <BaseMenu.GroupLabel className={styles.menuGroupLabel}>{choice.label}</BaseMenu.GroupLabel>
                  <BaseMenu.RadioGroup
                    className={styles.menuGroup}
                    value={choice.value}
                    onValueChange={(value: string) => choice.onChange(value)}
                  >
                    {choice.options.map((option) => (
                      <BaseMenu.RadioItem
                        key={option.value}
                        value={option.value}
                        className={styles.menuItem}
                        closeOnClick={false}
                      >
                        <span className={styles.menuIcon}>
                          <span className={styles.selectCheck}>
                            <BaseMenu.RadioItemIndicator>
                              <icons.Check size={14} />
                            </BaseMenu.RadioItemIndicator>
                          </span>
                        </span>
                        <span className={styles.menuText}>{option.label}</span>
                      </BaseMenu.RadioItem>
                    ))}
                  </BaseMenu.RadioGroup>
                </BaseMenu.Group>
                {(actions.length > 0 || entries.length > 0) && <BaseMenu.Separator className={styles.menuSeparator} />}
              </>
            )}
            {actions.map((action) => (
              <BaseMenu.Item
                key={action.key}
                className={styles.menuItem}
                disabled={action.disabled}
                onClick={action.onSelect}
              >
                <span className={styles.menuIcon}>{action.icon}</span>
                <span className={styles.menuText}>{action.label}</span>
              </BaseMenu.Item>
            ))}
            {actions.length > 0 && entries.length > 0 && <BaseMenu.Separator className={styles.menuSeparator} />}
            {entries.map((entry) => (
              <BaseMenu.CheckboxItem
                key={entry.key}
                className={styles.menuItem}
                checked={entry.checked}
                disabled={entry.disabled}
                closeOnClick={false}
                onCheckedChange={(checked) => onToggle(entry.key, checked)}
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
              </BaseMenu.CheckboxItem>
            ))}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}
