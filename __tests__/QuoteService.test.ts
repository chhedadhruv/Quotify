import libraryBuild from '@/data/libraryBuild.json';
import {
  findQuoteByContent,
  getAuthorBySlug,
  getAuthors,
  getQuoteById,
  getQuoteCount,
  getQuoteOfTheDay,
  getQuotesByAuthor,
  getQuotesByTag,
  getRandomQuote,
  getTags,
  searchQuotes,
} from '@/services/QuoteService';

describe('QuoteService', () => {
  it('opens the bundled library', () => {
    expect(getQuoteCount()).toBe(libraryBuild.quotes);
    expect(getQuoteCount()).toBeGreaterThanOrEqual(50000);
    expect(getAuthors()).toHaveLength(libraryBuild.authors);
  });

  it('returns tags and authors most-used first', () => {
    const tags = getTags();
    expect(tags.length).toBeGreaterThan(30);
    expect(tags[0].count).toBeGreaterThanOrEqual(tags[1].count);
    const authors = getAuthors();
    expect(authors[0].count).toBeGreaterThanOrEqual(authors[1].count);
  });

  it('picks a random quote inside the selected tags', () => {
    for (let i = 0; i < 20; i++) {
      const quote = getRandomQuote(['Wisdom', 'Friendship']);
      expect(quote).not.toBeNull();
      expect(quote!.tags.some(t => t === 'Wisdom' || t === 'Friendship')).toBe(true);
    }
  });

  it('can reach the first and last quote of a pool', () => {
    expect(getRandomQuote([], undefined, () => 0)).not.toBeNull();
    expect(getRandomQuote([], undefined, () => 0.999999)).not.toBeNull();
    expect(getRandomQuote(['Wisdom'], undefined, () => 0.999999)!.tags).toContain('Wisdom');
  });

  it('returns null for an unknown tag', () => {
    expect(getRandomQuote(['no-such-tag'])).toBeNull();
    expect(getQuotesByTag('no-such-tag')).toEqual([]);
  });

  it('never repeats the excluded quote', () => {
    const first = getRandomQuote(['Wisdom'], undefined, () => 0)!;
    for (const roll of [0, 0.3, 0.9999]) {
      expect(getRandomQuote(['Wisdom'], first.id, () => roll)!.id).not.toBe(first.id);
    }
    expect(getRandomQuote([], first.id, () => 0)!.id).not.toBe(first.id);
  });

  it('finds quotes by id, author and exact text', () => {
    const quote = getRandomQuote()!;
    expect(getQuoteById(quote.id)).toEqual(quote);
    expect(getQuoteById('missing')).toBeNull();
    const byAuthor = getQuotesByAuthor(quote.authorSlug);
    expect(byAuthor.length).toBeGreaterThan(0);
    expect(byAuthor.every(q => q.authorSlug === quote.authorSlug)).toBe(true);
    expect(getAuthorBySlug(quote.authorSlug)!.name).toBe(quote.author);
    expect(findQuoteByContent(quote.content, quote.author)).toEqual(quote);
    expect(findQuoteByContent('this exact sentence is not in the library')).toBeNull();
  });

  it('pages through the quotes of a tag without overlap', () => {
    const {tag, count} = getTags()[0];
    const first = getQuotesByTag(tag, 20, 0);
    const second = getQuotesByTag(tag, 20, 20);
    expect(first).toHaveLength(20);
    expect(second).toHaveLength(20);
    expect(new Set([...first, ...second].map(q => q.id)).size).toBe(40);
    expect(first.every(q => q.tags.includes(tag))).toBe(true);
    expect(count).toBeGreaterThan(40);
  });

  it('spreads authors out on the first page of a tag instead of grouping them', () => {
    const first = getQuotesByTag('Wisdom', 20, 0);
    const authors = new Set(first.map(q => q.authorSlug));
    expect(authors.size).toBeGreaterThanOrEqual(12);
    // Same order every time, so a list that is reopened looks the same.
    expect(getQuotesByTag('Wisdom', 20, 0).map(q => q.id)).toEqual(first.map(q => q.id));
  });

  it('searches text and author by prefix, every word required', () => {
    const results = searchQuotes('einstein imagination');
    expect(results.length).toBeGreaterThan(0);
    results.forEach(q => {
      expect(q.author.toLowerCase()).toContain('einstein');
      expect(q.content.toLowerCase()).toContain('imagination');
    });
    expect(searchQuotes('imaginat').length).toBeGreaterThan(0);
    expect(searchQuotes('   ')).toEqual([]);
    expect(searchQuotes('wisdom', 5)).toHaveLength(5);
  });

  it('also searches by topic', () => {
    // "Hope" is a topic. Quotes that contain the word rank first, so look further down for quotes that
    // are in the topic without containing the word (for example one about dreams).
    const results = searchQuotes('hope', 2000);
    expect(results.some(q => q.tags.includes('Hope') && !/hope/i.test(q.content))).toBe(true);
    // The catch-all topic is not searchable, or "famous" would match a fifth of the library.
    expect(searchQuotes('famous', 100).every(q => /famous/i.test(`${q.content} ${q.author}`))).toBe(true);
  });

  it('treats search operators and punctuation as plain text', () => {
    expect(() => searchQuotes('"unbalanced OR NEAR( * -')).not.toThrow();
    expect(() => searchQuotes("don't")).not.toThrow();
  });

  it('gives the same quote of the day for the same date', () => {
    expect(getQuoteOfTheDay('2026-11-28')!.id).toBe(getQuoteOfTheDay('2026-11-28')!.id);
    const ids = new Set(
      Array.from({length: 14}, (_, i) => getQuoteOfTheDay(`2026-12-${String(i + 1).padStart(2, '0')}`)!.id),
    );
    expect(ids.size).toBeGreaterThan(10);
    expect(getQuoteOfTheDay('2026-11-28', ['Wisdom'])!.tags).toContain('Wisdom');
  });
});
