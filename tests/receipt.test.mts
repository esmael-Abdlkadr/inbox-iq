import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sayTime, toReceipt, type Handled, type Way } from '../lib/receipt.ts';
import { orderFor } from '../lib/wishes.ts';

const handle = (way: Way, tricks: string[] = []) => ({ way, message: { reading: { tricks } } }) as unknown as Handled;

test('the receipt counts what was done', () => {
  const lines = toReceipt([handle('done', ['pressure']), handle('approved'), handle('later', ['pressure'])], 90);
  assert.deepEqual(
    lines.map(({ value }) => value),
    ['2', '1', '1', '1', '1 min 30 s', '30 s']
  );
});

test('a receipt without letters does not divide by zero', () => {
  assert.equal(toReceipt([], 0).at(-1)?.value, '0 s');
});

test('times are easy to read', () => {
  assert.equal(sayTime(0.2), '1 s');
  assert.equal(sayTime(59.6), '1 min 0 s');
});

test('a wish becomes an order, a language becomes a translation', () => {
  assert.match(orderFor('shorter'), /shorter/);
  assert.match(orderFor('Amharic'), /^Translate it into Amharic/);
});
