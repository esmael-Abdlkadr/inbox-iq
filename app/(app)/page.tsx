import Link from 'next/link';
import { MessageList } from '@/components/message-list';
import { PageTitle } from '@/components/page-title';
import { Button } from '@/components/ui/button';
import { listMessages } from '@/lib/messages';
import { CATEGORIES, CATEGORY_LABELS, countCategories, needsAttention } from '@/lib/summary';

export default async function OverviewPage() {
  const messages = await listMessages();
  const counts = countCategories(messages);
  const urgent = needsAttention(messages);
  const waiting = messages.filter((message) => !message.category);

  return (
    <>
      <PageTitle title="Overview">
        <Button asChild>
          <Link href="/new">Sort a message</Link>
        </Button>
      </PageTitle>

      <dl className="mb-9 grid grid-cols-2 divide-border overflow-hidden rounded-xl border bg-card sm:grid-cols-4 sm:divide-x">
        {CATEGORIES.map((category) => (
          <CountLink key={category} label={CATEGORY_LABELS[category]} count={counts[category]} show={category} />
        ))}
        <CountLink label="Not sorted" count={waiting.length} show="none" />
      </dl>

      <section className="mb-9">
        <h2 className="mb-3 font-semibold">Needs an answer today</h2>
        <MessageList messages={urgent} empty="Nothing urgent right now." />
      </section>

      {waiting.length > 0 && (
        <section>
          <h2 className="mb-3 font-semibold">Not sorted yet</h2>
          <MessageList messages={waiting} empty="" />
        </section>
      )}
    </>
  );
}

function CountLink({ label, count, show }: { label: string; count: number; show: string }) {
  return (
    <Link href={`/emails?show=${show}`} className="px-5 py-4 transition-colors hover:bg-accent/60">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-3xl font-semibold tabular-nums">{count}</dd>
    </Link>
  );
}
