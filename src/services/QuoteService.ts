import {getLibraryDb} from '@/data/libraryDb';

export type Quote = {
  id: string;
  content: string;
  author: string;
  authorSlug: string;
  tags: string[];
};

export type TagInfo = {tag: string; count: number};
export type AuthorInfo = {name: string; slug: string; count: number};

type QuoteRow = {id: string; content: string; author: string; authorSlug: string; tags: string};

const SELECT_QUOTE = `
  SELECT q.uid AS id, q.content AS content, a.name AS author, a.slug AS authorSlug, q.tags AS tags
  FROM quotes q JOIN authors a ON a.id = q.author_id`;

const toQuote = (row: QuoteRow): Quote => ({
  id: row.id,
  content: row.content,
  author: row.author,
  authorSlug: row.authorSlug,
  tags: row.tags ? row.tags.split('|') : [],
});

// Small tables are read once and kept: tags (about 70 rows) and authors (about 8,000 rows).
let tagCache: (TagInfo & {id: number})[] | null = null;
let authorCache: AuthorInfo[] | null = null;
let countCache: number | null = null;

function tagTable() {
  tagCache ??= getLibraryDb().all<{id: number; tag: string; count: number}>(
    'SELECT id, name AS tag, count FROM tags ORDER BY count DESC, name',
  );
  return tagCache;
}

/**
 * Forget cached tables. Call after swapping the library database; the tests use it between
 * databases.
 */
export function resetQuoteCaches(): void {
  tagCache = null;
  authorCache = null;
  countCache = null;
}

export function getQuoteCount(): number {
  countCache ??= getLibraryDb().first<{c: number}>('SELECT COUNT(*) AS c FROM quotes')?.c ?? 0;
  return countCache;
}

/** Tag ids for the given names. Unknown names are dropped. */
function tagIds(tags: string[]): number[] {
  const known = new Map(tagTable().map(t => [t.tag, t.id]));
  return tags.flatMap(tag => (known.has(tag) ? [known.get(tag)!] : []));
}

/**
 * The set of quotes a pick is made from: every quote when no tags are given, otherwise the quotes
 * in any of the tags. Returns null when tags were given but none exist, so callers can say "none".
 */
type Pool = {size: number; at: (slot: number) => number} | null;

function poolFor(tags: string[]): Pool {
  const db = getLibraryDb();
  if (tags.length === 0) {
    const size = getQuoteCount();
    // Quote ids run 1..N with no gaps, so a slot maps straight to an id.
    return size > 0 ? {size, at: slot => slot + 1} : null;
  }
  const ids = tagIds(tags);
  if (ids.length === 0) {
    return null;
  }
  const marks = ids.map(() => '?').join(',');
  const size =
    db.first<{c: number}>(`SELECT COUNT(DISTINCT quote_id) AS c FROM quote_tags WHERE tag_id IN (${marks})`, ...ids)
      ?.c ?? 0;
  if (size === 0) {
    return null;
  }
  return {
    size,
    at: slot =>
      db.first<{quote_id: number}>(
        `SELECT DISTINCT quote_id FROM quote_tags WHERE tag_id IN (${marks}) ORDER BY quote_id LIMIT 1 OFFSET ?`,
        ...ids,
        slot,
      )!.quote_id,
  };
}

const byRowId = (rowId: number): Quote | null => {
  const row = getLibraryDb().first<QuoteRow>(`${SELECT_QUOTE} WHERE q.id = ?`, rowId);
  return row ? toQuote(row) : null;
};

/** Random quote, optionally limited to tags. Avoids repeating `excludeId` when it can. */
export function getRandomQuote(
  tags: string[] = [],
  excludeId?: string,
  random: () => number = Math.random,
): Quote | null {
  const pool = poolFor(tags);
  if (!pool) {
    return null;
  }
  const slot = Math.floor(random() * pool.size);
  const quote = byRowId(pool.at(slot));
  // Step to the neighbouring quote instead of re-rolling, so the result is never a repeat.
  if (quote && pool.size > 1 && quote.id === excludeId) {
    return byRowId(pool.at((slot + 1) % pool.size));
  }
  return quote;
}

