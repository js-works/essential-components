import type { MultiSelectProps, SelectProps } from '@mantine/core';
import { CheckIcon, Group, Loader, MultiSelect, Select, Text } from '@mantine/core';
import type { ComponentType, KeyboardEvent, NamedExoticComponent } from 'react';
import { memo, useEffect, useRef, useState } from 'react';

import type { FieldRenderProps } from '../../core/form-engine/api/fields.js';
import { defineField } from '../../core/form-engine/define-field.js';
import { useTexts } from '../../core/micro-app/use-texts.js';
import type {
  AutocompleteFieldProps,
  AutocompleteLoad,
  AutocompleteOption,
  ComboFieldProps,
  SelectFieldProps,
} from '../api/select.js';
import { mantineInputProps } from './input-props.js';

export { AutocompleteField, ComboField, SelectField };

// The fields of a choice, each of one value (Mantine's `Select`) or, with `multiple`, of several (its `MultiSelect`,
// the values as pills): `SelectField` a closed list, `ComboField` the list narrowed by typing, `AutocompleteField` the
// options loaded while typing. Their lists: see `usePopup`.

// How long typing must pause before `load` is called, and how long a load runs before the field shows its loader (a
// fast one never flashes it), in milliseconds.
const LOAD_DELAY = 250;
const LOADER_DELAY = 300;

type Kind = 'select' | 'combo';

type PopupProps = Pick<SelectProps, 'comboboxProps' | 'onKeyDown' | 'onDropdownOpen'>;

// The list of a field in a dialog: inside the app (no portal), fixed (the dialog's scrolling body does not clip it), as
// wide as its longest option from the field's start but at least as wide as the field (a narrow field in a column of
// a dialog would wrap its options); Escape with the list open closes only the list, not the dialog.
function usePopup(field: FieldRenderProps<unknown>, props: PopupProps) {
  const input = useRef<HTMLInputElement | null>(null);
  const [minWidth, setMinWidth] = useState<number | undefined>(undefined);

  return {
    ref: (element: HTMLInputElement | null) => {
      input.current = element;
      field.ref(element);
    },
    comboboxProps: {
      withinPortal: false,
      floatingStrategy: 'fixed',
      width: 'max-content',
      position: 'bottom-start',
      styles: { dropdown: { minWidth } },
      ...props.comboboxProps,
    },
    onDropdownOpen: () => {
      setMinWidth(input.current?.offsetWidth);
      props.onDropdownOpen?.();
    },
    onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Escape' && event.currentTarget.getAttribute('aria-expanded') === 'true') {
        event.preventDefault();
        event.stopPropagation();
      }

      props.onKeyDown?.(event);
    },
  } satisfies PopupProps & { ref: unknown };
}

type SingleInputProps = SelectProps & { field: FieldRenderProps<string>; kind: Kind };

// A required value cannot be deselected (Mantine's `allowDeselect`), unless the field is `clearable`.
function SingleInput({ field: f, kind, ...props }: SingleInputProps) {
  const { text } = useTexts();
  const popup = usePopup(f as FieldRenderProps<unknown>, props);

  return (
    <Select
      {...(kind === 'combo' && { searchable: true, nothingFoundMessage: text('selectNoResults') })}
      allowDeselect={props.clearable ?? false}
      {...props}
      {...mantineInputProps(f)}
      {...popup}
      value={f.value ?? null}
      onChange={(value) => f.onChange(value)}
    />
  );
}

type MultiInputProps = MultiSelectProps & { field: FieldRenderProps<string[]>; kind: Kind };

function MultiInput({ field: f, kind, ...props }: MultiInputProps) {
  const { text } = useTexts();
  const popup = usePopup(f as FieldRenderProps<unknown>, props);

  return (
    <MultiSelect
      {...(kind === 'combo' && { searchable: true, nothingFoundMessage: text('selectNoResults') })}
      {...props}
      {...mantineInputProps(f)}
      {...popup}
      value={f.value ?? []}
      onChange={(values) => f.onChange(values)}
    />
  );
}

