import type { Fact, Message, MessageCategory } from '@/types';
import { isProven } from './proof.ts';

export interface Person {
  name: string;
  address: string;
  company: string;
  contacts: string[];
  category: MessageCategory | null;
  waiting: number;
  messages: Message[];
}

const values = (messages: Message[], kind: Fact['kind']) => [
  ...new Set(
    messages.flatMap(({ body, reading }) =>
      (reading?.facts ?? []).filter((fact) => fact.kind === kind && isProven(body, fact)).map(({ value }) => value)
    )
  ),
];

export function findPeople(messages: Message[]): Person[] {
  const bySender = Map.groupBy(
    messages.filter(({ category }) => category !== 'Spam'),
    ({ sender_email }) => sender_email.toLowerCase()
  );
  return [...bySender.values()]
    .map((own) => ({
      name: own[0].sender_name || own[0].sender_email,
      address: own[0].sender_email,
      company: values(own, 'company')[0] ?? '',
      contacts: values(own, 'contact'),
      category: own[0].category,
      waiting: own.filter(({ status }) => status === 'open').length,
      messages: own,
    }))
    .sort((a, b) => b.waiting - a.waiting || a.name.localeCompare(b.name));
}
