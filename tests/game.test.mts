import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { countRight, dayNumber, pickDaily, shareText } from '../lib/game/daily.ts';
import { isSameCode } from '../lib/guards.ts';

interface Letter {
  trick: boolean;
  subject: string;
}

const readJson = (name: string) => JSON.parse(readFileSync(new URL(`../lib/game/${name}.json`, import.meta.url), 'utf8'));
const letters: Letter[] = readJson('letters');
const answers: Record<string, { trick: boolean }> = readJson('answers');

test('every letter of the game has an answer of the AI', () => {
  assert.deepEqual(
    letters.filter(({ subject }) => !answers[subject]),
    []
  );
});

test('a day has five tricks and five real letters, and no letter twice', () => {
  for (let day = 1; day <= 60; day += 1) {
    const today = pickDaily(letters, day);
    assert.equal(today.filter(({ trick }) => trick).length, 5);
    assert.equal(new Set(today.map(({ subject }) => subject)).size, 10);
  }
});

test('everybody gets the same letters on a day, and others tomorrow', () => {
  assert.deepEqual(pickDaily(letters, 3), pickDaily(letters, 3));
  assert.notDeepEqual(pickDaily(letters, 3), pickDaily(letters, 4));
});

test('the day changes at midnight UTC', () => {
  assert.equal(dayNumber(Date.UTC(2027, 0, 1, 23, 59)), 1);
  assert.equal(dayNumber(Date.UTC(2027, 0, 2)), 2);
});

test('the shared text shows the score without the answers', () => {
  assert.equal(countRight([true, false, true]), 2);
  assert.equal(
    shareText(2, [true, false], [true, true], 'https://x.example/play'),
    'Trick or real? Day 2\nMe 1 of 2, the AI 2 of 2\n🟧⬛\nhttps://x.example/play'
  );
});

test('a code opens the safe in any spelling, a wrong one does not', () => {
  assert.ok(isSameCode(' maple 4821', 'MAPLE-4821'));
  assert.ok(!isSameCode('MAPLE-4822', 'MAPLE-4821'));
  assert.ok(!isSameCode('', 'MAPLE-4821'));
});
