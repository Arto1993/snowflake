/** The visitor's calendar day as YYYY-MM-DD. */
export const localDay = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');

/** Whole calendar days from today (in the visitor's time zone) to a YYYY-MM-DD date. */
export function daysUntil(date: string, now = new Date()): number {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  // UTC on both sides, so a daylight-saving change in between cannot shift the result.
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((Date.UTC(year, month - 1, day) - today) / 86_400_000);
}
