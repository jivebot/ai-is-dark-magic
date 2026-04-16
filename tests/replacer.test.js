'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const {
  SUBSTITUTIONS,
  AI_REGEX,
  pickSubstitution,
  capitalizeFirst,
  shouldCapitalize,
  replaceInText,
} = require('../src/replacer.js');

const pickFirst = () => SUBSTITUTIONS[0]; // "dark magic"
const pickWith = (value) => () => value;

function replace(text, opts = {}) {
  return replaceInText(text, { pickSubstitution: pickFirst, ...opts });
}

test('case variations all match', () => {
  for (const variant of ['AI', 'ai', 'Ai', 'aI']) {
    const input = `the ${variant} is fine`;
    const out = replace(input);
    assert.equal(out.replacedCount, 1, variant);
    assert.equal(out.text, 'the dark magic is fine');
  }
});

test('adjacent letters suppress the match', () => {
  for (const word of ['HAI', 'AID', 'aisle', 'said', 'painting', 'rain', 'email', 'Haitian']) {
    const input = `that ${word} stays`;
    const out = replace(input);
    assert.equal(out.replacedCount, 0, `"${word}" should not match`);
    assert.equal(out.text, input);
  }
});

test('adjacent symbols and punctuation do not suppress the match', () => {
  const cases = [
    { input: "AI's model", expected: "dark magic's model" },
    { input: '-AI-', expected: '-dark magic-' },
    { input: 'news\u2014AI explained', expected: 'news\u2014dark magic explained' },
    { input: '(AI)', expected: '(dark magic)' },
    { input: '"AI"', expected: '"dark magic"' },
    { input: 'the AI,', expected: 'the dark magic,' },
    { input: 'why/AI/what', expected: 'why/dark magic/what' },
    { input: 'AI1', expected: 'dark magic1' },
    { input: '1AI', expected: '1dark magic' },
  ];
  for (const { input, expected } of cases) {
    const out = replace(input);
    assert.equal(out.text, expected, input);
    assert.equal(out.replacedCount, 1);
  }
});

test('unicode letter adjacency still blocks the match', () => {
  for (const input of ['\u00F1AI', 'AI\u00F6', 'caf\u00E9AI']) {
    const out = replace(input);
    assert.equal(out.replacedCount, 0, input);
    assert.equal(out.text, input);
  }
});

test('capitalizes when isLeadingNode is true and nothing precedes', () => {
  const out = replace('AI is everywhere.', { isLeadingNode: true });
  assert.equal(out.text, 'Dark magic is everywhere.');
});

test('capitalizes after leading whitespace when isLeadingNode is true', () => {
  const out = replace('   AI rules', { isLeadingNode: true });
  assert.equal(out.text, '   Dark magic rules');
});

test('does not capitalize when isLeadingNode is false and nothing else signals start', () => {
  const out = replace('AI is everywhere.', { isLeadingNode: false });
  assert.equal(out.text, 'dark magic is everywhere.');
});

test('capitalizes after sentence-ending punctuation', () => {
  const cases = [
    { input: 'Hello. AI rules.', expected: 'Hello. Dark magic rules.' },
    { input: 'What?! AI again', expected: 'What?! Dark magic again' },
    { input: 'Wow!  AI wins', expected: 'Wow!  Dark magic wins' },
    { input: 'Stop? AI says no', expected: 'Stop? Dark magic says no' },
  ];
  for (const { input, expected } of cases) {
    assert.equal(replace(input).text, expected, input);
  }
});

test('capitalizes after a closing quote or bracket following sentence punctuation', () => {
  const cases = [
    { input: '"Hello." AI rules', expected: '"Hello." Dark magic rules' },
    { input: "'End.' AI again", expected: "'End.' Dark magic again" },
    { input: '(End!) AI wins', expected: '(End!) Dark magic wins' },
    { input: '[Stop?] AI says', expected: '[Stop?] Dark magic says' },
    { input: 'He said \u201Cyes.\u201D AI agrees', expected: 'He said \u201Cyes.\u201D Dark magic agrees' },
  ];
  for (const { input, expected } of cases) {
    assert.equal(replace(input).text, expected, input);
  }
});

