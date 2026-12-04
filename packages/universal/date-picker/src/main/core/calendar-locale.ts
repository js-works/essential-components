import { constant } from './utils.js';

export { CalendarLocale };

// The first day of the week, the weekend and the week numbers are not in `Intl` of every browser yet
// (https://github.com/tc39/proposal-intl-locale-info), so they come from CLDR's data:
// https://github.com/unicode-cldr/cldr-core/blob/master/supplemental/weekData.json
// The days are numbered like `Date`'s (0 = Sunday, …, 6 = Saturday).
const FIRST_DAY_OF_WEEK_REGIONS = constant<Readonly<Record<number, string>>>({
  0: 'AG,AS,AU,BD,BR,BS,BT,BW,BZ,CA,CN,CO,DM,DO,ET,GT,GU,HK,HN,ID,IL,IN,'
    + 'JM,JP,KE,KH,KR,LA,MH,MM,MO,MT,MX,MZ,NI,NP,PA,PE,PH,PK,PR,PT,PY,SA,'
    + 'SG,SV,TH,TT,TW,UM,US,VE,VI,WS,YE,ZA,ZW',
  1: 'AD,AI,AL,AM,AN,AR,AT,AX,AZ,BA,BE,BG,BM,BN,BY,CH,CL,CM,CR,CY,CZ,DE,'
    + 'DK,EC,EE,ES,FI,FJ,FO,FR,GB,GE,GF,GP,GR,HR,HU,IE,IS,IT,KG,KZ,LB,LI,'
    + 'LK,LT,LU,LV,MC,MD,ME,MK,MN,MQ,MY,NL,NO,NZ,PL,RE,RO,RS,RU,SE,SI,SK,'
    + 'SM,TJ,TM,TR,UA,UY,UZ,VA,VN,XK',
  5: 'MV',
  6: 'AE,AF,BH,DJ,DZ,EG,IQ,IR,JO,KW,LY,OM,QA,SD,SY',
});

// The weekend days ('5+6': Friday and Saturday) and the regions that have them; every other region: Saturday and Sunday.
const WEEKEND_REGIONS = constant<Readonly<Record<string, string>>>({
  '5+6': 'AE,BH,DZ,EG,IL,IQ,JO,KW,LY,OM,QA,SA,SD,SY,YE',
  '4+5': 'AF',
  '6': 'IN,UG',
  '5': 'IR',
});

const DEFAULT_FIRST_DAY_OF_WEEK = 1;
const DEFAULT_WEEKEND_DAYS = constant<readonly number[]>([0, 6]);

const FIRST_DAY_OF_WEEK_BY_REGION = constant<Readonly<Record<string, number>>>(
  Object.fromEntries(
    Object.entries(FIRST_DAY_OF_WEEK_REGIONS).flatMap(([day, regions]) =>
      regions.split(',').map((region) => [region, Number(day)])
    ),
  ),
);

const WEEKEND_DAYS_BY_REGION = constant<Readonly<Record<string, readonly number[]>>>(
  Object.fromEntries(
    Object.entries(WEEKEND_REGIONS).flatMap(([days, regions]) =>
      regions.split(',').map((region) => [region, days.split('+').map(Number)])
    ),
  ),
);

const MS_PER_WEEK = 604_800_000;

// A formatter is expensive to create (a month sheet formats 42 days), so they are cached by locale and options, for
// every picker of the page: they are immutable.
const dateFormatters = new Map<string, Intl.DateTimeFormat>();
const numberFormatters = new Map<string, Intl.NumberFormat>();

// The region of a locale, also of one without it (`de` is in `DE`).
const regions = new Map<string, string>();

// The locale's formatting and week data for a calendar, in the locale of the moment (`getLocale`, a valid tag).
class CalendarLocale {
  readonly #getLocale: () => string;

  constructor(getLocale: () => string) {
    this.#getLocale = getLocale;
  }

  get locale(): string {
    return this.#getLocale();
  }

