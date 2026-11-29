import assert from 'node:assert/strict';
import { test } from 'node:test';
import { midSentenceProperNouns, quotability } from './quotability.mjs';

// Real examples from a random sample of the library that were judged NOT worth showing.
const JUNK = [
  'Its purpose was to discuss a small archive that krajewska had recently acquired from AXA Artv Insurance Corporation.',
  'I give Sasha Banks all the credit in the world," (explaining why he considers the Banks to be among the all-time greats.)',
  'In the last two years there was a brief period that he decided to quit the films as it is affecting his personal life.',
  'The poet felt completely free now as he stood there on the deck in his collar and boots, sailing past new and ever wilder scenes.',
  'In many thundering discourses, Hitler expressed his respect, if not admiration for Stalinist Communism and its leaders in 1939.',
  'The Deputy Governor, Engr Ikechukwu Emetu, and I, together with our team, are fully ready to bequeath to our successors.',
  // Verse: each line starts with a capital, even in the middle of a sentence. Only lines whose capital
  // is a function word (With, All, And...) are caught. "...tradition Approves all forms..." is not: an
  // ordinary verb in capitals cannot be told from a surname without a dictionary.
  "'Twas when the seas were roaring With hollow blasts of wind, A damsel lay deploring, All on a rock reclined.",
  // Sport and press talk.
  'We have brought in a lot of young players and new faces, which is exciting for the whole squad.',
  'Today, football can be a career, a real opportunity for emancipation.',
  // Fiction dialogue.
  '“I’d rather you didn’t smoke in here.” “Kawahara, I’d rather you died of an internal hemorrhage.”',
];

// Lines that look like interview speech lose points even if they are not rejected.
const SPEECH = 'It is a very rare opportunity and I am very glad to be the first one to do this.';

// Real examples from the same sample that ARE good quotes.
const GOOD = [
  'Nothing belongs to us. Everything is something that is rented out.',
  'The young have all the same flaws adults do. Plus one: immaturity.',
  'The more that democracy is assumed to be inevitable, the more likely it will self-destruct.',
  'If you do not speak up when it matters, when would it matter that you speak? The opposite of courage is conformity.',
  'Seize the moments of happiness, love and be loved! That is the only reality in the world, all else is folly.',
  'If the tanks succeed, then victory follows.',
  'Divorce. Its existence and use should be determined only by the interests of the children.',
  'Doing nothing is better than being busy doing nothing.',
  'I think, therefore I am.',
  'Everything dies eventually, but that should not stop us enjoying life while it is there to be enjoyed.',
  'Where there is seeming contentment with slavery, there is certain treachery to freedom.',
  'There is no escape: man drags man down, or man lifts man up.',
  'In the middle of the road of life, I found myself in a dark wood, where the straight way was lost.',
];

test('rejects narration, news and reported speech', () => {
  for (const text of JUNK) {
    assert.equal(quotability(text).reject, true, `should reject: ${text}`);
  }
});

test('keeps real quotes', () => {
  for (const text of GOOD) {
    assert.equal(quotability(text).reject, false, `should keep: ${text}`);
  }
});

test('scores a punchy general truth above a long institutional sentence', () => {
  const punchy = quotability('Doing nothing is better than being busy doing nothing.').score;
  const dull = quotability('The government should spend more money on youth programmes to attain better outcomes for everybody concerned.').score;
  assert.ok(punchy > dull, `${punchy} should beat ${dull}`);
});

test('marks interview speech down without rejecting it', () => {
  const speech = quotability(SPEECH);
  assert.equal(speech.reject, false);
  assert.ok(speech.score < quotability('Doing nothing is better than being busy doing nothing.').score);
});

test('counts proper nouns only in the middle of sentences', () => {
  // Deputy, Governor, Engr, Ikechukwu, Emetu. "I" is allowed.
  assert.equal(midSentenceProperNouns('The Deputy Governor, Engr Ikechukwu Emetu, and I are ready.'), 5);
  assert.equal(midSentenceProperNouns('Life is short. Time is long. Plus one more thing.'), 0);
  assert.equal(midSentenceProperNouns('The love of God is the beginning of wisdom.'), 0);
});
