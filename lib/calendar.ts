import type { Message } from '@/types';
import { isProven } from './proof.ts';

export interface Deadline {
  id: string;
  day: string;
  value: string;
  wants: string;
  sender: string;
  done: boolean;
}

const DAY = 24 * 60 * 60 * 1000;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

export function findDeadlines(messages: Message[], today: string): Deadline[] {
  return messages
    .filter(({ category }) => category !== 'Spam')
    .flatMap(({ id, body, subject, reading, sender_name, status }) =>
      (reading?.facts ?? [])
        .filter((fact) => fact.kind === 'date' && ISO_DAY.test(fact.day) && fact.day >= today)
        .filter((fact) => isProven(`${subject}\n${body}`, fact))
        .map((fact) => ({
          id,
          day: fact.day,
          value: fact.value,
          wants: reading!.wants,
          sender: sender_name,
          done: status === 'done',
        }))
    )
    .filter((item, index, all) => all.findIndex(({ id, day }) => id === item.id && day === item.day) === index)
    .sort((a, b) => a.day.localeCompare(b.day));
}

export function findWeeks(today: string, count: number): string[][] {
  const weekday = (new Date(today).getUTCDay() + 6) % 7;
  const monday = Date.parse(today) - weekday * DAY;
  const dayAt = (index: number) => new Date(monday + index * DAY).toISOString().slice(0, 10);
  return Array.from({ length: count }, (_, week) => Array.from({ length: 7 }, (_, day) => dayAt(week * 7 + day)));
}

const plain = (text: string) => text.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, ' ');
const compact = (day: string) => day.replaceAll('-', '');
const dayAfter = (day: string) => new Date(Date.parse(day) + DAY).toISOString().slice(0, 10);

export function toCalendarFile(deadlines: Deadline[], stamp: Date): string {
  const time = `${stamp.toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`;
  const events = deadlines.flatMap(({ id, day, sender, wants }) => [
    'BEGIN:VEVENT',
    `UID:${id}-${compact(day)}@inbox-iq`,
    `DTSTAMP:${time}`,
    `DTSTART;VALUE=DATE:${compact(day)}`,
    `DTEND;VALUE=DATE:${compact(dayAfter(day))}`,
    `SUMMARY:${plain(`${sender}: ${wants}`)}`,
    'END:VEVENT',
  ]);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Inbox IQ//EN', ...events, 'END:VCALENDAR', ''].join('\r\n');
}