test('does not capitalize mid-sentence', () => {
  assert.equal(replace('the AI model').text, 'the dark magic model');
  assert.equal(replace('modern AI, actually').text, 'modern dark magic, actually');
  assert.equal(replace('hello, AI!').text, 'hello, dark magic!');
});

test('handles multiple matches in one string with independent capitalization', () => {
  const out = replace('AI or AI? AI again.', { isLeadingNode: true });
  assert.equal(out.replacedCount, 3);
  assert.equal(out.text, 'Dark magic or dark magic? Dark magic again.');
});

test('handles multiple matches without leading-node flag', () => {
  const out = replace('the AI met the AI');
  assert.equal(out.replacedCount, 2);
  assert.equal(out.text, 'the dark magic met the dark magic');
});

test('SUBSTITUTIONS contains the expected entries', () => {
  assert.deepEqual(SUBSTITUTIONS, [
    'dark magic',
    'deep magic',
    'wizardry',
    'summoning of spirits',
    'spellcraft',
    'necromancy',
    'sorcery',
    'witchcraft',
    'enchantment',
    'alchemy',
  ]);
});

test('pickSubstitution only returns values from the pool', () => {
  const pool = new Set(SUBSTITUTIONS);
  for (let i = 0; i < 200; i++) {
    assert.ok(pool.has(pickSubstitution()), 'value outside pool');
  }
});

test('pickSubstitution honors the supplied rng', () => {
  let i = 0;
  const rng = () => (i++ % SUBSTITUTIONS.length) / SUBSTITUTIONS.length;
  const seen = new Set();
  for (let n = 0; n < SUBSTITUTIONS.length; n++) seen.add(pickSubstitution(rng));
  assert.deepEqual([...seen].sort(), [...SUBSTITUTIONS].sort());
});

test('capitalizeFirst uppercases only the first character', () => {
  assert.equal(capitalizeFirst('dark magic'), 'Dark magic');
  assert.equal(capitalizeFirst('spellcraft'), 'Spellcraft');
  assert.equal(capitalizeFirst('summoning of spirits'), 'Summoning of spirits');
  assert.equal(capitalizeFirst(''), '');
});

test('shouldCapitalize edge cases', () => {
  assert.equal(shouldCapitalize('', true), true);
  assert.equal(shouldCapitalize('', false), false);
  assert.equal(shouldCapitalize('   ', true), true);
  assert.equal(shouldCapitalize('   ', false), false);
  assert.equal(shouldCapitalize('hello ', false), false);
  assert.equal(shouldCapitalize('end. ', false), true);
  assert.equal(shouldCapitalize('"end." ', false), true);
});

test('AI_REGEX preserves lastIndex expectations (fresh each call)', () => {
  const r1 = replace('AI AI AI');
  assert.equal(r1.replacedCount, 3);
  const r2 = replace('AI AI AI');
  assert.equal(r2.replacedCount, 3, 'regex must be reusable across calls');
});

test('empty and whitespace-only inputs are unchanged', () => {
  assert.equal(replace('').text, '');
  assert.equal(replace('').replacedCount, 0);
  assert.equal(replace('   \n  ').text, '   \n  ');
});

test('different substitutions capitalize correctly', () => {
  for (const sub of SUBSTITUTIONS) {
    const out = replaceInText('AI is great.', {
      pickSubstitution: pickWith(sub),
      isLeadingNode: true,
    });
    const expected = sub[0].toUpperCase() + sub.slice(1) + ' is great.';
    assert.equal(out.text, expected, sub);
  }
});

