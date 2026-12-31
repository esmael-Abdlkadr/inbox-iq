import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto';

const ALGORITHM = 'aes-256-gcm';

function keyFor(userId: string, secret: string): Buffer {
  return Buffer.from(hkdfSync('sha256', secret, userId, 'telegram-session', 32));
}

export function encryptSession(session: string, userId: string, secret: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGORITHM, keyFor(userId, secret), iv);
  const encrypted = Buffer.concat([cipher.update(session, 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString('base64url')).join('.');
}

export function decryptSession(stored: string, userId: string, secret: string): string {
  const [iv, tag, encrypted] = stored.split('.').map((part) => Buffer.from(part, 'base64url'));
  if (!iv || !tag || !encrypted) throw new Error('The saved Telegram session is not valid');
  const decipher = createDecipheriv(ALGORITHM, keyFor(userId, secret), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
}
