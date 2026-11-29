import {dateKey} from '@/utils/dateKey';
import {getQuoteOfTheDay, type Quote} from './QuoteService';

export type PlannedNotification = {at: Date; quote: Quote};

/**
 * One notification per day for the next `days` days at hour:minute, each carrying that day's quote
 * of the day. Today is skipped when the time has already passed.
 */
export function planDailyQuotes(
  now: Date,
  hour: number,
  minute: number,
  tags: string[],
  days = 30,
): PlannedNotification[] {
  const plan: PlannedNotification[] = [];
  for (let offset = 0; offset < days + 1 && plan.length < days; offset++) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, hour, minute, 0, 0);
    if (at.getTime() <= now.getTime()) {
      continue;
    }
    const quote = getQuoteOfTheDay(dateKey(at), tags);
    if (quote) {
      plan.push({at, quote});
    }
  }
  return plan;
}
