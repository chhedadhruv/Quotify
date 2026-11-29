// How "quotable" a line is, beyond being clean text in English.
//
// Wikiquote lists far more than aphorisms: news and interview fragments, narration lifted from
// books, dry textbook sentences. These are valid text but poor quotes, and a quote of the day,
// widget or notification must never show them. This module rejects the clear cases and scores the rest
// so the best material is chosen first.
//
// Checked against a random sample of the library: it keeps lines like "Nothing belongs to us.
// Everything is something that is rented out." and drops "Its purpose was to discuss a small
// archive that krajewska had recently acquired from AXA Artv Insurance Corporation."

const THIRD_PERSON = /\b(he|she|his|her|him|they|their|them)\b/i;
const PAST_TENSE =
  /\b(was|were|had|did|said|went|became|felt|took|made|came|stood|sat|looked|walked|saw|knew|thought|told|asked|gave|found|left|began|decided)\b|\b\w{3,}ed\b/i;

// Capitalised words that are fine in the middle of a sentence.
const CAPITAL_OK = new Set(['I', "I'm", "I'll", "I've", "I'd", 'God', 'Lord', 'Christ', 'Heaven', 'Hell', 'Nature', 'Truth', 'Love', 'Life', 'Death', 'Time', 'Man', 'Men', 'World', 'Church', 'State']);

// News, sport, business and officialdom: often fine words, but a strong sign of a reported statement.
const INSTITUTIONAL =
  /\b(government|minister|ministry|programmes?|initiatives?|percent|billion|million|tournament|championship|club|league|coach|album|film|movie|awards?|season|match|election|campaign|party|governor|company|corporation|insurance|department|council|committee|spokesman|spokesperson|statement|interview|according)\b/i;

// General truths: the statements that make a quote feel like a quote.
const GNOMIC =
  /\b(is|are|be|never|always|every|everything|nothing|no one|nobody|all|life|love|truth|wisdom|men|man|people|world|time|death|heart|soul|mind|good|evil|true|best|worst|only)\b/i;

// Sport and press-conference vocabulary that almost never appears in an aphorism. Rejected outright.
const SPORT_TALK =
  /\b(players?|athletes?|football|footballer|soccer|cricket|rugby|squad|stadium|tournament|medal|fans|gymnastics|coach|teammates?|sporting|incentivize)\b/i;

// Speech from an interview: expressions of feeling about a recent event, and "I'm very ...".
const INTERVIEW_ANYWHERE = /\b(glad|excited|honou?red|thrilled|proud|grateful|happy) (to|that|with)\b|\bI['’]m (very|so|really|just)\b|\bI['’]ve (been|had) a\b/i;

// Capitalised function words in the middle of a line mark verse, where each line starts with a capital:
// "Thou shalt not covet, but tradition Approves all forms of competition."
const VERSE_CAPITAL = /(?:^|[^.!?:"”])\s(?:With|And|But|All|On|In|Of|That|Who|When|Where|While|Or|To|From|By|Upon|Thou|Thy|Thee)\b/;

const INTERVIEW_OPENER =/^(i think|i would say|i feel|i believe that|we are|we have|we will|we need|well|so |you know|to be honest|for me)\b/i;

/** Count capitalised words that are not at the start of a sentence (likely names and organisations). */
export function midSentenceProperNouns(text) {
  const words = text.split(/\s+/);
  let count = 0;
  for (let i = 1; i < words.length; i++) {
    const previous = words[i - 1];
    const word = words[i].replace(/^[("'‘“]+|[.,;:!?)"'’”]+$/g, '');
    if (/[.!?:"”]$/.test(previous)) continue; // start of a new sentence
    if (/^[A-Z][a-z]/.test(word) && !CAPITAL_OK.has(word)) count++;
  }
  return count;
}

/**
 * @returns {{reject: boolean, score: number}} `reject` for lines that should never be shown;
 *          otherwise a score, higher meaning more quotable.
 */
export function quotability(text) {
  if (/\d/.test(text) || /[()[\]]/.test(text)) return { reject: true, score: 0 };
  // Inner quotation marks mean an exchange of dialogue lifted from a novel.
  if (/["“”]/.test(text)) return { reject: true, score: 0 };
  if (SPORT_TALK.test(text) || VERSE_CAPITAL.test(text)) return { reject: true, score: 0 };
  // Reported or narrated about someone: "he decided to quit", "the poet felt free as he stood".
  if (THIRD_PERSON.test(text) && PAST_TENSE.test(text)) return { reject: true, score: 0 };
  const names = midSentenceProperNouns(text);
  if (names >= 3) return { reject: true, score: 0 };

  let score = 0;
  const length = text.length;
  if (length >= 50 && length <= 180) score += 2;
  else if (length >= 35 && length <= 240) score += 1;
  if (length <= 110) score += 1; // short and punchy
  if (GNOMIC.test(text)) score += 2;
  if (/[;:]/.test(text) || /,\s+(but|and|yet|for|so)\b/i.test(text)) score += 1; // balanced, considered
  if (names === 1 || names === 2) score -= names;
  if (INSTITUTIONAL.test(text)) score -= 3;
  if (INTERVIEW_OPENER.test(text)) score -= 2;
  if (INTERVIEW_ANYWHERE.test(text)) score -= 3;
  if (/!$/.test(text)) score -= 1;
  return { reject: false, score };
}
