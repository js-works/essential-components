import { GregorianCalendar } from '../core/gregorian-calendar.js';
import { SELECTION_MODES } from '../core/selection-modes.js';
import { createLocalizer } from '../core/texts.js';
import { constant } from '../core/utils.js';
import type { DatePicker, DatePickerCalendarSize, DatePickerConfig, DatePickerProperties } from '../index.js';
import { DatePickerView } from '../view/date-picker-view.js';
import { getStyleSheet, getStyleText } from '../view/styles.js';

export { createDatePicker };

const CALENDAR_SIZES = constant<readonly DatePickerCalendarSize[]>(['default', 'minimal', 'maximal']);

const MAX_SHEET_COUNT = 3;

const DEFAULT_PROPERTIES = constant<DatePickerProperties>({
  selectionMode: 'date',
  sheetCount: 1,
  calendarSize: 'minimal',
  accentuateHeader: false,
  showWeekNumbers: false,
  highlightCurrent: false,
  highlightWeekends: false,
  disableWeekends: false,
  enableCenturyView: false,
  minuteStep: 1,
  minDate: null,
  maxDate: null,
});

// The class of the picker's root inside the shadow root.
const BASE_CLASS = 'base';

// A date picker without a custom element: it renders into the shadow root of any container (`render`), or as the
// Declarative Shadow DOM of one (`renderToString`, on the server). Invalid properties throw a `RangeError`.
function createDatePicker(config: DatePickerConfig = {}): DatePicker {
  const { i18n, onChange } = config;
  const styles = config.styles ?? '';
  let properties = checkedProperties({ ...DEFAULT_PROPERTIES, ...withoutUndefined(config) });
  let localizer = createLocalizer(i18n);
  // The value's text as last set or changed: a new selection mode reads it again.
  let valueText = config.value ?? '';
  let base: HTMLElement | null = null;
  let updateScheduled = false;
  let unsubscribeI18n: (() => void) | undefined;

  const view = new DatePickerView({
    calendar: new GregorianCalendar(() => localizer.locale),
    getLocale: () => localizer.locale,
    getText: (key) => localizer.text(key),
    getProps: () => properties,
    requestUpdate: () => requestUpdate(),
    onChange: () => {
      valueText = view.getValue();
      onChange?.(valueText);
    },
  });

  view.setValue(valueText);

  // Once per task, however many changes.
  function requestUpdate(): void {
    if (updateScheduled || base === null) {
      return;
    }

    updateScheduled = true;

    queueMicrotask(() => {
      updateScheduled = false;

      if (base !== null) {
        renderNow(base);
      }
    });
  }

  function renderNow(target: HTMLElement): void {
    localizer = createLocalizer(i18n);
    view.render(target);
  }

  return {
    get value() {
      return view.getValue();
    },

    set value(value: string) {
      valueText = String(value);
      view.setValue(valueText);
    },

    update: (changes) => {
      const old = properties;

      properties = checkedProperties({ ...properties, ...withoutUndefined(changes) });

      if (properties.selectionMode !== old.selectionMode) {
        view.setValue(valueText);
      } else {
        requestUpdate();
      }
    },

    resetView: () => view.resetView(),

    // The server's shadow root (Declarative Shadow DOM) is taken and rendered again; without one, a new one.
    render: (container) => {
      const root = container.shadowRoot ?? container.attachShadow({ mode: 'open' });
      const target = document.createElement('div');

      target.className = BASE_CLASS;
      root.adoptedStyleSheets = [getStyleSheet(styles)];
      root.replaceChildren(target);
      base = target;
      unsubscribeI18n?.();
      unsubscribeI18n = i18n?.onChange?.(() => requestUpdate());
      renderNow(target);
    },

    renderToString: () => {
      localizer = createLocalizer(i18n);

      return `<template shadowrootmode="open"><style>${getStyleText(styles)}</style>`
        + `<div class="${BASE_CLASS}">${view.renderToString()}</div></template>`;
    },

    destroy: () => {
      unsubscribeI18n?.();
      unsubscribeI18n = undefined;
      base = null;
    },
  };
}

function checkedProperties(properties: DatePickerProperties): DatePickerProperties {
  const { selectionMode, sheetCount, calendarSize, minuteStep, minDate, maxDate } = properties;

  if (!Object.hasOwn(SELECTION_MODES, selectionMode)) {
    throw new RangeError(`Invalid selection mode: ${String(selectionMode)}`);
  }

  if (!Number.isInteger(sheetCount) || sheetCount < 1 || sheetCount > MAX_SHEET_COUNT) {
    throw new RangeError(`The sheet count must be a whole number from 1 to ${MAX_SHEET_COUNT}: ${String(sheetCount)}`);
  }

  if (!CALENDAR_SIZES.includes(calendarSize)) {
    throw new RangeError(`Invalid calendar size: ${String(calendarSize)}`);
  }

  if (!Number.isInteger(minuteStep) || minuteStep < 1 || minuteStep > 60) {
    throw new RangeError(`The minute step must be a whole number from 1 to 60: ${String(minuteStep)}`);
  }

  for (const date of [minDate, maxDate]) {
    if (date !== null && !(date instanceof Temporal.PlainDate)) {
      throw new RangeError('minDate and maxDate must be a Temporal.PlainDate or null');
    }
  }

  return properties;
}

// The keys of the properties that are set: an `undefined` changes nothing. The config's other keys are left out.
function withoutUndefined(changes: Partial<DatePickerProperties>): Partial<DatePickerProperties> {
  return Object.fromEntries(
    Object.entries(changes).filter(([key, value]) => value !== undefined && Object.hasOwn(DEFAULT_PROPERTIES, key)),
  );
}
