import type { KeyboardEventHandler } from 'react';
import { useId } from 'react';

import { SelectField } from '@local/ui-elements/react';

import { useThemed } from '../../config.js';
import { flag } from '../../utils.js';
import * as styles from '../classes.js';
import { icons } from '../icons.js';
import { TableUiElements, useLabelText } from '../table-ui-elements.js';
import type { Option } from './basics.js';
import { ClearButton } from './basics.js';
import { MenuPopup, useKitMenu } from './kit-menu.js';

export { MatchSelect, PageSizeField, SearchField, SelectInput };

type SearchFieldProps = {
  value: string;
  // The accessible name and the placeholder.
  label: string;
  clearLabel: string;
  onChange: (text: string) => void;
  onClear: () => void;
  onKeyDown: KeyboardEventHandler;
  // Not usable for now (e.g. while the filter view is shown).
  inert?: boolean;
};

function SearchField(props: SearchFieldProps) {
  const { value, label, clearLabel, onChange, onClear, onKeyDown, inert = false } = props;

  return (
    <div className={styles.searchField} inert={inert}>
      <span className={styles.fieldIcon}>
        <icons.Search />
      </span>
      <input
        type="text"
        className={styles.input}
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        onKeyDown={onKeyDown}
      />
      {value !== '' && <ClearButton label={clearLabel} onClick={onClear} />}
    </div>
  );
}

type PageSizeFieldProps = {
  value: string;
  // The name of the group of sizes ("Page Size"), and the text of the button ("10 per page"), its name and the menu's.
  label: string;
  text: string;
  // A new page size is being loaded: a small turning spinner in place of the chevron.
  pending?: boolean;
  // Where the menu opens: above the button (the footer, at the bottom; the default) or below it (the toolbar).
  below?: boolean;
  // The group's name as a heading above the sizes (the toolbar, where the button shows only the item range); else it
  // only names the group for assistive technology (the footer's button says "10 per page").
  heading?: boolean;
  options: readonly Option[];
  onChange: (value: string) => void;
};

// The page size of the footer: a ghost button with the size as text and a chevron, like the view controls of the
// toolbar, so it does not look like a form field (which never matched the selects of the app's UI library). It opens a
// menu in the look of the other menus (the context menu, the column menu's layout): the sizes one below the other, a
// check at the current one (radio items of a menu of `createMenu()`). Above the button (the footer is at the bottom),
// aligned to its end; another size closes it, the current one changes nothing and keeps it open.
function PageSizeField(
  { value, label, text, pending = false, below = false, heading = false, options, onChange }: PageSizeFieldProps,
) {
  const headingId = useId();
  const kit = useKitMenu({
    count: options.length,
    placement: below ? 'bottom-end' : 'top-end',
    keepOpen: (index) => options[index]?.value === value,
    onSelect: (index) => {
      const next = options[index];

      if (next !== undefined && next.value !== value) {
        onChange(next.value);
      }
    },
  });

  return (
    <>
      <button
        ref={kit.triggerRef}
        type="button"
        className={`${styles.button} ${styles.pageSizeButton}`}
        data-placement="tool"
        data-pending={flag(pending)}
      >
        <span>{text}</span>
        {pending ? <span className={styles.pendingSpinner} aria-hidden="true" /> : <icons.ChevronDown size={14} />}
      </button>
      {/* The menu is named by its button's text, the group of sizes by `label`. */}
      <MenuPopup kit={kit} className={`${styles.popup} ${styles.menuWithIcons}`} label={text}>
        <div
          role="group"
          aria-label={heading ? undefined : label}
          aria-labelledby={heading ? headingId : undefined}
          className={styles.menuGroup}
        >
          {heading && <div id={headingId} className={styles.menuGroupLabel}>{label}</div>}
          {options.map((option, index) => (
            <div
              key={option.value}
              role="menuitemradio"
              className={`${styles.menuItem} ${styles.pageSizeItem}`}
              aria-checked={option.value === value}
              {...kit.itemProps(index)}
            >
              <span className={styles.menuIcon}>
                <span className={styles.selectCheck}>{option.value === value && <icons.Check size={14} />}</span>
              </span>
              <span className={styles.menuText}>{option.label}</span>
            </div>
          ))}
        </div>
      </MenuPopup>
    </>
  );
}

type MatchSelectProps = {
  value: string;
  // Its accessible name.
  label: string;
  options: readonly Option[];
  onChange: (value: string) => void;
};

// A small select as a chip inside a text field, at its start (how a text filter matches: contains, starts with, ends
// with): the `SelectField` of `@local/ui-elements`, in the slot `start` of the text field. As wide as its longest option.
function MatchSelect({ value, label, options, onChange }: MatchSelectProps) {
  const themed = useThemed();
  const width = Math.max(...options.map((option) => option.label.length));

  return (
    <SelectField
      className={styles.matchSelect}
      style={{ width: themed(`calc(${width}ch + var(--param-spacing-xs) + 2rem)`) }}
      label={label}
      required
      options={options}
      value={value}
      onChange={(next) => next[0] !== undefined && onChange(next[0])}
    />
  );
}

type SelectInputProps = {
  value: string;
  options: readonly Option[];
  labelledBy: string;
  onChange: (value: string) => void;
};

// A single select that always has a value (e.g. an editor of a row): the `SelectField` of `@local/ui-elements`, required
// (no clear button), its label the one of `labelledBy` (hidden: the edit form shows it).
function SelectInput({ value, options, labelledBy, onChange }: SelectInputProps) {
  const label = useLabelText(labelledBy);

  return (
    <TableUiElements>
      <SelectField
        className={styles.editorField}
        label={label}
        required
        options={options}
        value={value}
        onChange={(next) => next[0] !== undefined && onChange(next[0])}
      />
    </TableUiElements>
  );
}
