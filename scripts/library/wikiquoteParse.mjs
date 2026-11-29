// Pure parsing helpers for Wikiquote wikitext. Used by extract-wikiquote.mjs and its tests.
//
// Only person pages are read, and only top-level bullet lines from sections that carry the
// person's own words. Sections that are disputed, misattributed, unsourced, or are quotes ABOUT the
// person are skipped, because mixing those in would attribute words to the wrong author.
//
// Wikiquote text is CC BY-SA 3.0 (https://en.wikiquote.org/wiki/Wikiquote:CC-BY-SA).

const PERSON_CATEGORY =
  /\b(births|deaths|writers?|poets?|philosophers?|politicians?|scientists?|actors?|actresses|musicians?|authors?|artists?|presidents?|novelists?|playwrights?|economists?|physicists?|singers?|comedians?|activists?|journalists?|painters?|composers?|mathematicians?|theologians?|businesspeople|inventors?|explorers?|athletes?|coaches|directors?|screenwriters?|engineers?|historians?|lawyers?|judges?|generals?|leaders?|monarchs?|saints?|rabbis?|priests?|chemists?|biologists?|astronomers?|psychologists?|educators?|sociologists?|critics?|essayists?)\b/i;
const NOT_PERSON_CATEGORY =
  /\b(films?|television|tv series|characters?|fictional|books?|albums?|songs?|video games?|anime|manga|plays|novels|comics|cartoons?|episodes?|organizations?|companies|countries|cities|religions?|proverbs|mottos?|slogans)\b/i;

const SKIPPED_SECTION =
  /^(disputed|misattributed|misquoted|attributed|unsourced|quotes? about|about|see also|external links|references|further reading|notes|bibliography|sources|footnotes|cast|dialogue|taglines?|episodes?)\b|\b(lyrics?|songs?|poems?|poetry|verses?|dialogue|script|screenplay|libretto|characters?)\b/i;

/** Pages that are lists or collections of what others said, not a person's own words. */
const SKIPPED_TITLE = /^(quotes? about|list of|wikiquote|portal|category|template)\b/i;

/** Narration and conversation fragments that make no sense without the surrounding story. */
const NARRATIVE_START = /^(he|she|they|his|her|their|it was|there was|there were|i was|we were|then|and|but|so|yes|no|oh|well)\b/i;

export const decodeEntities = text =>
  text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');

function stripTemplates(text) {
  // Innermost templates first, repeated until none are left.
  let previous;
  do {
    previous = text;
    text = text.replace(/\{\{[^{}]*\}\}/g, '');
  } while (text !== previous);
  return text;
}

