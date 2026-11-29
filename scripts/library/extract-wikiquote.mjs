// Streams a Wikiquote XML dump from stdin and prints one JSON quote candidate per line.
//
// Usage: bzcat enwikiquote-latest-pages-articles.xml.bz2 | node scripts/library/extract-wikiquote.mjs > candidates.jsonl
//
// The parsing rules live in wikiquoteParse.mjs.
import {createInterface} from 'node:readline';
import {decodeEntities, processPage} from './wikiquoteParse.mjs';

const lines = createInterface({input: process.stdin, crlfDelay: Infinity});
let inPage = false;
let inText = false;
let title = '';
let ns = '';
let redirect = false;
let text = [];
let pages = 0;
let quotes = 0;

const emit = record => {
  quotes++;
  process.stdout.write(`${JSON.stringify(record)}\n`);
};

for await (const line of lines) {
  if (!inPage) {
    if (line.includes('<page>')) {
      inPage = true;
      title = '';
      ns = '';
      redirect = false;
      text = [];
    }
    continue;
  }
  if (inText) {
    const end = line.indexOf('</text>');
    if (end >= 0) {
      text.push(line.slice(0, end));
      inText = false;
    } else {
      text.push(line);
    }
    continue;
  }
  if (line.includes('</page>')) {
    inPage = false;
    pages++;
    if (ns === '0' && !redirect && title) {
      processPage(title, decodeEntities(text.join('\n')), emit);
    }
    continue;
  }
  const t = line.match(/<title>(.*)<\/title>/);
  if (t) title = decodeEntities(t[1]);
  const n = line.match(/<ns>(\d+)<\/ns>/);
  if (n) ns = n[1];
  if (line.includes('<redirect')) redirect = true;
  const start = line.match(/<text[^>]*>(.*)$/);
  if (start) {
    const rest = start[1];
    const end = rest.indexOf('</text>');
    if (end >= 0) {
      text.push(rest.slice(0, end));
    } else {
      text.push(rest);
      inText = true;
    }
  }
}

process.stderr.write(`pages=${pages} quotes=${quotes}\n`);
