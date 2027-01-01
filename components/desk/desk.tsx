'use client';

import { ArrowLeft, Inbox, ScanLine, Search } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button, buttonStyle } from '@/components/button';
import { Input } from '@/components/field';
import { BIN_LABELS, BINS, byUrgency, countBins, isInBin, matches, toBin, type Bin } from '@/lib/summary';
import { cn } from '@/lib/utils';
import type { Message } from '@/types';
import { Letter } from './letter';
import { Queue } from './queue';
import { Side } from './side';
import { useDesk } from './use-desk';

interface Props {
  initial: Message[];
  firstBin?: string;
  firstId?: string;
  isDemo: boolean;
}

const TABS = [
  { key: 'letter', label: 'Letter' },
  { key: 'facts', label: 'Facts' },
  { key: 'reply', label: 'Reply' },
] as const;
export type Tab = (typeof TABS)[number]['key'];

export function Desk({ initial, firstBin, firstId, isDemo }: Props) {
  const desk = useDesk(initial);
  const first = initial.find(({ id }) => id === firstId);
  const [bin, setBin] = useState<Bin>(() => (first && !isInBin(first, toBin(firstBin)) ? homeOf(first) : toBin(firstBin)));
  const [words, setWords] = useState('');
  const [openId, setOpenId] = useState<string | null>(first?.id ?? null);
  const [activeFact, setActiveFact] = useState<number | null>(null);
  const [tab, setTab] = useState<Tab>('letter');

  const counts = countBins(desk.messages);
  const visible = byUrgency(desk.messages.filter((message) => isInBin(message, bin) && matches(message, words)));
  const opened = desk.messages.find(({ id }) => id === openId);
  const current = opened ?? visible[0];
  const unread = desk.messages.filter((message) => isInBin(message, 'new')).map(({ id }) => id);

  function open(id: string | null) {
    setOpenId(id);
    setActiveFact(null);
    setTab('letter');
  }

  function openNext(after: Message) {
    const at = visible.findIndex(({ id }) => id === after.id);
    open((visible[at + 1] ?? visible[at - 1])?.id ?? null);
  }

  function pickBin(next: Bin) {
    setBin(next);
    open(null);
  }

  function pickFact(index: number | null) {
    setActiveFact(index);
    if (index !== null) setTab('letter');
  }

  function step(by: number) {
    const at = visible.findIndex(({ id }) => id === current?.id);
    const next = visible[at + by];
    if (next) open(next.id);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const isTyping = event.target instanceof Element && event.target.closest('input, textarea, select');
      if (isTyping || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'j' || event.key === 'ArrowDown') step(1);
      else if (event.key === 'k' || event.key === 'ArrowUp') step(-1);
      else if (event.key === 'e' && current?.status === 'open') {
        openNext(current);
        void desk.finish(current);
      } else return;
      event.preventDefault();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <nav
        aria-label="Groups"
        className={cn(
          'scrollbar-none flex shrink-0 gap-1 overflow-x-auto px-4 pt-3 pb-3 lg:px-6',
          opened && 'max-lg:hidden'
        )}
      >
        {BINS.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => pickBin(name)}
            aria-current={name === bin ? 'true' : undefined}
            className={cn(
              'flex h-10 shrink-0 items-center gap-2.5 rounded-lg px-3.5 font-medium transition-colors',
              name === bin ? 'bg-ink text-letter' : 'text-soft hover:bg-rail hover:text-ink'
            )}
          >
            {BIN_LABELS[name]}
            <span className={cn('tabular-nums', name === bin ? 'text-letter' : 'text-ink')}>{counts[name]}</span>
          </button>
        ))}
      </nav>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] gap-5 px-4 pb-4 max-lg:content-start lg:grid-cols-[16rem_minmax(0,1fr)_24rem] lg:px-6 lg:pb-6 xl:grid-cols-[18rem_minmax(0,1fr)_27rem] 2xl:grid-cols-[20rem_minmax(0,1fr)_34rem] 3xl:grid-cols-[22rem_minmax(0,1fr)_58rem] 3xl:gap-7">
        <div className={cn('flex min-h-0 flex-col gap-3', opened && 'max-lg:hidden')}>
          <label className="relative block shrink-0">
            <Search className="pointer-events-none absolute top-3 left-3 size-5 text-soft" aria-hidden />
            <Input
              type="search"
              value={words}
              onChange={(event) => setWords(event.target.value)}
              placeholder="Search"
              aria-label="Search letters"
              className="bg-letter/60 pl-10 ring-0 focus:bg-letter"
            />
          </label>
          <div className="min-h-0 flex-1 max-lg:order-last lg:-mr-2 lg:overflow-y-auto lg:pr-2">
            {visible.length > 0 ? (
              <Queue messages={visible} currentId={current?.id} readingId={desk.readingId} onOpen={open} />
            ) : (
              <p className="px-1 py-6 text-soft">{words ? 'No letter matches this.' : 'Nothing in this group.'}</p>
            )}
          </div>
          <div className="flex shrink-0 gap-2 max-lg:scrollbar-none max-lg:overflow-x-auto lg:flex-col">
            {unread.length > 1 && (
              <Button look="plain" size="small" onClick={() => desk.readAll(unread)} disabled={desk.readingId !== null}>
                <ScanLine aria-hidden />
                Read {unread.length} new letters
              </Button>
            )}
            {isDemo && (
              <Button look="plain" size="small" onClick={desk.receive} disabled={desk.readingId !== null}>
                <Inbox aria-hidden />
                Let new letters arrive
              </Button>
            )}
            <Link href="/new" className={buttonStyle({ look: 'quiet', size: 'small' })}>
              Write your own letter
            </Link>
          </div>
        </div>

        {current ? (
          <>
            <div className={cn('flex min-h-0 min-w-0 flex-col', !opened && 'max-lg:hidden')}>
              <div className="flex items-center gap-2 py-3 lg:hidden">
                <Button look="quiet" size="small" onClick={() => open(null)} aria-label="Back to all letters" className="-ml-2">
                  <ArrowLeft aria-hidden />
                </Button>
                <div role="tablist" aria-label="Parts of the letter" className="grid flex-1 grid-cols-3 gap-1 rounded-lg bg-rail p-1">
                  {TABS.map(({ key, label }) => (
                    <button
                      key={key}
                      role="tab"
                      type="button"
                      aria-selected={key === tab}
                      onClick={() => setTab(key)}
                      className={cn('h-9 rounded-md font-medium', key === tab ? 'bg-letter' : 'text-soft')}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <Letter
                key={current.id}
                message={current}
                reading={desk.readingId === current.id}
                activeFact={activeFact}
                onPickFact={setActiveFact}
                className={cn('min-h-0 flex-1 animate-land', tab !== 'letter' && 'max-lg:hidden')}
              />
            </div>
            <Side
              key={`side-${current.id}`}
              desk={desk}
              message={current}
              tab={tab}
              isOpen={opened !== undefined}
              activeFact={activeFact}
              onPickFact={pickFact}
              onStay={() => setOpenId(current.id)}
              onLeave={() => openNext(current)}
              isDemo={isDemo}
            />
          </>
        ) : (
          <EmptyDesk bin={bin} done={counts.done} later={counts.later} searching={words !== ''} />
        )}
      </div>
    </div>
  );
}

const homeOf = (message: Message): Bin => (message.status === 'done' ? 'done' : isInBin(message, 'later') ? 'later' : 'all');

function EmptyDesk({ bin, done, later, searching }: { bin: Bin; done: number; later: number; searching: boolean }) {
  const isClear = bin === 'all' && !searching;
  return (
    <div className="grid place-items-center rounded-xl border-2 border-dashed border-line px-6 py-16 text-center lg:col-span-2">
      <div>
        <h1 className="text-4xl sm:text-5xl">{isClear ? 'The desk is clear.' : 'No letters here.'}</h1>
        {isClear && (
          <p className="mt-3 text-lg text-soft">
            {done} done{later > 0 && `, ${later} coming back later`}.
          </p>
        )}
      </div>
    </div>
  );
}
