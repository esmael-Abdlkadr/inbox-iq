import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasBlanks, questionNumbers, readReply, sentenceAround } from '../lib/blanks.ts';

test('cuts a reply into words and blanks', () => {
  assert.deepEqual(readReply('It takes [[days]] and costs [[=$40]].'), [
    { type: 'words', text: 'It takes ' },
    { type: 'blank', hint: 'days', value: '' },
    { type: 'words', text: ' and costs ' },
    { type: 'blank', hint: 'Check this', value: '$40' },
    { type: 'words', text: '.' },
  ]);
});

test('a number that nobody gave must be checked', () => {
  const sources = ['A seat costs $20 a month.', 'We need 1,200 seats by 10:00'];
  assert.equal(questionNumbers('1200 seats at $20', sources), '1200 seats at $20');
  assert.equal(questionNumbers('That is $24,000.', sources), 'That is [[=$24,000]].');
  assert.equal(questionNumbers('Ready in [[days]] at 10:00.', sources), 'Ready in [[days]] at 10:00.');
});

test('knows when a reply still has blanks', () => {
  assert.equal(hasBlanks('Hi [[name]]'), true);
  assert.equal(hasBlanks('Hi Ada'), false);
});

test('finds the whole sentence around a filled blank', () => {
  assert.equal(sentenceAround('Hi Ada!\n\nThanks. We ', 'do not', ' ship abroad. Best'), 'We do not ship abroad.');
  assert.equal(sentenceAround('We ', 'can', ' help'), 'We can help');
});
