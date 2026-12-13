import { useContext, useEffect, useRef } from 'react';

import type { DatePickerTheme } from '@local/ui-elements/date-picker';
import { createDatePicker, createDatePickerTheme } from '@local/ui-elements/date-picker';

import { ConfigContext } from '../config.js';
import * as styles from './classes.js';

export { Calendar };

type CalendarProps = {
  // The day at the start, as the date picker writes it: `2026-09-14`, or '' for none.
  value: string;
  // After every click on a day.
  onChange: (value: string) => void;
};

// The date picker (`@local/ui-elements/date-picker`) for one day (the date editor) in a container of its own, in the table's look and language: the theme is
// mapped from the table's (its values, resolved), the i18n adapter is the table's (the picker's texts in its own
// namespace, `datePicker`). It starts with `value` and keeps its own state; a new theme or adapter creates it anew.
function Calendar({ value, onChange }: CalendarProps) {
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
      selectionMode: 'date',
      highlightCurrent: true,
      value: initialRef.current,
      theme: datePickerTheme(stylesheet.values),
      ...(i18n === undefined ? {} : { i18n }),
      onChange: (changed) => onChangeRef.current(changed),
    });

    picker.render(ref.current);

    return () => picker.destroy();
  }, [i18n, stylesheet]);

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
