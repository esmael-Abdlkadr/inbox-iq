import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findDeadlines, findWeeks, toCalendarFile } from '../lib/calendar.ts';
import { findDay } from '../lib/days.ts';
import { emptyDates, fillDates } from '../lib/demo/dates.ts';
import { findPeople } from '../lib/people.ts';
import type { Message } from '../types/index.ts';

const FRIDAY = Date.parse('2027-01-01T10:00:00Z');

const letter = (day: string, more: Partial<Message> = {}) =>
  ({
    id: 'a1',
    sender_name: 'Ada, Hill',
    sender_email: 'ada@shop.example',
    subject: 'Order',
    body: 'Please send it by 9 January.',
    category: 'CRM',
    status: 'open',
    reading: {
      wants: 'Get the order',
      facts: [{ kind: 'date', value: '9 January', quote: '9 January', day }],
    },
    ...more,
  }) as Message;

test('keeps only proven days that are still to come, without spam', () => {
  const found = findDeadlines(
    [letter('2027-01-09'), letter('2026-12-09'), letter('2027-01-09', { category: 'Spam' }), letter('2027-01-09', { body: 'Hi' })],
    '2027-01-01'
  );
  assert.deepEqual(found.map(({ day, sender }) => [day, sender]), [['2027-01-09', 'Ada, Hill']]);
});

test('writes a calendar file for a whole day', () => {
  const file = toCalendarFile(findDeadlines([letter('2027-01-31')], '2027-01-01'), new Date(FRIDAY));
  assert.match(file, /DTSTAMP:20270101T100000Z\r\n/);
  assert.match(file, /DTSTART;VALUE=DATE:20270131\r\nDTEND;VALUE=DATE:20270201\r\n/);
  assert.match(file, /SUMMARY:Ada\\, Hill: Get the order\r\n/);
});

test('weeks start on Monday', () => {
  const weeks = findWeeks('2027-01-01', 2);
  assert.equal(weeks[0][0], '2026-12-28');
  assert.equal(weeks[1][6], '2027-01-10');
});

test('the made-up letters always have fresh dates', () => {
  const source = 'Before {day+8} or on Monday';
  const asked = { reading: { facts: [
    { day: '2027-01-09', quote: '9 January' },
    { day: '2027-01-04', quote: 'on Monday' },
  ] }, text: 'Answer before 9 January' };
  const kept = emptyDates(asked, source, FRIDAY);
  assert.equal(kept.text, 'Answer before {day+8}');
  assert.deepEqual(kept.reading.facts.map(({ day }) => day), ['{iso+8}', '{next1}']);

  const later = fillDates(kept, Date.parse('2027-02-01T10:00:00Z'));
  assert.equal(later.text, 'Answer before 9 February');
  assert.deepEqual(later.reading.facts.map(({ day }) => day), ['2027-02-09', '2027-02-08']);
});

test('groups letters by sender and leaves out spam', () => {
  const people = findPeople([letter('2027-01-09'), letter('', { id: 'a2', status: 'done' }), letter('', { category: 'Spam' })]);
  assert.equal(people.length, 1);
  assert.equal(people[0].messages.length, 2);
  assert.equal(people[0].waiting, 1);
});

test('finds a written day when the AI leaves it out', () => {
  assert.equal(findDay('before 13 January', FRIDAY), '2027-01-13');
  assert.equal(findDay('March 3', FRIDAY), '2027-03-03');
  assert.equal(findDay('on 24 December', FRIDAY), '2026-12-24');
  assert.equal(findDay('31 February', FRIDAY), '');
  assert.equal(findDay('tonight', FRIDAY), '');
});
