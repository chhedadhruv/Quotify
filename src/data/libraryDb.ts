/**
 * The minimal database surface QuoteService needs. The app plugs in expo-sqlite
 * (initLibrary.ts); the tests plug in Node's built-in SQLite over the same bundled file.
 */
export type LibraryDb = {
  all<T>(sql: string, ...params: (string | number)[]): T[];
  first<T>(sql: string, ...params: (string | number)[]): T | null;
};

let current: LibraryDb | null = null;

export function setLibraryDb(db: LibraryDb): void {
  current = db;
}

export function getLibraryDb(): LibraryDb {
  if (!current) {
    throw new Error('The quote library is not open yet. Call initLibrary() before using QuoteService.');
  }
  return current;
}
