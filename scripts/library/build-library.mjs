// Merges the original Quotable dump with the extracted Wikiquote candidates into one library file.
//
// Usage:
//   node scripts/library/build-library.mjs --quotable quotes.json --wikiquote candidates.jsonl --out data/library/library.json
//
// Output format (arrays keep the file small and fast to parse):
//   tags:    string[]
//   authors: [name, slug][]
//   sources: {id, name, license, url}[]
//   quotes:  [id, content, authorIndex, tagIndexes[], sourceIndex][]
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {CATCH_ALL, tagFor} from './tagging.mjs';
import {quotability} from './quotability.mjs';
import {acceptable} from './wikiquoteParse.mjs';

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .reduce((pairs, arg, i, all) => (arg.startsWith('--') ? [...pairs, [arg.slice(2), all[i + 1]]] : pairs), []),
);
for (const key of ['quotable', 'wikiquote', 'out']) {
  if (!args[key]) throw new Error(`Missing --${key}`);
}

/** Author quotas, so a few prolific novelists do not crowd out everyone else. */
const MAX_PER_AUTHOR = 120;
/**
 * Authors with fewer usable quotes (after quality filtering) than this are dropped. Wikiquote page
 * size is a good proxy for how well known someone is, and the short tail of interviewees and one-off
 * speakers is where the weakest material sits. Measured on the 2026-11 dump: 6 keeps 62k candidates,
 * 8 keeps 55k, 10 keeps 49k (too few for a 50,000 library), 14 keeps 41k.
 */
const MIN_PER_AUTHOR = 8;

const SOURCES = [
  {
    id: 'quotable',
    name: 'Quotable',
    // The Quotable project's code is MIT. The licence of the quote text itself is not stated by the
    // project, so this is the set Quotify already shipped, not a verified open-licence dataset.
    license: 'Previously bundled in Quotify (licence of quote text unverified)',
    url: 'https://github.com/lukePeavey/quotable',
  },
  {
    id: 'wikiquote',
    name: 'Wikiquote',
    license: 'CC BY-SA 3.0',
    url: 'https://en.wikiquote.org',
  },
];

const fold = text => text.normalize('NFKD').replace(/[̀-ͯ]/g, '');
const contentKey = text => fold(text).toLowerCase().replace(/[^a-z0-9]/g, '');
const nameKey = text => fold(text).toLowerCase().replace(/[^a-z0-9]/g, '');
const slugify = name => fold(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function hashId(key) {
  let hash = 2166136261;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return `w${hash.toString(36)}`;
}

/** Higher is better: prefers quotes that stand alone at a readable length. */
function score(content, section) {
  let value = 0;
  const length = content.length;
  if (length >= 60 && length <= 200) value += 2;
  else if (length >= 40 && length <= 260) value += 1;
  if (!section || /^(quotes?|sourced|early|late)\b/i.test(section)) value += 1;
  if (tagFor(content)[0] !== CATCH_ALL) value += 1;
  return value;
}

const quotable = JSON.parse(readFileSync(args.quotable, 'utf8')).quotes;
const allCandidates = readFileSync(args.wikiquote, 'utf8')
  .split('\n')
  .filter(Boolean)
  .map(line => JSON.parse(line));

// Re-apply the quote filter, so rule changes take effect without re-reading the 220 MB dump.
const afterFilter = allCandidates.filter(c => acceptable(c.content));

// Drop lines that are clean text but not quotes: news and interview fragments, narration, textbook prose.
const afterQuotability = afterFilter
  .map(c => ({...c, quotability: quotability(c.content)}))
  .filter(c => !c.quotability.reject);

// Drop the long tail of authors with only a few usable quotes.
const authorTotals = new Map();
for (const c of afterQuotability) authorTotals.set(c.author, (authorTotals.get(c.author) ?? 0) + 1);
const candidates = afterQuotability.filter(c => authorTotals.get(c.author) >= MIN_PER_AUTHOR);

const tags = [];
const tagIndex = new Map();
const tagId = tag => {
  if (!tagIndex.has(tag)) {
    tagIndex.set(tag, tags.length);
    tags.push(tag);
  }
  return tagIndex.get(tag);
};

const authors = [];
const authorByName = new Map(); // nameKey -> index
const usedSlugs = new Set();
const authorId = name => {
  const key = nameKey(name);
  if (authorByName.has(key)) return authorByName.get(key);
  let slug = slugify(name) || 'unknown';
  for (let n = 2; usedSlugs.has(slug); n++) slug = `${slugify(name)}-${n}`;
  usedSlugs.add(slug);
  authorByName.set(key, authors.length);
  authors.push([name, slug]);
  return authors.length - 1;
};

const seen = new Set();
const usedIds = new Set();
const quotes = [];

// 1. The original dataset keeps its ids and tags.
for (const q of quotable) {
  const content = q.content?.trim();
  const author = q.author?.trim();
  const key = content && contentKey(content);
  if (!content || !author || seen.has(key) || usedIds.has(q._id)) continue;
  seen.add(key);
  usedIds.add(q._id);
  quotes.push([q._id, content, authorId(author), (q.tags ?? []).map(tagId), 0]);
}
const originalCount = quotes.length;

// 2. Wikiquote candidates, best first, capped per author.
const perAuthor = new Map();
for (const q of quotes) perAuthor.set(q[2], (perAuthor.get(q[2]) ?? 0) + 1);

const ranked = candidates
  // Quotability is weighted double: it is the best signal for a line worth showing on its own.
  .map(c => ({...c, key: contentKey(c.content), score: score(c.content, c.section) + 2 * c.quotability.score}))
  .sort((a, b) => b.score - a.score || (a.key < b.key ? -1 : 1));

let skippedDuplicate = 0;
let skippedCap = 0;
const maxTotal = args['max-total'] ? Number(args['max-total']) : Infinity;
for (const c of ranked) {
  if (quotes.length >= maxTotal) break;
  if (seen.has(c.key)) {
    skippedDuplicate++;
    continue;
  }
  const author = authorId(c.author);
  if ((perAuthor.get(author) ?? 0) >= MAX_PER_AUTHOR) {
    skippedCap++;
    continue;
  }
  let id = hashId(c.key);
  for (let n = 2; usedIds.has(id); n++) id = `${hashId(c.key)}${n}`;
  seen.add(c.key);
  usedIds.add(id);
  perAuthor.set(author, (perAuthor.get(author) ?? 0) + 1);
  quotes.push([id, c.content, author, tagFor(c.content).map(tagId), 1]);
}

// Drop authors with no quotes (their candidates were all duplicates) and renumber.
const used = new Set(quotes.map(q => q[2]));
const remap = new Map();
const keptAuthors = [];
authors.forEach((author, index) => {
  if (used.has(index)) {
    remap.set(index, keptAuthors.length);
    keptAuthors.push(author);
  }
});
for (const q of quotes) q[2] = remap.get(q[2]);

mkdirSync(dirname(args.out), {recursive: true});
writeFileSync(args.out, JSON.stringify({version: 1, sources: SOURCES, tags, authors: keptAuthors, quotes}));

const bySource = [0, 0];
quotes.forEach(q => bySource[q[4]]++);
console.log(
  JSON.stringify(
    {
      total: quotes.length,
      quotable: bySource[0],
      wikiquote: bySource[1],
      originalCount,
      candidatesRead: allCandidates.length,
      afterQualityFilter: afterFilter.length,
      afterQuotability: afterQuotability.length,
      afterMinAuthorQuotes: candidates.length,
      authors: keptAuthors.length,
      tags: tags.length,
      skippedDuplicate,
      skippedCap,
    },
    null,
    2,
  ),
);
