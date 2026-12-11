import type { KeyboardEventHandler } from 'react';
import { useId, useLayoutEffect } from 'react';

import { flag } from '../../utils.js';
import * as styles from '../classes.js';
import { icons } from '../icons.js';
import type { Option } from './basics.js';
import { ClearButton } from './basics.js';
import { ComboPopup, useKitCombo } from './kit-combo.js';
import { MenuPopup, useKitMenu } from './kit-menu.js';

export { FilterSelectField, FilterTextField, PageSizeField, PrefixedTextField, SearchField, SelectInput };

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
// check at the current one (radio items of a `@local/menu-kit` menu). Above the button (the footer is at the bottom),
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

type PrefixedTextFieldProps = FilterTextFieldProps & {
  prefix: { value: string; label: string; options: readonly Option[]; onChange: (value: string) => void };
};

// A text field with a small select inside it, at its start, as a chip (e.g. how a text filter matches: contains,
// starts with, ends with). The select is one of ours (`SelectField`), with its chevron.
function PrefixedTextField({ prefix, ...field }: PrefixedTextFieldProps) {
  return (
    <div className={styles.prefixedField}>
      <div className={styles.prefixSelect}>
        <SelectField
          value={[prefix.value]}
          multiple={false}
          options={prefix.options}
          naming={{ 'aria-label': prefix.label }}
          onChange={(next) => next[0] !== undefined && prefix.onChange(next[0])}
        />
        <span className={styles.fieldEnd}>
          <icons.ChevronDown size={14} />
        </span>
      </div>
      <FilterTextField {...field} />
    </div>
  );
}

type FilterTextFieldProps = {
  value: string;
  placeholder: string;
  labelledBy: string;
  clearLabel: string;
  onChange: (text: string) => void;
  onClear: () => void;
  onKeyDown?: KeyboardEventHandler;
};

function FilterTextField(props: FilterTextFieldProps) {
  const { value, placeholder, labelledBy, clearLabel, onChange, onClear, onKeyDown } = props;

  return (
    <div className={styles.field}>
      <input
        type="text"
        className={styles.input}
        aria-labelledby={labelledBy}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        onKeyDown={onKeyDown}
      />
      {value !== '' && <ClearButton label={clearLabel} onClick={onClear} />}
    </div>
  );
}

type FilterSelectFieldProps = {
  value: readonly string[];
  // Shown while nothing is selected. In a single select it is also the option that selects nothing.
  placeholder: string;
  labelledBy: string;
  clearLabel: string;
  multiple: boolean;
  options: readonly Option[];
  onChange: (value: readonly string[]) => void;
};

// A select (`SelectField`), for a single and for a multiple select. The value is a list of none, one or several option
// values, whatever the mode. Both show a clear button while something is selected, before their arrow (which is always
// there, and turns while the list is open). A single select also has an option for "nothing" (the placeholder, value
// ''), so it can be cleared from its list as well.
function FilterSelectField(props: FilterSelectFieldProps) {
  const { value, placeholder, labelledBy, clearLabel, multiple, options, onChange } = props;

  return (
    <div className={`${styles.field} ${styles.listField}`}>
      <SelectField
        value={value}
        multiple={multiple}
        options={multiple ? options : [{ value: '', label: placeholder }, ...options]}
        placeholder={placeholder}
        naming={{ 'aria-labelledby': labelledBy }}
        onChange={(next) => onChange(next.filter((item) => item !== ''))}
      />
      {value.length > 0 && <ClearButton label={clearLabel} onClick={() => onChange([])} />}
      <span className={styles.fieldEnd}>
        <icons.ChevronDown size={14} />
      </span>
    </div>
  );
}

type SelectInputProps = {
  value: string;
  options: readonly Option[];
  labelledBy: string;
  onChange: (value: string) => void;
};

