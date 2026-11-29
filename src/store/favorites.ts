import AsyncStorage from '@react-native-async-storage/async-storage';
import {findQuoteByContent, type Quote} from '@/services/QuoteService';
import {createStore} from './createStore';
import {
  addCollection,
  emptyFavorites,
  migrateLegacyFavorites,
  removeCollection,
  renameCollection,
  setInCollection,
  toggleFavorite,
  type FavoritesState,
  type LegacyFavorite,
} from './favoritesLogic';

export const favoritesStore = createStore<FavoritesState>('favorites', emptyFavorites);

const nowIso = () => new Date().toISOString();
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export const toggleFavoriteQuote = (quote: Quote) =>
  favoritesStore.set(state => toggleFavorite(state, quote, nowIso()));

export const createCollection = (name: string) => {
  const id = newId();
  favoritesStore.set(state => addCollection(state, id, name, nowIso()));
  return id;
};

export const renameCollectionById = (id: string, name: string) =>
  favoritesStore.set(state => renameCollection(state, id, name));

export const deleteCollection = (id: string) =>
  favoritesStore.set(state => removeCollection(state, id));

export const setQuoteInCollection = (quote: Quote, collectionId: string, included: boolean) =>
  favoritesStore.set(state => setInCollection(state, quote, collectionId, included, nowIso()));

const LEGACY_KEY = 'favoriteQuotes';

/** One-time import of favourites saved by the old AsyncStorage version of the app. */
export async function importLegacyFavorites(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(LEGACY_KEY);
    if (!raw) {
      return;
    }
    const legacy = JSON.parse(raw) as LegacyFavorite[];
    if (Array.isArray(legacy) && legacy.length > 0) {
      favoritesStore.set(state =>
        migrateLegacyFavorites(state, legacy, old => findQuoteByContent(old.quote, old.author)),
      );
    }
    await AsyncStorage.removeItem(LEGACY_KEY);
  } catch {
    // Leave the legacy data in place so the import is retried on the next launch.
  }
}
