import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cutIntoPieces, findMarks, isProven, locate } from '../lib/proof.ts';
import type { Fact, Trick } from '../types/index.ts';

const fact = (value: string, quote = value): Fact => ({ kind: 'number', value, quote, day: '' });
const trick = (quote: string): Trick => ({ kind: 'bank', quote });

test('finds a quote with other spaces, line breaks and quote marks', () => {
  assert.deepEqual(locate('Ada Hill\nOwner, it’s me', 'ada hill, owner'), { start: 0, end: 14 });
  assert.ok(locate('it’s broken', "it's broken"));
  assert.equal(locate('Price (net)', 'price (gross)'), null);
  assert.equal(locate('anything', '  '), null);
});

test('a fact that is not in the letter is not proven', () => {
  assert.equal(isProven('We need 25 seats', fact('25 seats')), true);
  assert.equal(isProven('We need 25 seats', fact('30 seats')), false);
  assert.equal(isProven('Lena is our manager', fact('Lena, manager', 'Lena, the manager')), true);
  assert.equal(isProven('Lena is our manager', fact('Lena, director', 'Lena, the director')), false);
});

test('marks never overlap, and a trick wins over a fact', () => {
  const marks = findMarks('Send $50 to start', { facts: [fact('$50')], tricks: [trick('Send $50')] });
  assert.deepEqual(marks, [{ start: 0, end: 8, kind: 'trick', index: 0 }]);
});

test('the pieces always add up to the whole letter', () => {
  const text = 'Order 12 for Ada, please.';
  const pieces = cutIntoPieces(text, findMarks(text, { facts: [fact('Ada'), fact('12')], tricks: [] }));
  assert.equal(pieces.map((piece) => piece.text).join(''), text);
  assert.deepEqual(pieces.filter(({ mark }) => mark).map((piece) => piece.text), ['12', 'Ada']);
});