/** Wikitext line -> plain text, with wrapping quotation marks removed. */
export function cleanLine(raw) {
  let text = raw
    .replace(/<ref[^>]*\/>/gi, '')
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  text = stripTemplates(text)
    .replace(/\[\[(?:File|Image|Category):[^\]]*\]\]/gi, '')
    .replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, '$1')
    .replace(/\[\[([^\]]*)\]\]/g, '$1')
    .replace(/\[https?:\/\/\S+(?:\s+([^\]]*))?\]/g, '$1')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/'''?/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return text.replace(/^["“„]\s*/, '').replace(/\s*["”]$/, '').trim();
}

/** Keeps the app suitable for a general audience in the store listings. */
const PROFANITY = /\b(fuck\w*|shit\w*|bitch\w*|cunt|dick|pussy|asshole\w*|bastard|slut|whore|nigg\w+|faggot)\b/i;

/** "...," Peter said. Spoken lines from fiction only make sense inside their scene. */
const DIALOGUE = /["“”][^"“”]*["“”]\s*,?\s*\w+\s+(said|asked|replied|whispered|shouted|muttered|cried|answered)\b|\b(said|asked|replied|whispered|shouted|muttered|answered)\s+\w+[.,]/i;

const count = (text, chars) => [...text].filter(c => chars.includes(c)).length;

// English Wikiquote also lists quotes in their original language. Those pass a Latin-letter check, so
// the language is judged by common words: a quote is dropped when words from other languages
// outnumber English ones. Words that are also English (e.g. "a", "on", "me") are not counted as foreign.
const ENGLISH_WORDS = new Set(
  'the and of to a in is that it for you i was he be as with not are have but this we they all my no can will from at by on or if what who when one there so an his her our your us me do has had were been would could should more than then them their its into only very just about out up how why which where'.split(
    ' ',
  ),
);
const OTHER_LANGUAGE_WORDS = new Set(
  'di che e il la non per un una si sta con le lo gli del della dei nel sono ma anche como el los las y en se por es al su pero muy mas les des est et pas qui que dans pour une sur au aux ne je tu nous vous ils elle ce cette der die das und ist nicht ein eine zu mit auf den dem von ich sie wir es aber auch wie nur os da do em um uma para com mais nao ao ut quod cum ad ex sed sunt esse aut nec hoc te sese deinde tam etsi'.split(
    ' ',
  ),
);

/** True unless the text is clearly not English. Short or ambiguous text is given the benefit of the doubt. */
export function looksEnglish(text) {
  let english = 0;
  let other = 0;
  for (const word of text.toLowerCase().match(/[a-zà-ÿĀ-ɏ]+/g) ?? []) {
    if (ENGLISH_WORDS.has(word)) english++;
    else if (OTHER_LANGUAGE_WORDS.has(word)) other++;
  }
  return !(other >= 2 && other > english);
}

/** Is this cleaned text a quote worth keeping (length, language, shape)? */
export function acceptable(text) {
  if (PROFANITY.test(text) || DIALOGUE.test(text) || !looksEnglish(text)) return false;
  // An odd number of quotation marks means the line was cut out of a longer passage.
  if (count(text, '"') % 2 === 1 || count(text, '“') !== count(text, '”')) return false;
  if (text.length < 30 || text.length > 300 || text.split(/\s+/).length < 5) return false;
  if (/[{}[\]|]|https?:|==|\bCategory:/.test(text)) return false;
  if (/^[(\d\-—*#:]/.test(text)) return false;
  if (!/^[A-ZÀ-Þ"'‘“]/.test(text)) return false;
  if (NARRATIVE_START.test(text)) return false;
  // Ellipses mean a fragment lifted out of a longer passage.
  if (/\.{3}|…/.test(text)) return false;
  if (!/[.!?"”’')]$/.test(text)) return false;
  const letters = text.replace(/[^\p{L}]/gu, '');
  const latin = letters.replace(/[^A-Za-zÀ-ɏ]/g, '');
  return letters.length > 0 && latin.length / letters.length >= 0.97;
}

export function isPersonPage(categories) {
  return categories.some(c => PERSON_CATEGORY.test(c)) && !categories.some(c => NOT_PERSON_CATEGORY.test(c));
}

/** Calls `emit({author, content, section})` for every acceptable quote on the page. */
export function processPage(title, wikitext, emit) {
  const categories = [...wikitext.matchAll(/\[\[Category:([^\]|]+)/gi)].map(m => m[1]);
  if (!isPersonPage(categories)) return;
  const author = title.replace(/\s*\(.*\)\s*$/, '').trim();
  if (!author || SKIPPED_TITLE.test(author)) return;

  let skipping = false;
  let section = '';
  for (const line of wikitext.split('\n')) {
    const heading = line.match(/^(={2,6})\s*(.*?)\s*\1\s*$/);
    if (heading) {
      const level = heading[1].length;
      const name = cleanLine(heading[2]);
      // A skipped top-level section covers everything beneath it; a sub-section can opt back out.
      if (level === 2) {
        skipping = SKIPPED_SECTION.test(name);
      } else if (SKIPPED_SECTION.test(name)) {
        skipping = true;
      }
      section = name;
      continue;
    }
    if (skipping || !/^\* (?!\*)/.test(line)) continue;
    const content = cleanLine(line.slice(2));
    if (acceptable(content)) emit({author, content, section});
  }
}
