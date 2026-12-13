import type { MultiSelectProps, SelectProps } from '@mantine/core';

import type { FieldBinding } from '@local/ui-elements/react';

import type { ControlledProps } from '../mantine/input-props.js';

export type { AutocompleteFieldProps, AutocompleteLoad, AutocompleteOption, ComboFieldProps, SelectFieldProps };

/** An option of an `AutocompleteField`: its value, its label (the input shows it once chosen), a second line. */
type AutocompleteOption = {
  value: string;
  label: string;
  /** A second line below the label, dimmed and smaller (e.g. a person's organization). */
  description?: string;
};

/**
 * The options for the typed text, loaded while typing. It filters itself (the field shows what it gives); a newer
 * query aborts the older one (`signal`).
 */
type AutocompleteLoad = (query: string, signal: AbortSignal) => Promise<readonly AutocompleteOption[]>;

/** One value (Mantine's `Select`), or several with `multiple` (its `MultiSelect`, the values as pills). */
type SingleOrMultiple<S, M> =
  | (Omit<S, ControlledProps> & {
    /** The binding to a field of the form: one value. */
    bind: FieldBinding<string>;
    multiple?: false;
  })
  | (Omit<M, ControlledProps> & {
    /** The binding to a field of the form: several values (a `z.array()` field). */
    bind: FieldBinding<readonly string[]>;
    multiple: true;
  });

/** A closed list of options (`data`). */
type SelectFieldProps = SingleOrMultiple<SelectProps, MultiSelectProps>;

/** The options (`data`), narrowed by typing. */
type ComboFieldProps = SingleOrMultiple<SelectProps, MultiSelectProps>;

/** What the field sets itself for its loaded options. */
type LoadedProps =
  | 'data'
  | 'searchable'
  | 'searchValue'
  | 'onSearchChange'
  | 'filter'
  | 'nothingFoundMessage'
  | 'renderOption'
  | 'rightSection';

type AutocompleteOwnProps = {
  load: AutocompleteLoad;
  /** The length of the typed text from which `load` is called (default 1); 0: all options when the list opens. */
  minQueryLength?: number;
};

/** The options loaded while typing (`load`). */
type AutocompleteFieldProps = SingleOrMultiple<
  Omit<SelectProps, LoadedProps> & AutocompleteOwnProps,
  Omit<MultiSelectProps, LoadedProps> & AutocompleteOwnProps
>;
