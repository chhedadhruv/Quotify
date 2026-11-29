import {planDailyQuotes} from '@/services/notificationPlan';

describe('planDailyQuotes', () => {
  it('plans 30 daily notifications at the chosen time', () => {
    const plan = planDailyQuotes(new Date(2026, 10, 28, 6, 0), 8, 30, []);
    expect(plan).toHaveLength(30);
    plan.forEach(({at}) => {
      expect(at.getHours()).toBe(8);
      expect(at.getMinutes()).toBe(30);
    });
    expect(plan[0].at.getDate()).toBe(28);
    expect(plan[1].at.getDate()).toBe(29);
  });

  it('skips today when the time has already passed', () => {
    const plan = planDailyQuotes(new Date(2026, 10, 28, 9, 0), 8, 30, []);
    expect(plan).toHaveLength(30);
    expect(plan[0].at.getDate()).toBe(29);
  });

  it('only uses quotes from the chosen tags', () => {
    const plan = planDailyQuotes(new Date(2026, 10, 28, 6, 0), 8, 0, ['Wisdom']);
    plan.forEach(({quote}) => expect(quote.tags).toContain('Wisdom'));
  });

  it('plans nothing when the tags match no quotes', () => {
    expect(planDailyQuotes(new Date(2026, 10, 28, 6, 0), 8, 0, ['nope'])).toEqual([]);
  });

  it('matches the quote of the day shown in the app for the same date', () => {
    const {getQuoteOfTheDay} = jest.requireActual('@/services/QuoteService');
    const [first] = planDailyQuotes(new Date(2026, 10, 28, 6, 0), 8, 0, []);
    expect(first.quote.id).toBe(getQuoteOfTheDay('2026-11-28').id);
  });
});
