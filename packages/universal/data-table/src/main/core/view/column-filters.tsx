import { useEffect, useState } from 'react';

import { NumberField, RadioGroup, SelectField, TextField } from '@local/ui-elements/react';

import type {
  AutocompleteFilterSettings,
  FilterProps,
  FilterValue,
  NumberRangeFilterValue,
  SelectFilterSettings,
  TableFilter,
  TextFilterMatch,
  TextFilterSettings,
  TextFilterValue,
} from '../../api/react/index.js';
import type { FilterSummary, SummaryContext } from '../filters.js';
import { fallbackSummary, isRecord, optionsOf } from '../filters.js';
import { useTexts } from '../texts.js';
import { AutocompleteFilterInput, autocompleteIdsOf } from './autocomplete-filter.js';
import * as styles from './classes.js';
import { DateRangeFilterInput, formatRange, rangeOf } from './date-range-filter.js';
import { useLabelText } from './table-ui-elements.js';
import { MatchSelect } from './widgets/index.js';

export { autocompleteFilter, booleanFilter, dateRangeFilter, numberRangeFilter, selectFilter, summaryOf, textFilter };

// The filters live in the filter popup. Every change there is only a draft (`onChange` of a filter changes the draft),
// which "Apply" applies, all filters at once. So no filter needs a draft of its own, and none waits for Enter.

type TextFilterProps = FilterProps & TextFilterSettings;

type SelectFilterProps = FilterProps & SelectFilterSettings;

type Summarize = (value: FilterValue, context: SummaryContext) => FilterSummary | undefined;

// The pill texts of the built-in filters, by their filter function. Any other filter (an app's own) gets the fallback.
const summaries = new WeakMap<TableFilter, Summarize>();

function withSummary(filter: TableFilter, summarize: Summarize): TableFilter {
  summaries.set(filter, summarize);

  return filter;
}

// What the pill of the filter shows for this value.
function summaryOf(filter: TableFilter, value: FilterValue, context: SummaryContext): FilterSummary {
  return summaries.get(filter)?.(value, context) ?? fallbackSummary(value);
}

const MATCHES: readonly TextFilterMatch[] = ['contains', 'startsWith', 'endsWith'];

function textValueOf(value: FilterValue | undefined): TextFilterValue | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const { text, match } = value;

  return typeof text === 'string' && MATCHES.some((candidate) => candidate === match)
    ? { text, match: match as TextFilterMatch }
    : undefined;
}

function numberRangeOf(value: FilterValue | undefined): NumberRangeFilterValue | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const from = typeof value['from'] === 'number' ? value['from'] : undefined;
  const to = typeof value['to'] === 'number' ? value['to'] : undefined;

  return from === undefined && to === undefined
    ? undefined
    : { ...(from === undefined ? {} : { from }), ...(to === undefined ? {} : { to }) };
}

function numberFormatOf(locale: string): Intl.NumberFormat {
  try {
    return new Intl.NumberFormat(locale);
  } catch {
    return new Intl.NumberFormat('en-US');
  }
}

