import assert from 'node:assert/strict';
import { test } from 'node:test';
import { safePath } from '../lib/safe-path.ts';
import { byUrgency, countBins, isInBin, timeAgo, toBin } from '../lib/summary.ts';
import type { Message, MessageCategory, Reading } from '../types/index.ts';

const NOW = Date.parse('2027-01-02T12:00:00Z');

const message = (category: MessageCategory | null, urgency: Reading['urgency'] = 'low', more: Partial<Message> = {}) =>
  ({
    category,
    reading: category && { urgency },
    status: 'open',
    snoozed_until: null,
    created_at: '2027-01-02T10:00:00Z',
    ...more,
  }) as Message;

test('counts the open letters of each group', () => {
  const counts = countBins([message('CRM'), message('CRM'), message(null), message('CS', 'low', { status: 'done' })], NOW);
  assert.deepEqual(counts, { all: 3, CRM: 2, CS: 0, Spam: 0, new: 1, later: 0, done: 1 });
});

test('a letter for later comes back by itself', () => {
  const later = message('CRM', 'low', { snoozed_until: '2027-01-03T08:00:00Z' });
  assert.equal(isInBin(later, 'later', NOW), true);
  assert.equal(isInBin(later, 'all', NOW), false);
  assert.equal(isInBin(later, 'CRM', Date.parse('2027-01-03T09:00:00Z')), true);
});

test('urgent letters come first and spam comes last', () => {
  const [spam, calm, fresh, urgent] = [message('Spam', 'high'), message('CRM'), message(null), message('CS', 'high')];
  assert.deepEqual(byUrgency([spam, calm, fresh, urgent]), [urgent, fresh, calm, spam]);
});

test('an unknown group name opens the whole desk', () => {
  assert.equal(toBin('CS'), 'CS');
  assert.equal(toBin('nonsense'), 'all');
});

test('writes the age of a letter', () => {
  assert.equal(timeAgo('2027-01-02T11:59:50Z', NOW), 'now');
  assert.equal(timeAgo('2027-01-02T09:00:00Z', NOW), '3 h');
  assert.equal(timeAgo('2026-12-31T12:00:00Z', NOW), '2 d');
});

test('only allows paths on this site after sign-in', () => {
  assert.equal(safePath('/people'), '/people');
  for (const path of [null, '//evil.example', '/\\evil.example', 'https://evil.example']) {
    assert.equal(safePath(path), '/desk');
  }
});
