import {importDatabaseFromAssetAsync, openDatabaseSync, type SQLiteDatabase} from 'expo-sqlite';
import {storage} from '@/store/storage';
import {setLibraryDb} from './libraryDb';
import libraryBuild from './libraryBuild.json';

const DB_NAME = 'quotes.db';
const BUILD_KEY = 'libraryBuild';

function open(): SQLiteDatabase {
  const db = openDatabaseSync(DB_NAME, {useNewConnection: true});
  // Fails if the file is missing or not a database, so a bad copy is caught here, not mid-session.
  db.getFirstSync('SELECT COUNT(*) FROM quotes');
  return db;
}

/**
 * Opens the bundled quote library. On first launch, and after an app update that ships a different
 * library (a new build id), the bundled database is copied over the on-device one. Await this
 * before the first render that reads quotes.
 */
export async function initLibrary(): Promise<void> {
  const importAsset = (forceOverwrite: boolean) =>
    importDatabaseFromAssetAsync(DB_NAME, {
      assetId: require('../../assets/quotes.db'),
      forceOverwrite,
    });

  const upToDate = storage.getString(BUILD_KEY) === libraryBuild.build;
  await importAsset(!upToDate);

  let db: SQLiteDatabase;
  try {
    db = open();
  } catch {
    // The on-device copy is damaged: replace it from the bundle.
    await importAsset(true);
    db = open();
  }
  storage.set(BUILD_KEY, libraryBuild.build);

  setLibraryDb({
    all: <T>(sql: string, ...params: (string | number)[]) => db.getAllSync<T>(sql, params),
    first: <T>(sql: string, ...params: (string | number)[]) => db.getFirstSync<T>(sql, params),
  });
}
