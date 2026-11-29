import type {Quote} from '@/services/QuoteService';

export type Collection = {id: string; name: string; createdAt: string};

export type Favorite = {
  /** Snapshot of the quote, so favourites survive dataset changes. */
  quote: Quote;
  addedAt: string;
  collectionIds: string[];
};

export type FavoritesState = {
  items: Record<string, Favorite>;
  collections: Collection[];
};

export const emptyFavorites: FavoritesState = {items: {}, collections: []};

export function toggleFavorite(state: FavoritesState, quote: Quote, now: string): FavoritesState {
  if (state.items[quote.id]) {
    const {[quote.id]: _removed, ...rest} = state.items;
    return {...state, items: rest};
  }
  return {
    ...state,
    items: {...state.items, [quote.id]: {quote, addedAt: now, collectionIds: []}},
  };
}

export function addCollection(state: FavoritesState, id: string, name: string, now: string): FavoritesState {
  const trimmed = name.trim();
  if (!trimmed) {
    return state;
  }
  return {...state, collections: [...state.collections, {id, name: trimmed, createdAt: now}]};
}

export function renameCollection(state: FavoritesState, id: string, name: string): FavoritesState {
  const trimmed = name.trim();
  if (!trimmed) {
    return state;
  }
  return {
    ...state,
    collections: state.collections.map(c => (c.id === id ? {...c, name: trimmed} : c)),
  };
}

export function removeCollection(state: FavoritesState, id: string): FavoritesState {
  const items: Record<string, Favorite> = {};
  for (const [key, fav] of Object.entries(state.items)) {
    items[key] = {...fav, collectionIds: fav.collectionIds.filter(c => c !== id)};
  }
  return {items, collections: state.collections.filter(c => c.id !== id)};
}

/** Adds the quote to the collection, saving it as a favourite first if needed. */
export function setInCollection(
  state: FavoritesState,
  quote: Quote,
  collectionId: string,
  included: boolean,
  now: string,
): FavoritesState {
  const existing = state.items[quote.id] ?? {quote, addedAt: now, collectionIds: []};
  const others = existing.collectionIds.filter(c => c !== collectionId);
  const collectionIds = included ? [...others, collectionId] : others;
  return {...state, items: {...state.items, [quote.id]: {...existing, collectionIds}}};
}

/** Newest first. Pass a collection id to list just that collection. */
export function listFavorites(state: FavoritesState, collectionId?: string): Favorite[] {
  return Object.values(state.items)
    .filter(fav => !collectionId || fav.collectionIds.includes(collectionId))
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt));
}

export type LegacyFavorite = {key: string; quote: string; author: string; dateAdded: string};

/**
 * Converts favourites saved by app versions up to 1.0.7 (AsyncStorage `favoriteQuotes`).
 * `lookup` finds the quote in the current library; favourites it cannot find are kept as written.
 */
export function migrateLegacyFavorites(
  state: FavoritesState,
  legacy: LegacyFavorite[],
  lookup: (old: LegacyFavorite) => Quote | null,
): FavoritesState {
  const items = {...state.items};
  for (const old of legacy) {
    const match = lookup(old);
    const quote: Quote = match ?? {
      id: `legacy-${old.key}`,
      content: old.quote,
      author: old.author,
      authorSlug: old.author.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      tags: [],
    };
    if (!items[quote.id]) {
      items[quote.id] = {quote, addedAt: old.dateAdded, collectionIds: []};
    }
  }
  return {...state, items};
}

export function favoritesToText(favorites: Favorite[]): string {
  return favorites.map(({quote}) => `"${quote.content}"\n— ${quote.author}`).join('\n\n');
}
