import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CategoryBadge } from '@/components/category-badge';
import { DeleteButton, SortButton } from '@/components/message-actions';
import { SourceIcon } from '@/components/message-list';
import { ReplyForm } from '@/components/reply-form';
import { findTelegramConnection } from '@/lib/connections';
import { findMessage } from '@/lib/messages';
import { timeAgo } from '@/lib/summary';
import type { Message } from '@/types';

export const metadata: Metadata = { title: 'Message' };

const URGENCY = { low: 'Low', medium: 'Normal', high: 'High' };

export default async function MessagePage({ params }: PageProps<'/emails/[id]'>) {
  const message = await findMessage((await params).id);
  if (!message) notFound();
  const canReply = message.telegram_msg_id && (await findTelegramConnection(message.user_id));

  return (
    <>
      <Link href="/emails" className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden />
        All messages
      </Link>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
        <article className="rounded-xl border bg-card p-5 sm:p-7">
          <h1 className="text-xl font-semibold">{message.subject}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 border-b pb-5 text-sm text-muted-foreground">
            <SourceIcon source={message.source} />
            <span className="font-medium text-foreground">{message.sender_name}</span>
            {message.sender_email !== message.sender_name && <span className="break-all">{message.sender_email}</span>}
            <span>{timeAgo(message.created_at)}</span>
          </p>
          <p className="pt-5 leading-relaxed break-words whitespace-pre-wrap">{message.body}</p>
          {canReply && <ReplyForm id={message.id} />}
        </article>

        <aside className="space-y-5 rounded-xl border bg-card p-5">
          {message.category ? (
            <Result message={message} />
          ) : (
            <p className="text-sm text-muted-foreground">
              The AI has not read this message yet. It will choose a category and write down who, what and when.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <SortButton id={message.id} sorted={message.category !== null} />
            <DeleteButton id={message.id} />
          </div>
        </aside>
      </div>
    </>
  );
}

function Result({ message: { category, confidence, reasoning, entities } }: { message: Message }) {
  return (
    <>
      <div>
        <div className="flex items-center justify-between">
          <CategoryBadge category={category} />
          <span className="text-xs text-muted-foreground" title="The AI's own rating of its answer">
            AI is {Math.round((confidence ?? 0) * 100)}% sure
          </span>
        </div>
        <p className="mt-3 text-sm leading-relaxed">{reasoning}</p>
      </div>
      {entities && (
        <dl className="space-y-4 border-t pt-4 text-sm">
          <Fact name="They want" values={[entities.intent]} />
          <Fact name="Urgency" values={[URGENCY[entities.urgency]]} />
          <Fact name="To do" values={entities.action_items} />
          <Fact
            name="People"
            values={entities.contacts.map(({ name, role, phone }) => [name, role, phone].filter(Boolean).join(', '))}
          />
          <Fact
            name="Companies"
            values={entities.companies.map(({ name, industry }) => [name, industry].filter(Boolean).join(', '))}
          />
          <Fact name="Dates" values={entities.key_dates} />
          <Fact name="Amounts" values={entities.monetary_values} />
        </dl>
      )}
    </>
  );
}

function Fact({ name, values }: { name: string; values: string[] }) {
  const shown = values.filter(Boolean);
  if (shown.length === 0) return null;
  return (
    <div>
      <dt className="text-muted-foreground">{name}</dt>
      {shown.map((value, index) => (
        <dd key={index} className="mt-0.5 font-medium break-words">
          {value}
        </dd>
      ))}
    </div>
  );
}
