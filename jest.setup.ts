import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {setLibraryDb} from '@/data/libraryDb';

// The tests run against the real bundled quote database, through Node's built-in SQLite.
const db = new DatabaseSync(join(__dirname, 'assets', 'quotes.db'), {readOnly: true});

type Param = string | number;

setLibraryDb({
  all: <T>(sql: string, ...params: Param[]) => db.prepare(sql).all(...params) as T[],
  first: <T>(sql: string, ...params: Param[]) => (db.prepare(sql).get(...params) as T | undefined) ?? null,
});
