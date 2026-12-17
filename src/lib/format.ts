import type { Locale } from '@/i18n/routing';

// Chrome has no Armenian number or date formats and silently falls back to English,
// which also breaks hydration. So Armenian is formatted here, the same in every browser.

const ARMENIAN_MONTHS = [
  'հունվարի', 'փետրվարի', 'մարտի', 'ապրիլի', 'մայիսի', 'հունիսի',
  'հուլիսի', 'օգոստոսի', 'սեպտեմբերի', 'հոկտեմբերի', 'նոյեմբերի', 'դեկտեմբերի',
];

/** 27.6 in English; 27,6 in Russian and Armenian, which share the same number format. */
export function formatNumber(locale: Locale, value: number, maximumFractionDigits = 2): string {
  return new Intl.NumberFormat(locale === 'hy' ? 'ru' : locale, { maximumFractionDigits }).format(value);
}

/** A day and month in short, for labels where the year is clear: 14.12, or 12/14 in English. */
export function formatShortDay(locale: Locale, day: string): string {
  const [, month, date] = day.split('-') as [string, string, string];
  return locale === 'en' ? `${Number(month)}/${Number(date)}` : `${date}.${month}`;
}

/** A calendar day such as `2027-02-03`, written out in full. */
export function formatDay(locale: Locale, day: string): string {
  if (locale === 'hy') {
    const [year, month, date] = day.split('-').map(Number) as [number, number, number];
    return `${year} թ. ${ARMENIAN_MONTHS[month - 1]} ${date}`;
  }
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${day}T00:00:00Z`),
  );
}
