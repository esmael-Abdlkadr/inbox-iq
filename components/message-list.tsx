import { Mail, Send } from 'lucide-react';
import Link from 'next/link';
import { CategoryBadge } from '@/components/category-badge';
import { timeAgo } from '@/lib/summary';
import type { Message } from '@/types';

export function MessageList({ messages, empty }: { messages: Message[]; empty: string }) {
  if (messages.length === 0) {
    return <p className="rounded-xl border bg-card px-5 py-10 text-center text-muted-foreground">{empty}</p>;
  }
  return (
    <ul className="divide-y overflow-hidden rounded-xl border bg-card">
      {messages.map((message) => (
        <li key={message.id}>
          <Link
            href={`/emails/${message.id}`}
            className="grid gap-1 px-4 py-3.5 transition-colors hover:bg-accent/60 focus-visible:bg-accent sm:grid-cols-[11rem_1fr_auto] sm:items-center sm:gap-4 sm:px-5"
          >
            <span className="flex items-center gap-2 text-sm text-muted-foreground sm:text-foreground">
              <SourceIcon source={message.source} />
              <span className="truncate">{message.sender_name || message.sender_email}</span>
              <span className="ml-auto text-xs text-muted-foreground sm:hidden">{timeAgo(message.created_at)}</span>
            </span>
            <span className="min-w-0">
              <span className="block truncate font-medium">{message.subject}</span>
              <span className="block truncate text-sm text-muted-foreground">
                {message.entities?.intent || message.body}
              </span>
            </span>
            <span className="flex items-center gap-2 pt-1 sm:justify-end sm:pt-0">
              {message.entities?.urgency === 'high' && message.category !== 'Spam' && (
                <span className="text-xs font-medium text-destructive">Urgent</span>
              )}
              <CategoryBadge category={message.category} />
              <span className="hidden w-16 text-right text-xs text-muted-foreground sm:block">
                {timeAgo(message.created_at)}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function SourceIcon({ source }: Pick<Message, 'source'>) {
  const Icon = source === 'telegram' ? Send : Mail;
  return (
    <Icon
      className="size-4 shrink-0 text-muted-foreground"
      aria-label={source === 'telegram' ? 'Telegram' : 'Email'}
    />
  );
}
