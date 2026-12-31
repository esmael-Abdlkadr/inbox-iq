import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseGmailMessage } from '../lib/gmail/parse.ts';

const encode = (text: string) => ({ data: Buffer.from(text).toString('base64url') });
const headers = [
  { name: 'From', value: '"Ada Hill" <ada@shop.example>' },
  { name: 'Subject', value: 'Order 12' },
];

test('reads sender, subject and plain text', () => {
  const message = parseGmailMessage({
    id: 'm1',
    internalDate: '1767225600000',
    payload: { mimeType: 'text/plain', headers, body: encode('Where is my order? ñ') },
  });
  assert.equal(message?.sender_name, 'Ada Hill');
  assert.equal(message?.sender_email, 'ada@shop.example');
  assert.equal(message?.body, 'Where is my order? ñ');
  assert.equal(message?.created_at, '2026-01-01T00:00:00.000Z');
});

test('finds text inside nested parts', () => {
  const inner = { mimeType: 'multipart/alternative', parts: [{ mimeType: 'text/plain', body: encode('Inside') }] };
  const message = parseGmailMessage({ id: 'm2', payload: { mimeType: 'multipart/mixed', headers, parts: [inner] } });
  assert.equal(message?.body, 'Inside');
});

test('turns an HTML message into text without styles', () => {
  const html = '<style>p{color:red}</style><p>Hello <b>there</b></p>';
  const message = parseGmailMessage({ id: 'm3', payload: { mimeType: 'text/html', headers, body: encode(html) } });
  assert.equal(message?.body, 'Hello there');
});

test('ignores a message without content', () => {
  assert.equal(parseGmailMessage({ id: 'm4' }), null);
});
