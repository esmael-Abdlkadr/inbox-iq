'use client';

import { Code } from '@/components/code';
import { timeAgo } from '@/lib/summary';
import { cn } from '@/lib/utils';
import type { Message } from '@/types';
import { SourceIcon } from './letter';

const BELT =
  'max-2xl:scrollbar-none max-2xl:snap-x max-2xl:auto-cols-[minmax(15rem,1fr)] max-2xl:grid-flow-col max-2xl:overflow-x-auto';

interface Props {
  messages: Message[];
  currentId?: string;
  readingId?: string | null;
  onOpen: (id: string) => void;
  isBelt?: boolean;
}

export function Queue({ messages, currentId, readingId, onOpen, isBelt = false }: Props) {
  return (
    <ul className={cn('grid gap-1.5', isBelt && BELT)}>
      {messages.map((message) => (
        <li key={message.id} className="min-w-0 animate-land snap-start">
          <QueueItem
            message={message}
            isCurrent={message.id === currentId}
            isBeingRead={message.id === readingId}
            onOpen={() => onOpen(message.id)}
          />
        </li>
      ))}
    </ul>
  );
}

interface ItemProps {
  message: Message;
  isCurrent: boolean;
  isBeingRead: boolean;
  onOpen: () => void;
}

function QueueItem({ message, isCurrent, isBeingRead, onOpen }: ItemProps) {
  const { id, category, reading, status } = message;
  const isUrgent = status === 'open' && category !== 'Spam' && reading?.urgency === 'high';
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-current={isCurrent ? 'true' : undefined}
      className={cn(
        '@container relative block w-full overflow-hidden rounded-lg px-3.5 py-3 text-left transition-colors',
        isCurrent ? 'bg-letter lg:ring-2 lg:ring-ink lg:ring-inset' : 'bg-letter/60 hover:bg-letter'
      )}
    >
      {isBeingRead && <span aria-hidden className="absolute inset-y-0 left-0 w-0.5 animate-scan bg-machine" />}
      <span className="flex items-center justify-between gap-3 text-[0.9375rem] text-soft">
        <span className="flex min-w-0 items-center gap-2">
          <SourceIcon source={message.source} />
          <span className="truncate">{message.sender_name}</span>
        </span>
        <span className="shrink-0">{timeAgo(message.created_at)}</span>
      </span>
      <span className="mt-1 line-clamp-2 leading-snug font-medium">{message.subject}</span>
      <span className="mt-1 flex items-center justify-between gap-3 text-[0.9375rem]">
        {reading && !isBeingRead ? (
          <span className="truncate text-machine-ink">{reading.wants}</span>
        ) : (
          <span className="text-soft">{isBeingRead ? 'Reading' : 'Not read yet'}</span>
        )}
        {isUrgent && <span className="rounded bg-ink px-1.5 text-sm font-medium text-letter">Today</span>}
      </span>
      {category && !isBeingRead && (
        <Code key={message.processed_at} id={id} category={category} className="mt-2 h-3" />
      )}
    </button>
  );
}