test('"an AI" is consumed as a unit and replaced with just the substitution', () => {
  const cases = [
    { input: 'Build an AI to help', expected: 'Build dark magic to help' },
    { input: 'it is an AI thing', expected: 'it is dark magic thing' },
    { input: 'I ran an AI yesterday', expected: 'I ran dark magic yesterday' },
    { input: 'an AI.', expected: 'dark magic.' },
    { input: 'saw an  AI today', expected: 'saw dark magic today' },
  ];
  for (const { input, expected } of cases) {
    const out = replace(input);
    assert.equal(out.text, expected, input);
    assert.equal(out.replacedCount, 1, input);
  }
});

test('"An AI" case variants all match', () => {
  for (const variant of ['an AI', 'An AI', 'AN AI', 'an ai', 'An Ai', 'aN aI']) {
    const input = `please ${variant} now`;
    const out = replace(input);
    assert.equal(out.replacedCount, 1, variant);
    assert.equal(out.text, 'please dark magic now', variant);
  }
});

test('"An AI" at sentence start is capitalized', () => {
  assert.equal(
    replace('An AI rules.', { isLeadingNode: true }).text,
    'Dark magic rules.'
  );
  assert.equal(
    replace('Hello. An AI arrived.').text,
    'Hello. Dark magic arrived.'
  );
});

test('"an" only matches when it is a standalone word before AI', () => {
  const cases = [
    { input: 'vegan AI rules', expected: 'vegan dark magic rules' },
    { input: 'pecan AI pie', expected: 'pecan dark magic pie' },
    { input: 'ran AI models', expected: 'ran dark magic models' },
  ];
  for (const { input, expected } of cases) {
    assert.equal(replace(input).text, expected, input);
  }
});

test('"artificial intelligence" matches and is replaced', () => {
  const cases = [
    { input: 'the artificial intelligence won', expected: 'the dark magic won' },
    { input: 'artificial intelligence is here.', expected: 'dark magic is here.' },
    { input: 'about Artificial Intelligence today', expected: 'about dark magic today' },
    { input: 'ARTIFICIAL INTELLIGENCE rules', expected: 'dark magic rules' },
    { input: 'artificial  intelligence with spaces', expected: 'dark magic with spaces' },
  ];
  for (const { input, expected } of cases) {
    const out = replace(input);
    assert.equal(out.text, expected, input);
    assert.equal(out.replacedCount, 1, input);
  }
});

test('"an artificial intelligence" is consumed as a unit', () => {
  const cases = [
    { input: 'Build an artificial intelligence soon', expected: 'Build dark magic soon' },
    { input: 'it is an Artificial Intelligence thing', expected: 'it is dark magic thing' },
  ];
  for (const { input, expected } of cases) {
    const out = replace(input);
    assert.equal(out.text, expected, input);
    assert.equal(out.replacedCount, 1, input);
  }
});

test('"Artificial intelligence" at sentence start is capitalized', () => {
  assert.equal(
    replace('Artificial intelligence is dark magic.', { isLeadingNode: true }).text,
    'Dark magic is dark magic.'
  );
  assert.equal(
    replace('Hello. Artificial intelligence wins.').text,
    'Hello. Dark magic wins.'
  );
});

test('"artificial" alone or adjacent letters do not match', () => {
  const unchanged = [
    'artificial sweetener',
    'the intelligence agency',
    'superartificial intelligence',
    'artificial intelligences are many',
  ];
  for (const input of unchanged) {
    const out = replace(input);
    assert.equal(out.replacedCount, 0, input);
    assert.equal(out.text, input);
  }
});

test('real-world-ish paragraph', () => {
  const input = 'AI is here. The AI said "AI rules." Aiden wasn\u2019t available.';
  const out = replace(input, { isLeadingNode: true });
  assert.equal(
    out.text,
    'Dark magic is here. The dark magic said "dark magic rules." Aiden wasn\u2019t available.'
  );
  assert.equal(out.replacedCount, 3);
});
