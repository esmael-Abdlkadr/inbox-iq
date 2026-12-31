import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decryptSession, encryptSession } from '../lib/telegram/encryption.ts';

test('a saved session opens again for the same person', () => {
  const stored = encryptSession('session', 'user-1', 'secret');
  assert.ok(!stored.includes('session'));
  assert.equal(decryptSession(stored, 'user-1', 'secret'), 'session');
});

test('a saved session does not open for another person or secret', () => {
  const stored = encryptSession('session', 'user-1', 'secret');
  assert.throws(() => decryptSession(stored, 'user-2', 'secret'));
  assert.throws(() => decryptSession(stored, 'user-1', 'other'));
});