// A single select that always has a value (e.g. an editor of a row): the look of the other selects, with its chevron,
// and no clear button.
function SelectInput({ value, options, labelledBy, onChange }: SelectInputProps) {
  return (
    <div className={styles.field}>
      <SelectField
        value={[value]}
        multiple={false}
        options={options}
        naming={{ 'aria-labelledby': labelledBy }}
        onChange={(next) => next[0] !== undefined && onChange(next[0])}
      />
      <span className={styles.fieldEnd}>
        <icons.ChevronDown size={14} />
      </span>
    </div>
  );
}

type SelectFieldProps = {
  value: readonly string[];
  multiple: boolean;
  options: readonly Option[];
  placeholder?: string;
  // The accessible name of the trigger: a label of its own, or the id of an element that names it.
  naming: { 'aria-label': string } | { 'aria-labelledby': string };
  onChange: (value: readonly string[]) => void;
};

// A select of `@local/combo-kit` (`editable: false`): a read-only input that looks like our text inputs and shows the
// chosen labels (comma separated) or the placeholder. The list opens below it, at least as wide, in the look of our
// menus: a single select with a checkmark in front of the chosen option, a multiple select with a checkbox in front of
// every option. It is rendered into the layer of the root, so it gets the tokens of the theme. It is not modal: the
// page stays usable while it is open.
function SelectField({ value, multiple, options, placeholder, naming, onChange }: SelectFieldProps) {
  const chosen = value.filter((item) => item !== '');
  const labelOf = (item: string) => options.find((option) => option.value === item)?.label ?? item;
  const text = chosen.length === 0 ? placeholder ?? '' : chosen.map(labelOf).join(', ');

  // A single select without a choice has the option of '' (the placeholder's), if it has one.
  const selected = (multiple ? chosen : [value[0] ?? ''])
    .map((item) => options.find((option) => option.value === item))
    .filter((option) => option !== undefined);

  const kit = useKitCombo({
    items: options,
    selected,
    multiple,
    editable: false,
    onChange: (next) => onChange(next.map((option) => option.value)),
  });

  const { combo, state, input } = kit;

  // The input shows the chosen labels (the kit writes a single pick's label, and nothing for a multiple one).
  useLayoutEffect(() => {
    if (input !== null && input.value !== text) {
      input.value = text;
    }
  });

  return (
    <>
      <input
        ref={kit.inputRef}
        type="text"
        className={`${styles.input} ${styles.select}`}
        data-empty={flag(chosen.length === 0)}
        {...naming}
      />
      <ComboPopup popupRef={kit.popupRef} open={state?.open ?? false} className={styles.popup}>
        {state !== null && (
          <div role="listbox" id={state.listboxId} aria-multiselectable={multiple || undefined} {...naming}>
            {state.options.map((option, index) => {
              const checked = state.isSelected(option);

              return (
                <div
                  key={option.value}
                  id={state.optionId(index)}
                  role="option"
                  className={styles.selectItem}
                  aria-selected={checked}
                  data-selected={flag(checked)}
                  data-highlighted={flag(state.activeIndex === index)}
                  onPointerMove={() => combo?.highlight(index)}
                  onClick={() =>
                    combo?.pick(index)}
                >
                  <OptionMark multiple={multiple} checked={checked} />
                  <span className={styles.selectText}>{option.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </ComboPopup>
    </>
  );
}

// What an option shows in front of its label. A multiple select shows a checkbox, but only as a picture of the state:
// the option is the control, so the checkbox is hidden from assistive technology and takes no clicks or focus. A
// single select shows a checkmark at the chosen option, and keeps its room on every option, so the labels line up.
function OptionMark({ multiple, checked }: { multiple: boolean; checked: boolean }) {
  return multiple
    ? <input type="checkbox" className={styles.check} checked={checked} readOnly tabIndex={-1} aria-hidden />
    : <span className={styles.selectCheck}>{checked && <icons.Check size={14} />}</span>;
}
