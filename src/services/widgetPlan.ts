import {dateKey} from '@/utils/dateKey';
import {getQuoteOfTheDay} from './QuoteService';

export type WidgetDay = {date: string; content: string; author: string};
export type WidgetPayload = {days: WidgetDay[]};

/**
 * The quote of the day for today and the days after it. The widgets pick the entry for the current
 * date, so they keep changing daily for about two weeks even if the app is never opened.
 */
export function planWidgetQuotes(now: Date, days = 14): WidgetPayload {
  const plan: WidgetDay[] = [];
  for (let offset = 0; offset < days; offset++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const date = dateKey(day);
    const quote = getQuoteOfTheDay(date);
    if (quote) {
      plan.push({date, content: quote.content, author: quote.author});
    }
  }
  return {days: plan};
}