  formatDate(date: Date, options?: Intl.DateTimeFormatOptions): string {
    return this.#dateFormatter(options).format(date);
  }

  formatDateRange(date1: Date, date2: Date, options?: Intl.DateTimeFormatOptions): string {
    return this.#dateFormatter(options).formatRange(date1, date2);
  }

  formatNumber(value: number): string {
    const locale = this.locale;
    let formatter = numberFormatters.get(locale);

    if (formatter === undefined) {
      formatter = new Intl.NumberFormat(locale);
      numberFormatters.set(locale, formatter);
    }

    return formatter.format(value);
  }

  formatDay(day: number): string {
    return this.formatDate(new Date(1970, 0, day), { day: 'numeric' });
  }

  formatYear(year: number): string {
    return this.formatDate(new Date(year, 0, 1), { year: 'numeric' });
  }

  formatDecade(year: number): string {
    const startYear = Math.floor(year / 10) * 10;

    return this.formatDateRange(new Date(startYear, 0, 1), new Date(startYear + 9, 0, 1), { year: 'numeric' });
  }

  formatCentury(year: number): string {
    const startYear = Math.floor(year / 100) * 100;

    return this.formatDateRange(new Date(startYear, 0, 1), new Date(startYear + 99, 0, 1), { year: 'numeric' });
  }

  getMonthName(month: number, format: 'long' | 'short' | 'narrow'): string {
    return this.formatDate(new Date(1970, month, 1), { month: format });
  }

  getQuarterName(quarter: number): string {
    return `${new Intl.DisplayNames(this.locale, { type: 'dateTimeField' }).of('quarter')} ${
      this.formatNumber(quarter)
    }`;
  }

  // The names of the days of the week, from the locale's first day.
  getWeekdayNames(format: 'narrow' | 'short' | 'long'): string[] {
    const firstDay = this.getFirstDayOfWeek();

    // 2000-01-02 is a Sunday.
    return Array.from(
      { length: 7 },
      (_, index) => this.formatDate(new Date(2000, 0, ((index + firstDay) % 7) + 2), { weekday: format }),
    );
  }

  getFirstDayOfWeek(): number {
    return FIRST_DAY_OF_WEEK_BY_REGION[this.#region()] ?? DEFAULT_FIRST_DAY_OF_WEEK;
  }

  getWeekendDays(): readonly number[] {
    return WEEKEND_DAYS_BY_REGION[this.#region()] ?? DEFAULT_WEEKEND_DAYS;
  }

  // The week of a day and the year it counts to, the weeks starting on the locale's first day. Based on
  // https://stackoverflow.com/questions/23781366/date-get-week-number-for-custom-week-start-day
  getCalendarWeek(date: Date): { year: number; week: number } {
    const weekStart = this.getFirstDayOfWeek();
    const target = new Date(date);
    const dayNumber = (date.getDay() + 7 - weekStart) % 7;

    target.setDate(target.getDate() - dayNumber + 3);

    const firstThursday = target.valueOf();

    target.setMonth(0, 1);

    if (target.getDay() !== 4) {
      target.setMonth(0, 1 + ((4 - target.getDay() + 7) % 7));
    }

    const year = date.getFullYear();
    const week = 1 + Math.ceil((firstThursday - target.valueOf()) / MS_PER_WEEK);

    return { year: date.getMonth() === 0 && week > 5 ? year - 1 : year, week };
  }

  #region(): string {
    const locale = this.locale;
    let region = regions.get(locale);

    if (region === undefined) {
      region = new Intl.Locale(locale).maximize().region ?? '';
      regions.set(locale, region);
    }

    return region;
  }

  #dateFormatter(options?: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
    const key = `${this.locale}|${JSON.stringify(options ?? null)}`;
    let formatter = dateFormatters.get(key);

    if (formatter === undefined) {
      formatter = new Intl.DateTimeFormat(this.locale, options);
      dateFormatters.set(key, formatter);
    }

    return formatter;
  }
}
