import assert from 'node:assert/strict';
import { test } from 'node:test';
import { safePath } from '../lib/safe-path.ts';
import { countCategories, countNames, needsAttention, timeAgo } from '../lib/summary.ts';
import type { Entities, MessageCategory } from '../types/index.ts';

const message = (category: MessageCategory | null, urgency: Entities['urgency']) => ({
  category,
  entities: { urgency } as Entities,
});

test('counts each category and leaves out unsorted messages', () => {
  const counts = countCategories([message('CRM', 'low'), message('CRM', 'low'), message(null, 'low')]);
  assert.deepEqual(counts, { CRM: 2, CS: 0, Spam: 0 });
});

test('urgent spam does not need attention', () => {
  const urgent = message('CS', 'high');
  assert.deepEqual(needsAttention([urgent, message('Spam', 'high'), message('CRM', 'low')]), [urgent]);
});

test('counts names, most frequent first', () => {
  assert.deepEqual(countNames(['b', 'a', 'b']), [
    { name: 'b', count: 2 },
    { name: 'a', count: 1 },
  ]);
});

test('writes the age of a message', () => {
  const now = Date.parse('2027-01-02T12:00:00Z');
  assert.equal(timeAgo('2027-01-02T11:59:50Z', now), 'just now');
  assert.equal(timeAgo('2027-01-02T09:00:00Z', now), '3 h ago');
  assert.equal(timeAgo('2026-12-31T12:00:00Z', now), '2 d ago');
});

test('only allows paths on this site after sign-in', () => {
  assert.equal(safePath('/emails'), '/emails');
  for (const path of [null, '//evil.example', '/\\evil.example', 'https://evil.example']) {
    assert.equal(safePath(path), '/');
  }
});
