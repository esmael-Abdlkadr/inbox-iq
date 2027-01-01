'use client';

import { Mail, Send, TriangleAlert } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Code } from '@/components/code';
import { cutIntoPieces, findMarks, type Mark } from '@/lib/proof';
import { CATEGORY_LABELS, timeAgo } from '@/lib/summary';
import { cn } from '@/lib/utils';
import { joinWords, TRICK_WORDS } from '@/lib/words';
import type { Message, Reading } from '@/types';

interface Props {
  message: Message;
  reading?: boolean;
  activeFact: number | null;
  onPickFact: (index: number | null) => void;
  className?: string;
}

export function Letter({ message, reading = false, activeFact, onPickFact, className }: Props) {
  const active = useRef<HTMLElement>(null);
  const tricks = [...new Set(message.reading?.tricks.map(({ kind }) => TRICK_WORDS[kind]))];

  useEffect(() => {
    active.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [activeFact]);

  const marked = (text: string) => (
    <MarkedText
      text={text}
      reading={reading ? null : message.reading}
      activeFact={activeFact}
      onPickFact={onPickFact}
      activeRef={active}
    />
  );

  return (
    <article className={cn('@container relative flex flex-col overflow-hidden rounded-xl bg-letter', className)}>
      {reading && (
        <span aria-hidden className="absolute inset-y-0 left-0 z-10 w-0.5 animate-scan bg-machine motion-reduce:hidden" />
      )}
      <div className="flex-1 px-5 pt-6 pb-8 sm:px-9 sm:pt-8">
        <header className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <p className="text-lg font-semibold">{message.sender_name}</p>
          <p className="flex items-center gap-2 text-soft">
            <SourceIcon source={message.source} />
            {timeAgo(message.created_at)}
          </p>
          <p className="w-full break-all text-soft">{message.sender_email}</p>
        </header>
        <h1 className="mb-5 text-[1.75rem] leading-tight sm:text-4xl">{marked(message.subject)}</h1>
        {tricks.length > 0 && !reading && (
          <p className="mb-6 flex max-w-[68ch] items-start gap-3 rounded-lg bg-machine px-4 py-3 text-[1.0625rem] leading-snug font-medium">
            <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
            <span>A trick is inside: this letter {joinWords(tricks)}.</span>
          </p>
        )}
        <div className="max-w-[62ch] text-lg leading-[1.65] break-words whitespace-pre-wrap">{marked(message.body)}</div>
      </div>
      <footer className="flex h-14 shrink-0 items-center justify-between gap-4 border-t border-hair px-5 text-machine-ink sm:px-9">
        {message.category && !reading ? (
          <>
            <Code key={message.processed_at} id={message.id} category={message.category} className="h-5" />
            <span className="font-medium">{CATEGORY_LABELS[message.category]}</span>
          </>
        ) : (
          <span className="text-soft">{reading ? 'Reading the letter' : 'Not read yet, so no code is printed here'}</span>
        )}
      </footer>
    </article>
  );
}

interface MarkedTextProps extends Pick<Props, 'activeFact' | 'onPickFact'> {
  text: string;
  reading: Reading | null;
  activeRef: React.RefObject<HTMLElement | null>;
}

function MarkedText({ text, reading, activeFact, onPickFact, activeRef }: MarkedTextProps) {
  if (!reading) return text;
  return cutIntoPieces(text, findMarks(text, reading)).map(({ text: words, mark }, index) => {
    if (!mark) return words;
    if (mark.kind === 'trick') {
      return (
        <mark key={index} className="animate-print bg-machine box-decoration-clone px-0.5 text-ink">
          {words}
        </mark>
      );
    }
    const isActive = mark.index === activeFact;
    return (
      <FactMark key={index} mark={mark} isActive={isActive} onPick={onPickFact} activeRef={activeRef}>
        {words}
      </FactMark>
    );
  });
}

interface FactMarkProps {
  mark: Mark;
  isActive: boolean;
  onPick: (index: number | null) => void;
  activeRef: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
}

function FactMark({ mark, isActive, onPick, activeRef, children }: FactMarkProps) {
  return (
    <mark
      ref={isActive ? activeRef : undefined}
      onClick={() => onPick(isActive ? null : mark.index)}
      className={cn(
        'cursor-pointer box-decoration-clone text-ink underline decoration-machine decoration-2 underline-offset-[5px] transition-colors duration-200',
        isActive ? 'bg-machine-wash decoration-4' : 'bg-transparent hover:bg-machine-wash'
      )}
    >
      {children}
    </mark>
  );
}

export function SourceIcon({ source }: Pick<Message, 'source'>) {
  const Icon = source === 'telegram' ? Send : Mail;
  return <Icon className="size-4 shrink-0" role="img" aria-label={source === 'telegram' ? 'Telegram' : 'Email'} />;
}
