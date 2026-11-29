// Keyword tagging for quotes that come without topic tags (Wikiquote has none).
//
// Tag names reuse the ones already in the app. Each rule lists stems matched at word starts, so
// "lov" matches love, loved and lovely. Only stems that are specific to a topic are listed: generic
// words ("time", "follow", "home", "mind") were tried first and tagged far too many unrelated quotes.
// A quote gets up to MAX_TAGS tags, strongest match first. Quotes that match nothing get the
// catch-all tag, as the original dataset does.

export const CATCH_ALL = 'Famous Quotes';
const MAX_TAGS = 2;

const RULES = {
  Love: ['love', 'loved', 'loving', 'lover', 'beloved', 'romanc', 'kiss', 'affection', 'adore'],
  Friendship: ['friend', 'companion', 'loyal'],
  Life: ['life', 'lives', 'living', 'alive'],
  Wisdom: ['wisdom', 'wise', 'wisest', 'prudence', 'sage '],
  Success: ['success', 'succeed', 'achiev', 'accomplish', 'victory', 'winner'],
  Happiness: ['happy', 'happiness', 'joy', 'cheerful', 'delight'],
  Courage: ['courage', 'brave', 'bravery', 'valor', 'fearless'],
  Fear: ['fear', 'afraid', 'terror', 'dread'],
  Hope: ['hope', 'hopeful', 'optimis', 'dreams', 'dreamer'],
  Change: ['change', 'changes', 'transform', 'reform'],
  Freedom: ['freedom', 'liberty', 'independence', 'slavery', 'oppress'],
  Truth: ['truth', 'honest', 'lies ', 'lying'],
  Time: ['yesterday', 'tomorrow', 'eternity', 'forever', 'the past', 'the future'],
  Death: ['death', 'dying', 'the grave', 'mortal'],
  Education: ['educat', 'learn', 'teacher', 'teaching', 'student', 'school', 'knowledge', 'scholar'],
  Science: ['science', 'scientific', 'scientist', 'experiment', 'physics', 'evidence'],
  Politics: ['politic', 'government', 'democra', 'election', 'congress', 'citizens'],
  Philosophy: ['philosoph', 'metaphysic', 'consciousness'],
  Religion: ['god', 'religio', 'church', 'prayer', 'divine', 'heaven', 'faith'],
  Work: ['work ', 'works ', 'working', 'labor', 'labour', 'diligen', 'industry'],
  Business: ['business', 'money', 'wealth', 'profit', 'econom', 'invest', 'customer'],
  Creativity: ['creativ', 'imagination', 'invent', 'innovat', 'inspir'],
  Art: ['art ', 'artist', 'painting', 'music', 'poet', 'literature', 'beauty'],
  War: ['war ', 'wars ', 'battle', 'soldier', 'army', 'enemy', 'peace'],
  Nature: ['nature', 'forest', 'river', 'mountain', 'ocean', 'garden', 'flower'],
  Family: ['family', 'mother', 'father', 'children', 'parent', 'daughter'],
  Failure: ['fail', 'mistake', 'defeat'],
  Leadership: ['leader', 'leadership'],
  Humorous: ['joke', 'funny', 'humor', 'humour', 'comedy'],
  Perseverance: ['persever', 'persist', 'endur', 'determination', 'patience'],
  Character: ['character', 'integrity', 'virtue', 'honor', 'honour', 'conscience'],
  Technology: ['technolog', 'computer', 'internet', 'software', 'digital', 'robot'],
};

const compiled = Object.entries(RULES).map(([tag, stems]) => ({
  tag,
  patterns: stems.map(stem => new RegExp(`(^|[^a-z])${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i')),
}));

/** Up to two tags for the text, best match first; the catch-all tag when nothing matches. */
export function tagFor(text) {
  const scored = [];
  for (const {tag, patterns} of compiled) {
    const hits = patterns.reduce((count, pattern) => count + (pattern.test(text) ? 1 : 0), 0);
    if (hits > 0) scored.push({tag, hits});
  }
  if (scored.length === 0) return [CATCH_ALL];
  return scored
    .sort((a, b) => b.hits - a.hits)
    .slice(0, MAX_TAGS)
    .map(item => item.tag);
}
