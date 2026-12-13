export type {
  ButtonSize,
  ButtonType,
  ButtonVariant,
  FieldOption,
  FieldOptionLoader,
  FormLayoutLabels,
  OptionsOrientation,
  RadioGroupAppearance,
  TabsAlign,
  TabsOrientation,
};

/**
 * Where the form layout puts its fields' labels: `above` (the default) above them; `aside` beside them, in a column as
 * wide as the longest, aligned to its end (next to the fields); `aside-start` the same, aligned to its start.
 */
type FormLayoutLabels = 'above' | 'aside' | 'aside-start';

/** How tabs are laid out: `horizontal` (the default) a row above the panel, `vertical` a column beside it. */
type TabsOrientation = 'horizontal' | 'vertical';

/** The side the tabs hug: `start` or `end` (a row of tabs: in the row; a column: the labels in the column). */
type TabsAlign = 'start' | 'end';

/** How a group's options are laid out: `vertical` (the default) a column, `horizontal` a row that wraps. */
type OptionsOrientation = 'vertical' | 'horizontal';

/**
 * How a radio group looks: `radios` (the default) a radio button per option, `segmented` the options as the segments
 * of one control, side by side (for a few short ones, e.g. All, Yes, No).
 */
type RadioGroupAppearance = 'radios' | 'segmented';

/** What a button does in its form: submits it (the default, like a `<button>`), resets it, or nothing. */
type ButtonType = 'submit' | 'reset' | 'button';

/**
 * The look of a button, the design language's: `secondary` (the default), `primary` (the main action of a view, at most
 * one), `danger` (a destructive main action, in place of the primary), `subtle` (a quiet one: a background only on
 * hover), `link` (one that reads like a link, in text).
 */
type ButtonVariant = 'secondary' | 'primary' | 'danger' | 'subtle' | 'link';

/** The size of a button: only its text size, the padding follows it. */
type ButtonSize = 'small' | 'medium' | 'large';

/** An option of a select, combo or autocomplete field. */
type FieldOption = {
  /** What the form gets, and the option's identity. */
  value: string;
  /** What the user sees: in the list, in the input, on a chip. */
  label: string;
  /** A second line in the list, dimmed. */
  description?: string;
  /** Cannot be picked; the keyboard skips it. */
  disabled?: boolean;
};

/**
 * Loads the options of an autocomplete field for the typed text; it filters itself. `signal` aborts when a newer text
 * comes, the list closes or the field goes away.
 */
type FieldOptionLoader = (query: string, signal: AbortSignal) => Promise<readonly FieldOption[]>;
