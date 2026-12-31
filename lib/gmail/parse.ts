import type { IncomingMessage } from '@/types';

export interface GmailPart {
  mimeType?: string | null;
  headers?: { name?: string | null; value?: string | null }[] | null;
  body?: { data?: string | null } | null;
  parts?: GmailPart[] | null;
}

export interface GmailMessage {
  id?: string | null;
  internalDate?: string | null;
  payload?: GmailPart | null;
}

const MAX_BODY = 10_000;

function decode(data: string): string {
  return Buffer.from(data, 'base64url').toString('utf-8');
}

function findText(part: GmailPart, mimeType: string): string {
  if (part.mimeType === mimeType && part.body?.data) return decode(part.body.data);
  for (const child of part.parts ?? []) {
    const text = findText(child, mimeType);
    if (text) return text;
  }
  return '';
}

function withoutTags(html: string): string {
  return html
    .replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseGmailMessage({ id, internalDate, payload }: GmailMessage): IncomingMessage | null {
  if (!id || !payload) return null;
  const header = (name: string) =>
    payload.headers?.find((item) => item.name?.toLowerCase() === name)?.value ?? '';

  const from = header('from');
  const named = from.match(/^(.*?)\s*<(.+?)>$/);
  const address = named ? named[2] : from;

  return {
    source: 'email',
    gmail_id: id,
    sender_email: address.slice(0, 320),
    sender_name: (named?.[1].replace(/"/g, '').trim() || address).slice(0, 200),
    subject: header('subject').slice(0, 500) || '(no subject)',
    body: (findText(payload, 'text/plain') || withoutTags(findText(payload, 'text/html'))).slice(0, MAX_BODY),
    created_at: new Date(Number(internalDate ?? Date.now())).toISOString(),
  };
}
