import {getQuoteOfTheDay} from '@/services/QuoteService';
import {planWidgetQuotes} from '@/services/widgetPlan';
import {dateKey} from '@/utils/dateKey';

describe('planWidgetQuotes', () => {
  const now = new Date(2026, 10, 28, 15, 30);

  it('plans 14 consecutive days starting today', () => {
    const {days} = planWidgetQuotes(now);
    expect(days).toHaveLength(14);
    expect(days[0].date).toBe('2026-11-28');
    expect(days[1].date).toBe('2026-11-29');
    expect(days[3].date).toBe('2026-12-01');
  });

  it('shows the same quote as the Today screen for each date', () => {
    planWidgetQuotes(now).days.forEach(day => {
      const quote = getQuoteOfTheDay(day.date)!;
      expect(day.content).toBe(quote.content);
      expect(day.author).toBe(quote.author);
    });
  });

  it('serialises to the shape the native widgets decode', () => {
    const parsed = JSON.parse(JSON.stringify(planWidgetQuotes(now, 2)));
    expect(Object.keys(parsed)).toEqual(['days']);
    expect(Object.keys(parsed.days[0]).sort()).toEqual(['author', 'content', 'date']);
  });
});

describe('dateKey', () => {
  it('formats the local date with zero padding', () => {
    expect(dateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});
