import type { CSSProperties, MouseEvent, ReactNode, Ref } from 'react';

import type {
  AbstractAutocompleteField,
  AbstractButton,
  AbstractCheckbox,
  AbstractCheckboxGroup,
  AbstractComboField,
  AbstractDateField,
  AbstractRadioGroup,
  AbstractSelectField,
  AbstractTextField,
  ButtonSize,
  ButtonType,
  ButtonVariant,
  DatePickerSelectionMode,
  FieldOption,
  FieldOptionLoader,
  I18nAdapter,
  OptionsOrientation,
} from '../index.js';

export type {
  AutocompleteFieldProps,
  ButtonProps,
  CheckboxGroupProps,
  CheckboxProps,
  ChoiceFieldProps,
  ComboFieldProps,
  DateFieldProps,
  FormsComponentConfig,
  RadioGroupProps,
  SelectFieldProps,
  TextFieldProps,
};

/** The config of a factory of a field with texts (`createTextFieldComponent`, `createSelectFieldComponent`, …). */
type FormsComponentConfig = {
  /**
   * The app's i18n adapter, called on every render (a hook: it may use other hooks). It must give the same object
   * while nothing changes: each adapter gets an element class of its own, registered under its own tag. Without it,
   * the English texts.
   */
  useI18n?: () => I18nAdapter | undefined;
};

/** The props of the text field; each sets the element's property of the same name. */
type TextFieldProps = {
  ref?: Ref<AbstractTextField>;
  id?: string;
  className?: string;
  style?: CSSProperties;
  lang?: string;
  name?: string;
  label?: string;
  description?: string;
  placeholder?: string;
  /** The value; set whenever it changes (not set: the field keeps the user's value). */
  value?: string;
  /** The value of a new field and after a form's reset. */
  defaultValue?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  minLength?: number;
  maxLength?: number;
  /** The input's `autocomplete`. */
  autoComplete?: string;
  /** Every change of the value by the user. */
  onChange?: (value: string) => void;
  /** The field lost the focus. */
  onBlur?: () => void;
};

/** The props of the button; each sets the element's property of the same name. */
type ButtonProps = {
  ref?: Ref<AbstractButton>;
  id?: string;
  className?: string;
  style?: CSSProperties;
  lang?: string;
  /** `submit` by default, like a `<button>`. */
  type?: ButtonType;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  /** The content: text, icons. */
  children?: ReactNode;
  /** A click; not while disabled. Canceling it (`preventDefault()`) keeps the form from being submitted or reset. */
  onClick?: (event: MouseEvent<AbstractButton>) => void;
};

/** The props the select, combo and autocomplete fields share; each sets the element's property of the same name. */
type ChoiceFieldProps<E extends HTMLElement> = {
  ref?: Ref<E>;
  id?: string;
  className?: string;
  style?: CSSProperties;
  lang?: string;
  name?: string;
  label?: string;
  description?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  multiple?: boolean;
  /** The values; set whenever they change (not set: the field keeps the user's picks). */
  values?: readonly string[];
  /** The value (one): `values` for one value, `''` for none; ignored when `values` is given. */
  value?: string;
  /** Every pick and removal by the user: all values. */
  onChange?: (values: readonly string[]) => void;
  /** The field lost the focus. */
  onBlur?: () => void;
};

/** The props of the select field. */
type SelectFieldProps = ChoiceFieldProps<AbstractSelectField> & {
  options: readonly FieldOption[];
};

/** The props of the combo field. */
type ComboFieldProps = ChoiceFieldProps<AbstractComboField> & {
  options: readonly FieldOption[];
};

/** The props of the autocomplete field. */
type AutocompleteFieldProps = ChoiceFieldProps<AbstractAutocompleteField> & {
  load: FieldOptionLoader;
  minQueryLength?: number;
  /** The values with their labels (the options come and go); in place of `values`. */
  selectedOptions?: readonly FieldOption[];
};

/** The props of the date field; each sets the element's property of the same name. */
type DateFieldProps = {
  ref?: Ref<AbstractDateField>;
  id?: string;
  className?: string;
  style?: CSSProperties;
  lang?: string;
  name?: string;
  label?: string;
  description?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  /** What is picked: `date` by default. */
  selectionMode?: DatePickerSelectionMode;
  /** The first selectable day (`2026-01-01`). */
  minDate?: string;
  /** The last selectable day (`2026-12-31`). */
  maxDate?: string;
  /** The most calendar sheets side by side, from 1 to 3; `1` by default. */
  maxSheetCount?: number;
  /** The picker's text; set whenever it changes (not set: the field keeps the user's value). */
  value?: string;
  /** Every change of the value by the user. */
  onChange?: (value: string) => void;
  /** The field lost the focus. */
  onBlur?: () => void;
};

/** The props of the checkbox; each sets the element's property of the same name. */
type CheckboxProps = {
  ref?: Ref<AbstractCheckbox>;
  id?: string;
  className?: string;
  style?: CSSProperties;
  lang?: string;
  name?: string;
  label?: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  /** What a checked box submits: `on` by default. */
  value?: string;
  /** Whether it is checked; set whenever it changes (not set: the box keeps the user's choice). */
  checked?: boolean;
  /** Checked at the start and after a form's reset. */
  defaultChecked?: boolean;
  /** The user checked or unchecked it. */
  onChange?: (checked: boolean) => void;
  /** The box lost the focus. */
  onBlur?: () => void;
};

/** The props the two groups share; each sets the element's property of the same name. */
type OptionGroupProps<E> = {
  ref?: Ref<E>;
  id?: string;
  className?: string;
  style?: CSSProperties;
  lang?: string;
  name?: string;
  label?: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  options?: readonly FieldOption[];
  /** `vertical` (the default) or `horizontal`. */
  orientation?: OptionsOrientation;
  /** The focus left the group. */
  onBlur?: () => void;
};

/** The props of the checkbox group. */
type CheckboxGroupProps = OptionGroupProps<AbstractCheckboxGroup> & {
  /** The checked options' values; set whenever they change (not set: the group keeps the user's choice). */
  values?: readonly string[];
  /** The user checked or unchecked an option. */
  onChange?: (values: readonly string[]) => void;
};

/** The props of the radio group. */
type RadioGroupProps = OptionGroupProps<AbstractRadioGroup> & {
  /** The chosen option's value (`''` for none); set whenever it changes (not set: the group keeps the user's choice). */
  value?: string;
  /** The user chose an option. */
  onChange?: (value: string) => void;
};