// A text field (`@local/ui-elements`), with `matchModes` a select in its slot `start`, how the text must match: contains
// (the default), starts with, ends with. Without `matchModes` it always contains. The value is `{ text, match }` with
// the trimmed text; an empty text removes the filter. The text being typed is kept here, so a space at its end is not
// thrown away while typing (the value is trimmed).
function TextFilterInput(props: TextFilterProps) {
  const { value, onChange, labelledBy, placeholder, matchModes = false } = props;
  const texts = useTexts();
  const label = useLabelText(labelledBy);
  const current = textValueOf(value);
  const appliedText = current?.text ?? '';
  const [text, setText] = useState(appliedText);
  const [match, setMatch] = useState<TextFilterMatch>(current?.match ?? 'contains');

  // The value may change from outside (Reset): follow it, but keep what is being typed.
  useEffect(() => {
    setText((typed) => (typed.trim() === appliedText ? typed : appliedText));
  }, [appliedText]);

  useEffect(() => {
    if (current !== undefined) {
      setMatch(current.match);
    }
  }, [current?.match]);

  const emit = (nextText: string, nextMatch: TextFilterMatch) =>
    onChange(nextText.trim() === '' ? undefined : { text: nextText.trim(), match: nextMatch });

  const start = matchModes
    ? (
      <MatchSelect
        value={match}
        label={texts.textMatch}
        options={[
          { value: 'contains', label: texts.textContains },
          { value: 'startsWith', label: texts.textStartsWith },
          { value: 'endsWith', label: texts.textEndsWith },
        ]}
        onChange={(next) => {
          const nextMatch = MATCHES.find((candidate) => candidate === next) ?? 'contains';

          setMatch(nextMatch);
          emit(text, nextMatch);
        }}
      />
    )
    : undefined;

  return (
    <TextField
      className={styles.filterField}
      label={label}
      placeholder={placeholder ?? texts.filterPlaceholder}
      clearable
      value={text}
      start={start}
      onChange={(next) => {
        setText(next);
        emit(next, match);
      }}
    />
  );
}

// A select (`@local/ui-elements`), single or multiple: it changes the draft at once. It shows the chosen labels comma
// separated, the placeholder "All" while nothing is selected; the field's clear button removes the filter.
function SelectFilterInput(props: SelectFilterProps) {
  const { value, onChange, labelledBy, options, multiple = false } = props;
  const texts = useTexts();
  const label = useLabelText(labelledBy);
  const selected = Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : typeof value === 'string'
    ? [value]
    : [];

  return (
    <SelectField
      className={styles.filterField}
      label={label}
      placeholder={texts.filterAll}
      multiple={multiple}
      maxChips={0}
      options={optionsOf(options)}
      values={selected}
      onChange={(next) => onChange(next.length === 0 ? undefined : multiple ? [...next] : next[0])}
    />
  );
}

// Two number fields (`@local/ui-elements`), `from – to`, both inclusive. An empty side is open; both empty remove the filter.
function NumberRangeFilterInput({ value, onChange, labelledBy }: FilterProps) {
  const texts = useTexts();
  const label = useLabelText(labelledBy);
  const range = numberRangeOf(value);

  const emit = (from: number | undefined, to: number | undefined) =>
    onChange(
      from === undefined && to === undefined
        ? undefined
        : { ...(from === undefined ? {} : { from }), ...(to === undefined ? {} : { to }) },
    );

  return (
    <div className={styles.filterRange}>
      <NumberField
        className={styles.filterField}
        label={`${label} ${texts.rangeFrom}`}
        placeholder={texts.rangeFrom}
        value={range?.from ?? null}
        onChange={(from) => emit(from ?? undefined, range?.to)}
      />
      <span aria-hidden>–</span>
      <NumberField
        className={styles.filterField}
        label={`${label} ${texts.rangeTo}`}
        placeholder={texts.rangeTo}
        value={range?.to ?? null}
        onChange={(to) => emit(range?.from, to ?? undefined)}
      />
    </div>
  );
}

// All, Yes or No: a segmented radio group (`@local/ui-elements`). All removes the filter; Yes and No are `true` and `false`.
function BooleanFilterInput({ value, onChange, labelledBy }: FilterProps) {
  const texts = useTexts();
  const label = useLabelText(labelledBy);

  return (
    <RadioGroup
      className={styles.filterField}
      label={label}
      appearance="segmented"
      orientation="horizontal"
      value={value === true ? 'yes' : value === false ? 'no' : 'all'}
      options={[
        { value: 'all', label: texts.filterAll },
        { value: 'yes', label: texts.filterYes },
        { value: 'no', label: texts.filterNo },
      ]}
      onChange={(next) => onChange(next === 'all' ? undefined : next === 'yes')}
    />
  );
}

