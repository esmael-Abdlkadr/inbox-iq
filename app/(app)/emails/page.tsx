import type { Metadata } from 'next';
import Link from 'next/link';
import { MessageList } from '@/components/message-list';
import { PageTitle } from '@/components/page-title';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { listMessages } from '@/lib/messages';
import { CATEGORIES, CATEGORY_LABELS, matches } from '@/lib/summary';
import { cn } from '@/lib/utils';

export const metadata: Metadata = { title: 'Messages' };

const FILTERS = [
  { label: 'All', show: 'all' },
  ...CATEGORIES.map((category) => ({ label: CATEGORY_LABELS[category], show: category as string })),
  { label: 'Not sorted', show: 'none' },
];

export default async function MessagesPage({ searchParams }: PageProps<'/emails'>) {
  const params = await searchParams;
  const show = String(params.show ?? 'all');
  const words = String(params.q ?? '');
  const messages = (await listMessages()).filter(
    (message) => (show === 'all' || (message.category ?? 'none') === show) && matches(message, words)
  );

  return (
    <>
      <PageTitle title="Messages">
        <Button asChild>
          <Link href="/new">Sort a message</Link>
        </Button>
      </PageTitle>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <nav className="flex gap-1 overflow-x-auto" aria-label="Filter">
          {FILTERS.map((filter) => (
            <Link
              key={filter.show}
              href={{ pathname: '/emails', query: { show: filter.show, ...(words && { q: words }) } }}
              aria-current={filter.show === show ? 'true' : undefined}
              className={cn(
                'rounded-lg px-3 py-1.5 text-sm whitespace-nowrap',
                filter.show === show ? 'bg-foreground text-white' : 'text-muted-foreground hover:bg-accent'
              )}
            >
              {filter.label}
            </Link>
          ))}
        </nav>
        <form className="sm:w-64">
          <input type="hidden" name="show" value={show} />
          <Input type="search" name="q" defaultValue={words} placeholder="Search" aria-label="Search messages" className="bg-card" />
        </form>
      </div>

      <MessageList messages={messages} empty="No messages match this." />
    </>
  );
}
