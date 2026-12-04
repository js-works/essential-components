import { Menu as BaseMenu } from '@base-ui/react/menu';
import { Select as BaseSelect } from '@base-ui/react/select';
import type { KeyboardEventHandler } from 'react';
import { useContext } from 'react';

import { flag } from '../../utils.js';
import * as styles from '../classes.js';
import { icons } from '../icons.js';
import { LayerContext } from '../layer.js';
import type { Option } from './basics.js';
import { ClearButton } from './basics.js';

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
  options: readonly Option[];
  onChange: (value: string) => void;
};

// The page size of the footer: a ghost button with
// the size as text and a chevron, like the view controls of the toolbar, so it does not look like a form field (which
// never matched the selects of the app's UI library). It opens a menu in the look of the other menus (the context menu,
// the column menu's layout): the sizes one below the other, a check at the current one (Base UI's `Menu` with radio
// items). Above the button (the footer is at the bottom), aligned to its end; another size closes it, the current one
// changes nothing and keeps it open.
function PageSizeField({ value, label, text, pending = false, options, onChange }: PageSizeFieldProps) {
  const layer = useContext(LayerContext);

  return (
    <BaseMenu.Root modal={false}>
      <BaseMenu.Trigger
        className={`${styles.button} ${styles.pageSizeButton}`}
        data-placement="tool"
        data-pending={flag(pending)}
      >
        <span>{text}</span>
        {pending ? <span className={styles.pendingSpinner} aria-hidden="true" /> : <icons.ChevronDown size={14} />}
      </BaseMenu.Trigger>
      <BaseMenu.Portal container={layer}>
        <BaseMenu.Positioner
          className={styles.popupPositioner}
          side="top"
          align="end"
          sideOffset={4}
          positionMethod="fixed"
        >
          {/* The menu is named by its button (Base UI), the group of sizes by `label`. */}
          <BaseMenu.Popup className={`${styles.popup} ${styles.menuWithIcons}`}>
            <BaseMenu.RadioGroup
              aria-label={label}
              className={styles.menuGroup}
              value={value}
              // Base UI reports a click on the current size as a change too: that one changes nothing.
              onValueChange={(next: string) => next !== value && onChange(next)}
            >
              {options.map((option) => (
                <BaseMenu.RadioItem
                  key={option.value}
                  value={option.value}
                  className={`${styles.menuItem} ${styles.pageSizeItem}`}
                  // The current size changes nothing: the menu stays open.
                  closeOnClick={option.value !== value}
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
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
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

// A select of Base UI, for a single and for a multiple select. The value is a list of none, one or several option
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

// The trigger looks like our text inputs. The list opens below it (not over it, as Base UI does by default), in the
// look of our menus: a single select with a checkmark in front of the chosen option, a multiple select with a checkbox
// in front of every option. It is rendered into the layer of the root, so it gets the
// tokens of the theme. It is not modal: the page stays usable while it is open.
function SelectField({ value, multiple, options, placeholder, naming, onChange }: SelectFieldProps) {
  const layer = useContext(LayerContext);
  const chosen = value.filter((item) => item !== '');
  const labelOf = (item: string) => options.find((option) => option.value === item)?.label ?? item;

  // One root for both modes: its value is a list with `multiple`, a single value (or null) without.
  return (
    <BaseSelect.Root<string, boolean>
      multiple={multiple}
      modal={false}
      value={multiple ? chosen : value[0] ?? ''}
      onValueChange={(next) => onChange(Array.isArray(next) ? next : next === null ? [] : [next])}
    >
      <BaseSelect.Trigger
        className={`${styles.input} ${styles.select}`}
        data-empty={flag(chosen.length === 0)}
        {...naming}
      >
        <BaseSelect.Value className={styles.selectText}>
          {() => (chosen.length === 0 ? placeholder : chosen.map(labelOf).join(', '))}
        </BaseSelect.Value>
      </BaseSelect.Trigger>
      <BaseSelect.Portal container={layer}>
        <BaseSelect.Positioner
          className={styles.popupPositioner}
          alignItemWithTrigger={false}
          align="start"
          sideOffset={4}
          positionMethod="fixed"
        >
          <BaseSelect.Popup className={styles.popup}>
            <BaseSelect.List>
              {options.map((option) => (
                <BaseSelect.Item key={option.value} value={option.value} className={styles.selectItem}>
                  <OptionMark multiple={multiple} checked={chosen.includes(option.value)} />
                  <BaseSelect.ItemText>{option.label}</BaseSelect.ItemText>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}

// What an option shows in front of its label. A multiple select shows a checkbox, but only as a picture of the state:
// the option is the control, so the checkbox is hidden from assistive technology and takes no clicks or focus. A
// single select shows a checkmark at the chosen option, and keeps its room on every option, so the labels line up.
function OptionMark({ multiple, checked }: { multiple: boolean; checked: boolean }) {
  return multiple
    ? <input type="checkbox" className={styles.check} checked={checked} readOnly tabIndex={-1} aria-hidden />
    : (
      <span className={styles.selectCheck}>
        <BaseSelect.ItemIndicator>
          <icons.Check size={14} />
        </BaseSelect.ItemIndicator>
      </span>
    );
}
