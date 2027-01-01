import type { FactKind, TrickKind, Urgency } from '@/types';

export const FACT_LABELS: Record<FactKind, string> = {
  person: 'Who',
  company: 'Company',
  date: 'When',
  amount: 'Amount',
  contact: 'Contact',
  number: 'Number',
};

export const FACT_ORDER = Object.keys(FACT_LABELS) as FactKind[];

export const TRICK_WORDS: Record<TrickKind, string> = {
  prize: 'promises a prize nobody asked for',
  bank: 'asks for bank details, a password or money',
  pressure: 'pushes you to hurry',
  pretend: 'pretends to be someone else',
  orders: 'tries to give orders to the AI, and the orders were ignored',
};

export const URGENCY_LABELS: Record<Urgency, string> = {
  high: 'Today',
  medium: 'This week',
  low: 'No hurry',
};

export function joinWords(words: string[]): string {
  return words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}
