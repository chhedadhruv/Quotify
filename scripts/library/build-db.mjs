// Builds the SQLite database the app bundles from the canonical library file.
//
// Usage: node scripts/library/build-db.mjs --in data/library/library.json --out assets/quotes.db
//
// Schema (kept small: the FTS index is contentless, so quote text is stored once):
//   meta(key, value)               library version, counts, source credits
//   tags(id, name, count)          topic tags, most used first
//   authors(id, name, slug, count)
//   quotes(id, uid, content, author_id, source, tags)   ids are 1..N with no gaps
//   quote_tags(tag_id, quote_id)   many-to-many, indexed by tag
//   quotes_fts                     full-text index over content, author name and topics (rowid = quotes.id)
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {dirname} from 'node:path';
import {DatabaseSync} from 'node:sqlite';

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .reduce((pairs, arg, i, all) => (arg.startsWith('--') ? [...pairs, [arg.slice(2), all[i + 1]]] : pairs), []),
);
for (const key of ['in', 'out']) {
  if (!args[key]) throw new Error(`Missing --${key}`);
}

/** Bump when the tables or columns change, so devices replace their copy of the database. */
const SCHEMA_VERSION = 3;

const library = JSON.parse(readFileSync(args.in, 'utf8'));
mkdirSync(dirname(args.out), {recursive: true});
if (existsSync(args.out)) rmSync(args.out);

const db = new DatabaseSync(args.out);
db.exec(`
  PRAGMA journal_mode = OFF;
  PRAGMA page_size = 4096;
  CREATE TABLE meta(key TEXT PRIMARY KEY, value TEXT) WITHOUT ROWID;
  CREATE TABLE tags(id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, count INTEGER NOT NULL);
  CREATE TABLE authors(id INTEGER PRIMARY KEY, name TEXT NOT NULL, slug TEXT NOT NULL UNIQUE, count INTEGER NOT NULL);
  CREATE TABLE quotes(
    id INTEGER PRIMARY KEY,
    uid TEXT NOT NULL UNIQUE,
    content TEXT NOT NULL,
    author_id INTEGER NOT NULL,
    source INTEGER NOT NULL,
    tags TEXT NOT NULL            -- tag names joined with "|", so lists need no join
  );
  CREATE TABLE quote_tags(tag_id INTEGER NOT NULL, quote_id INTEGER NOT NULL, PRIMARY KEY(tag_id, quote_id)) WITHOUT ROWID;
  CREATE INDEX quotes_author ON quotes(author_id);
  CREATE VIRTUAL TABLE quotes_fts USING fts5(content, author, tags, content='', contentless_delete=0, tokenize='unicode61 remove_diacritics 2', prefix='2 3');
`);

const tagCounts = new Array(library.tags.length).fill(0);
const authorCounts = new Array(library.authors.length).fill(0);
for (const [, , authorIdx, tagIdx] of library.quotes) {
  authorCounts[authorIdx]++;
  tagIdx.forEach(i => tagCounts[i]++);
}

db.exec('BEGIN');

// Tags and authors are numbered 1..n so ids are stable within one database build.
const insertTag = db.prepare('INSERT INTO tags(id, name, count) VALUES (?, ?, ?)');
library.tags.forEach((name, i) => insertTag.run(i + 1, name, tagCounts[i]));

const insertAuthor = db.prepare('INSERT INTO authors(id, name, slug, count) VALUES (?, ?, ?, ?)');
library.authors.forEach(([name, slug], i) => insertAuthor.run(i + 1, name, slug, authorCounts[i]));

const insertQuote = db.prepare(
  'INSERT INTO quotes(id, uid, content, author_id, source, tags) VALUES (?, ?, ?, ?, ?, ?)',
);
const insertQuoteTag = db.prepare('INSERT OR IGNORE INTO quote_tags(tag_id, quote_id) VALUES (?, ?)');
const insertFts = db.prepare('INSERT INTO quotes_fts(rowid, content, author, tags) VALUES (?, ?, ?, ?)');

// The catch-all tag is left out of search: "famous" would otherwise match a fifth of the library.
const CATCH_ALL = 'Famous Quotes';

library.quotes.forEach(([uid, content, authorIdx, tagIdx, source], i) => {
  const id = i + 1;
  insertQuote.run(id, uid, content, authorIdx + 1, source, tagIdx.map(t => library.tags[t]).join('|'));
  tagIdx.forEach(t => insertQuoteTag.run(t + 1, id));
  const searchTags = tagIdx.map(t => library.tags[t]).filter(name => name !== CATCH_ALL).join(' ');
  insertFts.run(id, content, library.authors[authorIdx][0], searchTags);
});

const insertMeta = db.prepare('INSERT INTO meta(key, value) VALUES (?, ?)');
insertMeta.run('version', String(library.version));
insertMeta.run('quote_count', String(library.quotes.length));
insertMeta.run('author_count', String(library.authors.length));
insertMeta.run('sources', JSON.stringify(library.sources));
db.exec('COMMIT');

db.exec("INSERT INTO quotes_fts(quotes_fts) VALUES('optimize')");
db.exec('VACUUM');
db.close();

const mb = statSync(args.out).size / 1024 / 1024;
console.log(`wrote ${args.out}: ${library.quotes.length} quotes, ${mb.toFixed(1)} MB`);

// The app compares this id with the one saved on the device, and copies the bundled database over
// the old one when they differ (after an app update that ships a new library).
if (args['build-info']) {
  const build = createHash('sha1')
    .update(`schema-${SCHEMA_VERSION}`)
    .update(readFileSync(args.in))
    .digest('hex')
    .slice(0, 12);
  writeFileSync(
    args['build-info'],
    `${JSON.stringify({build, quotes: library.quotes.length, authors: library.authors.length}, null, 2)}\n`,
  );
  console.log(`wrote ${args['build-info']}: build ${build}`);
}
