import type { Metadata } from 'next';
import { Bars } from '@/components/bars';
import { PageTitle } from '@/components/page-title';
import { listMessages } from '@/lib/messages';
import { CATEGORIES, CATEGORY_LABELS, countCategories, countNames } from '@/lib/summary';

export const metadata: Metadata = { title: 'Analytics' };

const URGENCY = { high: 'High', medium: 'Normal', low: 'Low' };

export default async function AnalyticsPage() {
  const messages = await listMessages();
  const sorted = messages.filter((message) => message.category);
  const real = sorted.filter((message) => message.category !== 'Spam');
  const counts = countCategories(messages);
  const empty = 'Nothing to count yet.';

  return (
    <>
      <PageTitle title="Analytics">
        <p className="text-sm text-muted-foreground">
          {sorted.length} of {messages.length} messages sorted
        </p>
      </PageTitle>
      <div className="grid gap-5 md:grid-cols-2">
        <Bars
          title="Category"
          counts={CATEGORIES.map((category) => ({ name: CATEGORY_LABELS[category], count: counts[category] }))}
          empty={empty}
        />
        <Bars
          title="Urgency, without spam"
          counts={Object.entries(URGENCY).map(([key, name]) => ({
            name,
            count: real.filter((message) => message.entities?.urgency === key).length,
          }))}
          empty={empty}
        />
        <Bars
          title="Where messages come from"
          counts={countNames(messages.map(({ source }) => (source === 'telegram' ? 'Telegram' : 'Email')))}
          empty={empty}
        />
        <Bars
          title="Companies"
          counts={countNames(real.flatMap(({ entities }) => entities?.companies.map(({ name }) => name) ?? [])).slice(0, 6)}
          empty={empty}
        />
      </div>
    </>
  );
}