// A long list of values is summarized in its pill: the first one and how many more (`Open +2`).
const LONG_SUMMARY = 16;

// The built-in column filters.
// A text filter: `{ text, match }`, `match` always `contains` without `settings.matchModes` (no select then). Its
// placeholder is `settings.placeholder`, or the localized `Texts.filterPlaceholder`.
function textFilter(settings: TextFilterSettings = {}): TableFilter {
  return withSummary(
    (props) => <TextFilterInput {...props} {...settings} />,
    (value) => {
      const current = textValueOf(value);

      return current === undefined ? undefined : {
        relation: ':',
        value: current.text,
        boxed: true,
        before: current.match !== 'startsWith',
        after: current.match !== 'endsWith',
      };
    },
  );
}

// A select: the value of the chosen option, or with `multiple` a list of them.
function selectFilter(settings: SelectFilterSettings): TableFilter {
  const options = optionsOf(settings.options);
  const labelOf = (item: FilterValue) => options.find((option) => option.value === item)?.label ?? String(item);

  return withSummary(
    (props) => <SelectFilterInput {...props} {...settings} />,
    (value) => listSummary((Array.isArray(value) ? value : [value]).map(labelOf)),
  );
}

// The labels of a list of values in a pill: all of them, or the first one and how many more.
function listSummary(labels: readonly string[]): FilterSummary {
  const joined = labels.join(', ');

  return labels.length > 1 && joined.length > LONG_SUMMARY
    ? { relation: ':', value: labels[0] ?? '', more: labels.length - 1 }
    : { relation: ':', value: joined };
}

// An autocomplete: its options come from `settings.load` while typing (see autocomplete-filter.tsx). The value is the
// value of the chosen option, or with `multiple` a list of them. The labels of the chosen options are kept by the
// table for the column, for its pill (see filter-labels.ts).
function autocompleteFilter(settings: AutocompleteFilterSettings): TableFilter {
  return withSummary(
    (props) => <AutocompleteFilterInput {...props} {...settings} />,
    (value, { labels }) => {
      const ids = autocompleteIdsOf(value);

      return ids.length === 0 ? undefined : listSummary(ids.map((id) => labels.get(id) ?? id));
    },
  );
}

// A date range: the date picker with two months (see calendar.tsx) in a popover. The value is `{ from, to }`
// (yyyy-mm-dd, both inclusive, see `DataTable.DateRangeFilterValue`). The placeholder is the localized
// `Texts.filterAll`.
function dateRangeFilter(): TableFilter {
  return withSummary(
    (props) => <DateRangeFilterInput {...props} />,
    (value, { locale }) => {
      const range = rangeOf(value);

      return range === undefined ? undefined : { relation: ':', value: formatRange(range, locale) };
    },
  );
}

// A number range: `{ from?, to? }`, both inclusive, at least one of them.
function numberRangeFilter(): TableFilter {
  return withSummary(
    (props) => <NumberRangeFilterInput {...props} />,
    (value, { locale }) => {
      const range = numberRangeOf(value);
      const format = (number: number) => numberFormatOf(locale).format(number);

      if (range === undefined) {
        return undefined;
      }

      const { from, to } = range;

      if (from !== undefined && to !== undefined) {
        return from === to
          ? { relation: '=', value: format(from) }
          : { relation: '', value: `${format(from)}–${format(to)}` };
      }

      return from === undefined
        ? { relation: '≤', value: format(to ?? 0) }
        : { relation: '≥', value: format(from) };
    },
  );
}

// Yes or no: `true` or `false`. "All" is no filter (and no pill).
function booleanFilter(): TableFilter {
  return withSummary(
    (props) => <BooleanFilterInput {...props} />,
    (value, { texts }) =>
      typeof value === 'boolean' ? { relation: ':', value: value ? texts.filterYes : texts.filterNo } : undefined,
  );
}