export function getQuoteById(id: string): Quote | null {
  const row = getLibraryDb().first<QuoteRow>(`${SELECT_QUOTE} WHERE q.uid = ?`, id);
  return row ? toQuote(row) : null;
}

/** Exact-text lookup, used to match favourites saved by older app versions. */
export function findQuoteByContent(content: string, author?: string): Quote | null {
  const db = getLibraryDb();
  const row = author
    ? db.first<QuoteRow>(`${SELECT_QUOTE} WHERE q.content = ? AND a.name = ?`, content, author)
    : db.first<QuoteRow>(`${SELECT_QUOTE} WHERE q.content = ?`, content);
  return row ? toQuote(row) : null;
}

/** Same quote for everyone on a given calendar day (local date, `YYYY-MM-DD`). */
export function getQuoteOfTheDay(dateKey: string, tags: string[] = []): Quote | null {
  const pool = poolFor(tags);
  if (!pool) {
    return null;
  }
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return byRowId(pool.at(hash % pool.size));
}

export function getTags(): TagInfo[] {
  return tagTable().map(({tag, count}) => ({tag, count}));
}

export function getAuthors(): AuthorInfo[] {
  authorCache ??= getLibraryDb().all<AuthorInfo>(
    'SELECT name, slug, count FROM authors ORDER BY count DESC, name',
  );
  return authorCache;
}

export function getAuthorBySlug(slug: string): AuthorInfo | null {
  return getLibraryDb().first<AuthorInfo>('SELECT name, slug, count FROM authors WHERE slug = ?', slug);
}

export function getQuotesByAuthor(slug: string, limit = 200, offset = 0): Quote[] {
  return getLibraryDb()
    .all<QuoteRow>(`${SELECT_QUOTE} WHERE a.slug = ? ORDER BY q.id LIMIT ? OFFSET ?`, slug, limit, offset)
    .map(toQuote);
}

/**
 * One page of a tag's quotes. The biggest tag has well over ten thousand, so lists load by page.
 *
 * Quotes are stored author by author, so plain id order would put one author's quotes in a row at
 * the top of the list. Pages use a fixed pseudo-random order instead (a multiplicative hash of the
 * id): it spreads authors out, and it is stable, so paging never repeats or skips a quote.
 */
export function getQuotesByTag(tag: string, limit = 100, offset = 0): Quote[] {
  const [id] = tagIds([tag]);
  if (id === undefined) {
    return [];
  }
  return getLibraryDb()
    .all<QuoteRow>(
      `SELECT q.uid AS id, q.content AS content, a.name AS author, a.slug AS authorSlug, q.tags AS tags
       FROM quote_tags qt JOIN quotes q ON q.id = qt.quote_id JOIN authors a ON a.id = q.author_id
       WHERE qt.tag_id = ?
       ORDER BY (q.id * 2654435761) % 1000003, q.id
       LIMIT ? OFFSET ?`,
      id,
      limit,
      offset,
    )
    .map(toQuote);
}

/** Full-text search over quote text and author. Every word must match; the last matches as a prefix. */
export function searchQuotes(query: string, limit = 50): Quote[] {
  const words = query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  if (words.length === 0) {
    return [];
  }
  // Each word becomes a quoted prefix term, which also keeps FTS operators out of the query.
  const match = words.map(word => `"${word}"*`).join(' ');
  return getLibraryDb()
    .all<QuoteRow>(
      `SELECT q.uid AS id, q.content AS content, a.name AS author, a.slug AS authorSlug, q.tags AS tags
       FROM quotes_fts f JOIN quotes q ON q.id = f.rowid JOIN authors a ON a.id = q.author_id
       WHERE quotes_fts MATCH ? ORDER BY f.rank LIMIT ?`,
      match,
      limit,
    )
    .map(toQuote);
}
