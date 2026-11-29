const pad = (value: number) => String(value).padStart(2, '0');

/**
 * Local calendar date as `YYYY-MM-DD`. This is the seed for the quote of the day, and the widgets
 * match on the same string, so every surface shows the same quote on the same day.
 */
export function dateKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