// The options of `load` for the typed text, while the list is open: `load` LOAD_DELAY ms after the last key, once the
// text has `minQueryLength` characters; a newer text aborts the older load. No filtering here: `load` did it.
function useLoadedOptions(load: AutocompleteLoad, minQueryLength: number, typed: string) {
  const { text } = useTexts();
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<readonly AutocompleteOption[]>([]);
  const [state, setState] = useState<'loading' | 'failed' | 'done'>('done');
  const [slow, setSlow] = useState(false);
  const loadRef = useRef(load);
  const short = typed.length < minQueryLength;

  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    if (!open || short) {
      return;
    }

    const controller = new AbortController();
    let loaderTimer: ReturnType<typeof setTimeout> | undefined;
    const timer = setTimeout(() => {
      loaderTimer = setTimeout(() => setSlow(true), LOADER_DELAY);
      loadRef.current(typed, controller.signal).then(
        (loaded) => {
          if (!controller.signal.aborted) {
            setOptions(loaded);
            setState('done');
            setSlow(false);
            clearTimeout(loaderTimer);
          }
        },
        () => {
          if (!controller.signal.aborted) {
            setState('failed');
            setSlow(false);
            clearTimeout(loaderTimer);
          }
        },
      );
    }, LOAD_DELAY);

    setState('loading');

    return () => {
      clearTimeout(timer);
      clearTimeout(loaderTimer);
      controller.abort();
    };
  }, [open, short, typed]);

  const loading = state === 'loading' && !short;
  const descriptions = new Map(options.map((option) => [option.value, option.description]));
  const renderOption: NonNullable<SelectProps['renderOption']> = ({ option, checked }) => (
    <Group gap="xs" wrap="nowrap">
      {checked && <CheckIcon size={12} style={{ opacity: 0.4, flex: 'none' }} />}
      <div>
        <Text size="sm">{option.label}</Text>
        {descriptions.get(option.value) && <Text size="xs" c="dimmed">{descriptions.get(option.value)}</Text>}
      </div>
    </Group>
  );

  const filter: NonNullable<SelectProps['filter']> = ({ options: all }) => all;

  return {
    labelOf: (value: string) => options.find((option) => option.value === value)?.label,
    props: {
      data: short ? [] : options.map(({ value, label }) => ({ value, label })),
      searchable: true,
      filter,
      nothingFoundMessage: short
        ? text('selectTypeToSearch')
        : state === 'failed'
        ? text('selectCouldNotLoad')
        : loading
        ? text('selectLoading')
        : text('selectNoResults'),
      rightSection: loading && slow ? <Loader size={16} /> : undefined,
      renderOption,
    },
    onOpen: () => setOpen(true),
    onClose: () => setOpen(false),
  };
}

type AutocompleteOwnProps = { load: AutocompleteLoad; minQueryLength?: number };

// While the input shows the chosen option's label (the list opened again), `load('')`: all options.
function SingleAutocomplete(
  { field, load, minQueryLength = 1, ...props }: SelectProps & AutocompleteOwnProps & {
    field: FieldRenderProps<string>;
  },
) {
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState<string | undefined>(undefined);
  const loaded = useLoadedOptions(load, minQueryLength, query === chosen ? '' : query.trim());

  return (
    <SingleInput
      {...props}
      {...loaded.props}
      kind="select"
      field={field}
      searchValue={query}
      onSearchChange={setQuery}
      onOptionSubmit={(value) => {
        setChosen(loaded.labelOf(value));
        props.onOptionSubmit?.(value);
      }}
      onDropdownOpen={() => {
        loaded.onOpen();
        props.onDropdownOpen?.();
      }}
      onDropdownClose={() => {
        loaded.onClose();
        props.onDropdownClose?.();
      }}
    />
  );
}

function MultiAutocomplete(
  { field, load, minQueryLength = 1, ...props }: MultiSelectProps & AutocompleteOwnProps & {
    field: FieldRenderProps<string[]>;
  },
) {
  const [query, setQuery] = useState('');
  const loaded = useLoadedOptions(load, minQueryLength, query.trim());

  return (
    <MultiInput
      {...props}
      {...loaded.props}
      kind="select"
      field={field}
      searchValue={query}
      onSearchChange={setQuery}
      onDropdownOpen={() => {
        loaded.onOpen();
        props.onDropdownOpen?.();
      }}
      onDropdownClose={() => {
        loaded.onClose();
        props.onDropdownClose?.();
      }}
    />
  );
}

// One field component of two: `multiple` chooses the one of several values.
function singleOrMultiple<P extends { multiple?: boolean }>(
  Single: ComponentType<never>,
  Multiple: ComponentType<never>,
): NamedExoticComponent<P> {
  function Field({ multiple, ...rest }: P) {
    const Component = (multiple === true ? Multiple : Single) as ComponentType<typeof rest>;

    return <Component {...rest} />;
  }

  return memo(Field) as unknown as NamedExoticComponent<P>;
}

/** A closed list (`data`): Mantine's `Select`, with `multiple` its `MultiSelect` (a `z.array()` field). */
const SelectField = singleOrMultiple<SelectFieldProps>(
  defineField<string, SelectProps>((f, props) => <SingleInput {...props} kind="select" field={f} />),
  defineField<string[], MultiSelectProps>((f, props) => <MultiInput {...props} kind="select" field={f} />),
);

/** The list (`data`) narrowed by typing, "No results" when nothing matches; `multiple` for several values. */
const ComboField = singleOrMultiple<ComboFieldProps>(
  defineField<string, SelectProps>((f, props) => <SingleInput {...props} kind="combo" field={f} />),
  defineField<string[], MultiSelectProps>((f, props) => <MultiInput {...props} kind="combo" field={f} />),
);

/**
 * The options loaded while typing (`load(query, signal)`, 250ms after the last key, a newer text aborts the older
 * load); `multiple` for several values.
 */
const AutocompleteField = singleOrMultiple<AutocompleteFieldProps>(
  defineField<string, SelectProps & AutocompleteOwnProps>((f, props) => <SingleAutocomplete {...props} field={f} />),
  defineField<string[], MultiSelectProps & AutocompleteOwnProps>((f, props) => (
    <MultiAutocomplete {...props} field={f} />
  )),
);
