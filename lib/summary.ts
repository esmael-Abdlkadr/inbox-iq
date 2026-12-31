import type { Message, MessageCategory } from '@/types';

export const CATEGORY_LABELS: Record<MessageCategory, string> = {
  CRM: 'Sales',
  CS: 'Support',
  Spam: 'Spam',
};

export const CATEGORIES = Object.keys(CATEGORY_LABELS) as MessageCategory[];

export interface Count {
  name: string;
  count: number;
}

export function countCategories(messages: Pick<Message, 'category'>[]): Record<MessageCategory, number> {
  const counts = { CRM: 0, CS: 0, Spam: 0 };
  for (const { category } of messages) if (category) counts[category] += 1;
  return counts;
}

export function needsAttention<T extends Pick<Message, 'category' | 'entities'>>(messages: T[]): T[] {
  return messages.filter(({ category, entities }) => category !== 'Spam' && entities?.urgency === 'high');
}

export function countNames(names: string[]): Count[] {
  const counts = new Map<string, number>();
  for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1);
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function matches(message: Message, words: string): boolean {
  const text = [message.subject, message.body, message.sender_name, message.sender_email, message.chat_name]
    .join(' ')
    .toLowerCase();
  return text.includes(words.trim().toLowerCase());
}

export function timeAgo(date: string, now = Date.now()): string {
  const minutes = Math.max(0, Math.floor((now - new Date(date).getTime()) / 60_000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)} h ago`;
  return `${Math.floor(minutes / (60 * 24))} d ago`;
}
