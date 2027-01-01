import type { Metadata } from 'next';
import Link from 'next/link';
import { Page } from '@/components/page';
import { listMessages } from '@/lib/messages';
import { findPeople, type Person } from '@/lib/people';
import { CATEGORY_LABELS, timeAgo } from '@/lib/summary';

export const metadata: Metadata = { title: 'People' };

export default async function PeoplePage() {
  const people = findPeople(await listMessages());
  const waiting = people.filter((person) => person.waiting > 0).length;

  return (
    <Page
      title="People"
      text={
        people.length > 0
          ? `${waiting} of ${people.length} people wait for an answer. The details come from their own letters.`
          : undefined
      }
    >
      {people.length === 0 ? (
        <p className="text-lg text-soft">People appear here when their first letter arrives.</p>
      ) : (
        <ul className="border-t border-line">
          {people.map((person) => (
            <Row key={person.address} person={person} />
          ))}
        </ul>
      )}
    </Page>
  );
}

function Row({ person: { name, address, company, contacts, category, waiting, messages } }: { person: Person }) {
  return (
    <li className="grid gap-x-8 gap-y-2 border-b border-line py-5 md:grid-cols-[1fr_1.2fr] xl:grid-cols-[1fr_0.9fr_1.6fr_6rem]">
      <div className="min-w-0">
        <h2 className="text-xl">{name}</h2>
        <p className="truncate text-soft">{address}</p>
      </div>
      <div className="min-w-0">
        {company && <p className="text-machine-ink">{company}</p>}
        {contacts.map((contact) => (
          <p key={contact} className="break-words text-machine-ink">
            {contact}
          </p>
        ))}
      </div>
      <ul className="min-w-0 space-y-1 md:max-xl:col-span-2">
        {messages.map(({ id, subject, reading, created_at }) => (
          <li key={id}>
            <Link href={`/desk?letter=${id}`} className="font-medium underline decoration-line underline-offset-4 hover:decoration-ink">
              {subject}
            </Link>
            <span className="text-soft">
              {reading && ` ${reading.wants}.`} {timeAgo(created_at)}
            </span>
          </li>
        ))}
      </ul>
      <p className="text-soft xl:text-right">
        {category ? CATEGORY_LABELS[category] : 'Not read yet'}
        {waiting > 0 && <span className="block font-medium text-ink">Waiting</span>}
      </p>
    </li>
  );
}
