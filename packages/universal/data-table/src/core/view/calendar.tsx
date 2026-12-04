import { useContext, useEffect, useRef } from 'react';

import type { DatePickerTheme } from '@local/date-picker';
import { createDatePicker, createDatePickerTheme } from '@local/date-picker';

import { ConfigContext } from '../config.js';
import * as styles from './classes.js';

export { Calendar };

type CalendarProps = {
  // 'date': one day; 'dateRange': a range over two months side by side (one where they do not fit).
  mode: 'date' | 'dateRange';
  // The value at the start, as the date picker writes it: `2026-09-14`, a range `2026-09-14,2026-09-20`.
  value: string;
  // After every click on a day (a range: after its start, then with both ends).
  onChange: (value: string) => void;
};

// The date picker (`@local/date-picker`) in a container of its own, in the table's look and language: the theme is
// mapped from the table's (its values, resolved), the i18n adapter is the table's (the picker's texts in its own
// namespace, `datePicker`). It starts with `value` and keeps its own state; a new theme or adapter creates it anew.
function Calendar({ mode, value, onChange }: CalendarProps) {
  const { i18n, stylesheet } = useContext(ConfigContext);
  const ref = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  const initialRef = useRef(value);

  onChangeRef.current = onChange;

  useEffect(() => {
    if (ref.current === null) {
      return;
    }

    const picker = createDatePicker({
      selectionMode: mode,
      maxSheetCount: mode === 'dateRange' ? 2 : 1,
      highlightCurrent: true,
      value: initialRef.current,
      theme: datePickerTheme(stylesheet.values),
      ...(i18n === undefined ? {} : { i18n }),
      onChange: (changed) => onChangeRef.current(changed),
    });

    picker.render(ref.current);

    return () => picker.destroy();
  }, [mode, i18n, stylesheet]);

  return <div ref={ref} className={styles.dateRange} />;
}

// The picker's theme from the table's values (resolved, see `resolveConfig`): only mapped, no colors of its own. The
// fill of a picked day is the primary color, a range between its ends the selection's tint, a hover the strong surface
// (like the menus' items).
function datePickerTheme(values: Readonly<Record<string, string>>): DatePickerTheme {
  const value = (key: string) => values[key] ?? '';

  return createDatePickerTheme({
    backgroundColor: 'transparent',
    borderColor: value('colorDivider'),
    buttonBorderRadius: value('buttonRadius'),
    cellAdjacentDisabledTextColor: value('colorBorder'),
    cellAdjacentTextColor: value('colorTextDimmed'),
    cellCurrentTextColor: value('colorPrimary'),
    cellDisabledTextColor: value('colorTextDimmed'),
    cellHighlightedBackgroundColor: value('colorHover'),
    cellHoverBackgroundColor: value('colorSurfaceStrong'),
    cellHoverTextColor: value('colorText'),
    cellInRangeBackgroundColor: value('colorSelected'),
    cellSelectedBackgroundColor: value('colorPrimary'),
    cellSelectedHoverBackgroundColor: value('colorPrimaryHover'),
    cellSelectedTextColor: value('colorOnPrimary'),
    focusRingColor: value('colorFocus'),
    fontFamily: value('fontFamily'),
    fontSize: value('fontSize'),
    headerAccentuatedActiveBackgroundColor: value('colorPrimaryHover'),
    headerAccentuatedActiveTextColor: value('colorOnPrimary'),
    headerAccentuatedBackgroundColor: value('colorPrimary'),
    headerAccentuatedHoverBackgroundColor: value('colorPrimaryHover'),
    headerAccentuatedHoverTextColor: value('colorOnPrimary'),
    headerAccentuatedTextColor: value('colorOnPrimary'),
    headerActiveBackgroundColor: value('colorSurfaceStrong'),
    headerActiveTextColor: value('colorText'),
    headerBackgroundColor: 'transparent',
    headerHoverBackgroundColor: value('colorSurfaceStrong'),
    headerHoverTextColor: value('colorText'),
    headerTextColor: value('colorText'),
    textColor: value('colorText'),
  });
}
