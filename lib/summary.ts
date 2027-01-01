import type { Message, MessageCategory } from '@/types';

export const CATEGORY_LABELS: Record<MessageCategory, string> = {
  CRM: 'Sales',
  CS: 'Support',
  Spam: 'Spam',
};

export const CATEGORIES = Object.keys(CATEGORY_LABELS) as MessageCategory[];

export const BINS = ['all', 'CRM', 'CS', 'Spam', 'new', 'later', 'done'] as const;
export type Bin = (typeof BINS)[number];

export const BIN_LABELS: Record<Bin, string> = {
  all: 'To clear',
  ...CATEGORY_LABELS,
  new: 'Not read yet',
  later: 'Later',
  done: 'Done',
};

type Placed = Pick<Message, 'category' | 'status' | 'snoozed_until'>;

const isLater = ({ snoozed_until }: Placed, now: number) =>
  snoozed_until !== null && new Date(snoozed_until).getTime() > now;

export function isInBin(message: Placed, bin: Bin, now = Date.now()): boolean {
  if (bin === 'done') return message.status === 'done';
  if (message.status === 'done') return false;
  if (bin === 'later') return isLater(message, now);
  if (isLater(message, now)) return false;
  if (bin === 'all') return true;
  return bin === 'new' ? message.category === null : message.category === bin;
}

export function countBins(messages: Placed[], now = Date.now()): Record<Bin, number> {
  const counts = BINS.map((bin) => [bin, messages.filter((message) => isInBin(message, bin, now)).length]);
  return Object.fromEntries(counts);
}

export const toBin = (name: unknown): Bin => BINS.find((bin) => bin === name) ?? 'all';

const URGENCY_ORDER = { high: 0, medium: 1, low: 3 };

type Ordered = Pick<Message, 'reading' | 'category' | 'created_at'>;

const rank = ({ category, reading }: Ordered) => {
  if (category === 'Spam') return 4;
  return reading ? URGENCY_ORDER[reading.urgency] : 2;
};

export function byUrgency<T extends Ordered>(messages: T[]): T[] {
  return [...messages].sort((a, b) => rank(a) - rank(b) || b.created_at.localeCompare(a.created_at));
}

export function matches(message: Message, words: string): boolean {
  const text = [message.subject, message.body, message.sender_name, message.sender_email, message.chat_name]
    .join(' ')
    .toLowerCase();
  return text.includes(words.trim().toLowerCase());
}

export function timeAgo(date: string, now = Date.now()): string {
  const minutes = Math.max(0, Math.floor((now - new Date(date).getTime()) / 60_000));
  if (minutes < 1) return 'now';
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)} h`;
  return `${Math.floor(minutes / (60 * 24))} d`;
}
