import assert from 'node:assert/strict';
import {test} from 'node:test';
import {acceptable, cleanLine, isPersonPage, processPage} from './wikiquoteParse.mjs';

const collect = (title, text) => {
  const out = [];
  processPage(title, text, record => out.push(record));
  return out;
};

test('cleanLine strips wiki markup, refs and templates', () => {
  assert.equal(
    cleanLine("\"The ''only'' thing we have to fear is [[fear]] [[Franklin D. Roosevelt|itself]].\"<ref>Inaugural</ref> {{Cite|x}}"),
    'The only thing we have to fear is fear itself.',
  );
});

test('acceptable rejects short, markup-heavy, non-Latin and lowercase-start lines', () => {
  assert.equal(acceptable('Too short.'), false);
  assert.equal(acceptable('This line has a [broken] link in the middle of it.'), false);
  assert.equal(acceptable('lowercase start of a sentence that is long enough to pass.'), false);
  assert.equal(acceptable('今日はとても良い天気ですね、散歩に行きましょうか。これは日本語です。'), false);
  assert.equal(acceptable('The only thing we have to fear is fear itself.'), true);
});

test('isPersonPage needs a person category and no work-like category', () => {
  assert.equal(isPersonPage(['1879 births', 'German physicists']), true);
  assert.equal(isPersonPage(['2001 films']), false);
  assert.equal(isPersonPage(['American novels', 'American writers']), false);
});

test('processPage keeps own words and skips disputed, misattributed and about sections', () => {
  const page = [
    '== Quotes ==',
    '* Imagination is more important than knowledge, for knowledge is limited.',
    '** Source: an interview, 1929',
    '* Short one.',
    '=== Sourced ===',
    '* The important thing is not to stop questioning. Curiosity has its own reason for existing.',
    '== Disputed ==',
    '* God does not play dice with the universe, as everyone supposedly heard him say.',
    '== Misattributed ==',
    '* Insanity is doing the same thing over and over and expecting different results.',
    '== Quotes about Einstein ==',
    '* He was the greatest scientist of the twentieth century by a wide margin.',
    '[[Category:1879 births]]',
    '[[Category:German physicists]]',
  ].join('\n');
  const quotes = collect('Albert Einstein', page);
  assert.deepEqual(
    quotes.map(q => q.content),
    [
      'Imagination is more important than knowledge, for knowledge is limited.',
      'The important thing is not to stop questioning. Curiosity has its own reason for existing.',
    ],
  );
  assert.equal(quotes[0].author, 'Albert Einstein');
});

test('acceptable rejects narration and elided fragments', () => {
  assert.equal(acceptable('She walked across the room and looked out of the window.'), false);
  assert.equal(acceptable('The best way out is always through, and then some more...'), false);
  assert.equal(acceptable('The best way out is always through the difficulty itself.'), true);
});

test('acceptable rejects fiction dialogue, cut-off quotations and profanity', () => {
  assert.equal(acceptable('"I do not believe this!" Peter said. "Why is it respectable not to know?"'), false);
  assert.equal(acceptable('As I watched the seagulls, I thought: "That is the road to take; find the rhythm.'), false);
  assert.equal(acceptable('I am sick of this and it is time we made a damn fucking decision.'), false);
  assert.equal(acceptable('Be sure that the road you choose is one you can walk with open eyes.'), true);
  assert.equal(acceptable('He said, "Knowledge is limited, but imagination encircles the world and everything."'), false);
});

test('acceptable rejects quotes in other languages but keeps English ones', () => {
  assert.equal(acceptable('Ci lasciammo perché quando si sta insieme si sta in due e non in duecento.'), false);
  assert.equal(acceptable("C'est dans les grands dangers qu'on voit les grands courages."), false);
  assert.equal(acceptable('Auch wenn zwei Staaten in Deutschland existieren, sind sie doch nicht Ausland.'), false);
  assert.equal(acceptable('Adulescens, tam etsi properas te hoc saxum rogat ut sese aspicias.'), false);
  assert.equal(acceptable('Winners never quit and quitters never win, so keep going.'), true);
  assert.equal(acceptable('I think, therefore I am, and that is the only certainty there is.'), true);
});

test('processPage skips lyric and poem sections and "Quotes about" pages', () => {
  const lyrics = '== Song lyrics ==\n* The wind carries every old promise we have ever made away.\n[[Category:1942 births]]';
  assert.deepEqual(collect('Some Singer', lyrics), []);
  const about = '== Quotes ==\n* Nothing in life is to be feared, it is only to be understood.\n[[Category:1942 births]]';
  assert.deepEqual(collect('Quotes about Some Singer', about), []);
});

test('processPage ignores pages that are not people', () => {
  const page = '== Quotes ==\n* This line is long enough to be a quote about a movie plot.\n[[Category:2001 films]]';
  assert.deepEqual(collect('Some Movie', page), []);
});

test('processPage strips a disambiguation suffix from the author name', () => {
  const page = '== Quotes ==\n* Nothing in life is to be feared, it is only to be understood.\n[[Category:1867 births]]';
  assert.equal(collect('Marie Curie (physicist)', page)[0].author, 'Marie Curie');
});
