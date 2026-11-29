import {findQuoteByContent, getQuoteOfTheDay} from '@/services/QuoteService';
import {
  addCollection,
  emptyFavorites,
  favoritesToText,
  listFavorites,
  migrateLegacyFavorites,
  removeCollection,
  renameCollection,
  setInCollection,
  toggleFavorite,
} from '@/store/favoritesLogic';

const a = getQuoteOfTheDay('2026-01-01')!;
const b = getQuoteOfTheDay('2026-01-02')!;

describe('favoritesLogic', () => {
  it('toggles a favourite on and off', () => {
    const on = toggleFavorite(emptyFavorites, a, '2026-01-01');
    expect(on.items[a.id].quote).toEqual(a);
    expect(toggleFavorite(on, a, '2026-01-02').items).toEqual({});
  });

  it('ignores blank collection names and trims the rest', () => {
    expect(addCollection(emptyFavorites, 'c1', '   ', 't')).toBe(emptyFavorites);
    const state = addCollection(emptyFavorites, 'c1', '  Morning  ', 't');
    expect(state.collections[0].name).toBe('Morning');
    expect(renameCollection(state, 'c1', ' Evening ').collections[0].name).toBe('Evening');
    expect(renameCollection(state, 'c1', '')).toBe(state);
  });

  it('saves a quote as favourite when it is added to a collection', () => {
    const state = setInCollection(addCollection(emptyFavorites, 'c1', 'Calm', 't'), a, 'c1', true, '2026-01-01');
    expect(state.items[a.id].collectionIds).toEqual(['c1']);
    expect(setInCollection(state, a, 'c1', false, 't').items[a.id].collectionIds).toEqual([]);
  });

  it('removes a collection from every favourite but keeps the favourites', () => {
    let state = addCollection(emptyFavorites, 'c1', 'Calm', 't');
    state = setInCollection(state, a, 'c1', true, '2026-01-01');
    state = removeCollection(state, 'c1');
    expect(state.collections).toEqual([]);
    expect(state.items[a.id].collectionIds).toEqual([]);
  });

  it('lists newest first and filters by collection', () => {
    let state = toggleFavorite(emptyFavorites, a, '2026-01-01');
    state = toggleFavorite(state, b, '2026-02-01');
    state = setInCollection(addCollection(state, 'c1', 'x', 't'), a, 'c1', true, 't');
    expect(listFavorites(state).map(f => f.quote.id)).toEqual([b.id, a.id]);
    expect(listFavorites(state, 'c1').map(f => f.quote.id)).toEqual([a.id]);
  });

  it('migrates legacy favourites by matching the text, and keeps unmatched ones', () => {
    const state = migrateLegacyFavorites(
      emptyFavorites,
      [
        {key: 'k1', quote: a.content, author: a.author, dateAdded: '2025-01-01T00:00:00.000Z'},
        {key: 'gone', quote: 'Old quote', author: 'Someone', dateAdded: '2025-02-01T00:00:00.000Z'},
      ],
      old => findQuoteByContent(old.quote, old.author),
    );
    expect(state.items[a.id].addedAt).toBe('2025-01-01T00:00:00.000Z');
    expect(state.items['legacy-gone'].quote.content).toBe('Old quote');
  });

  it('formats favourites for export', () => {
    const text = favoritesToText(listFavorites(toggleFavorite(emptyFavorites, a, 't')));
    expect(text).toBe(`"${a.content}"\n— ${a.author}`);
  });
});
