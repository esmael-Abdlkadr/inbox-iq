import { Download } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { buttonStyle } from '@/components/button';
import { Page } from '@/components/page';
import { findDeadlines, findWeeks, type Deadline } from '@/lib/calendar';
import { listMessages } from '@/lib/messages';
import { cn } from '@/lib/utils';

export const metadata: Metadata = { title: 'Dates' };

const DAY = 24 * 60 * 60 * 1000;
const WEEKS = 6;
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const LONG = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const MONTH = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });

export default async function DatesPage() {
  const today = new Date().toISOString().slice(0, 10);
  const deadlines = findDeadlines(await listMessages(), today);
  const byDay = Map.groupBy(deadlines, ({ day }) => day);

  return (
    <Page
      title="Dates"
      text="Every day a letter names, with the words it came from. Spam is left out."
      action={
        deadlines.length > 0 && (
          <a href="/api/calendar" download className={buttonStyle()}>
            <Download aria-hidden />
            Add to my calendar
          </a>
        )
      }
    >
      {deadlines.length === 0 ? (
        <p className="text-lg text-soft">No letter names a day that is still to come.</p>
      ) : (
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-14">
          <ol className="space-y-8">
            {[...byDay].map(([day, items]) => (
              <li key={day}>
                <h2 className="flex items-baseline justify-between gap-4 border-b border-line pb-2 text-2xl">
                  {LONG.format(new Date(day))}
                  <span className="font-sans text-base font-normal text-soft">{daysAway(day, today)}</span>
                </h2>
                <ul>
                  {items.map((item) => (
                    <Entry key={item.id} item={item} />
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <Calendar byDay={byDay} today={today} />
        </div>
      )}
    </Page>
  );
}

function daysAway(day: string, today: string): string {
  const days = Math.round((Date.parse(day) - Date.parse(today)) / DAY);
  if (days === 0) return 'today';
  return days === 1 ? 'tomorrow' : `in ${days} days`;
}

function Entry({ item: { id, wants, sender, value, done } }: { item: Deadline }) {
  return (
    <li>
      <Link href={`/desk?letter=${id}`} className="group block rounded-lg py-3 hover:bg-letter/70 sm:-mx-3 sm:px-3">
        <span className={cn('block text-lg font-medium text-machine-ink group-hover:underline', done && 'line-through')}>
          {wants}
        </span>
        <span className="text-soft">
          {sender} wrote “{value}”{done && ', done'}
        </span>
      </Link>
    </li>
  );
}

function Calendar({ byDay, today }: { byDay: Map<string, Deadline[]>; today: string }) {
  return (
    <table className="hidden w-full table-fixed border-separate border-spacing-1 lg:table">
      <caption className="sr-only">The next {WEEKS} weeks</caption>
      <thead>
        <tr>
          {WEEKDAYS.map((name) => (
            <th key={name} scope="col" className="pb-1 pl-2 text-left font-medium text-soft">
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {findWeeks(today, WEEKS).map((week) => (
          <tr key={week[0]}>
            {week.map((day) => (
              <Day key={day} day={day} today={today} items={byDay.get(day) ?? []} />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Day({ day, today, items }: { day: string; today: string; items: Deadline[] }) {
  const number = Number(day.slice(8));
  const isPast = day < today;
  return (
    <td className={cn('h-28 rounded-lg p-2 align-top', items.length > 0 ? 'bg-letter' : 'bg-letter/35', isPast && 'opacity-45')}>
      <span
        className={cn('inline-block text-[1.0625rem] font-medium tabular-nums', day === today && 'rounded bg-ink px-1.5 text-letter')}
      >
        {number}
        {number === 1 && ` ${MONTH.format(new Date(day))}`}
      </span>
      {items.map(({ id, sender }) => (
        <Link
          key={id}
          href={`/desk?letter=${id}`}
          className="mt-1 block truncate border-b-2 border-machine text-[0.9375rem] leading-snug text-machine-ink hover:bg-machine-wash"
        >
          {sender}
        </Link>
      ))}
    </td>
  );
}
