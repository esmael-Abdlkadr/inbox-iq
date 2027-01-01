'use client';

import { Check, Clock, Send, Undo2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/button';
import { Dialog } from '@/components/dialog';
import { hasBlanks } from '@/lib/blanks';
import { toReceipt, type Handled, type Way } from '@/lib/receipt';
import { byUrgency, isInBin } from '@/lib/summary';
import { cn } from '@/lib/utils';
import type { Message } from '@/types';
import { Letter } from './letter';
import { Receipt } from './receipt';
import type { DeskState } from './use-desk';

interface Props {
  desk: DeskState;
  onClose: () => void;
}

const SWIPE = 110;
const FLIGHT = 180;
const LATER = 24 * 60 * 60 * 1000;

const isReady = (message: Message) =>
  message.draft !== null && message.category !== 'Spam' && !message.answer && !hasBlanks(message.draft.text);

export function Speed({ desk, onClose }: Props) {
  const [deck] = useState(() => byUrgency(desk.messages.filter((message) => message.category && isInBin(message, 'all'))));
  const [handled, setHandled] = useState<Handled[]>([]);
  const [startedAt] = useState(() => Date.now());
  const [endedAt, setEndedAt] = useState<number | null>(null);
  const [leaving, setLeaving] = useState<Way | null>(null);
  const message = deck[handled.length];

  function stop(at = Date.now()) {
    setEndedAt(at);
  }

  function act(way: Way) {
    if (!message || leaving || endedAt) return;
    setLeaving(way);
    setTimeout(() => {
      setLeaving(null);
      setHandled([...handled, { message, way }]);
      if (handled.length + 1 === deck.length) stop();
      if (way === 'approved' && message.draft) void desk.approve(message, message.draft.text, [], true);
      else if (way === 'later') void desk.snooze(message, new Date(Date.now() + LATER), 'tomorrow', true);
      else void desk.finish(message, true);
    }, FLIGHT);
  }

  function undo() {
    const last = handled[handled.length - 1];
    if (!last) return;
    setHandled(handled.slice(0, -1));
    desk.reopen(last.message);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'ArrowRight') act('done');
      else if (event.key === 'ArrowLeft') act('later');
      else if (event.key === 'ArrowUp' && message && isReady(message)) act('approved');
      else if (event.key === 'z') undo();
      else return;
      event.preventDefault();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <Dialog
      label="Speed mode"
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-rail"
    >
      {endedAt || !message ? (
        <div className="grid min-h-full">
          <Receipt
            title={handled.length === deck.length ? 'Desk cleared' : 'Good work'}
            lines={toReceipt(handled, ((endedAt ?? startedAt) - startedAt) / 1000)}
            onClose={onClose}
          />
        </div>
      ) : (
        <div className="flex h-full flex-col">
          <header className="flex h-16 shrink-0 items-center gap-4 px-4 lg:px-6">
            <p className="font-sign text-xl font-semibold tabular-nums">
              {handled.length + 1} of {deck.length}
            </p>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
              <div
                className="h-full origin-left bg-ink transition-transform duration-300 ease-belt"
                style={{ transform: `scaleX(${handled.length / deck.length})` }}
              />
            </div>
            <Button look="quiet" size="small" onClick={undo} disabled={handled.length === 0} title="Key: Z">
              <Undo2 aria-hidden />
              Undo
            </Button>
            <Button look="plain" size="small" onClick={() => (handled.length ? stop() : onClose())}>
              Stop here
            </Button>
          </header>
          <Card key={message.id} message={message} leaving={leaving} onSwipe={act} />
          <footer className="mx-auto flex w-full max-w-3xl shrink-0 flex-wrap justify-center gap-3 px-4 py-4">
            <Button size="large" look="plain" onClick={() => act('later')} title="Key: left arrow" className="flex-1">
              <Clock aria-hidden />
              Later
            </Button>
            {isReady(message) && (
              <Button size="large" onClick={() => act('approved')} title="Key: up arrow" className="flex-1 max-sm:order-first max-sm:basis-full">
                <Send aria-hidden />
                Approve the reply
              </Button>
            )}
            <Button size="large" look="plain" onClick={() => act('done')} title="Key: right arrow" className="flex-1">
              <Check aria-hidden />
              Done
            </Button>
          </footer>
        </div>
      )}
    </Dialog>
  );
}

const FLIGHTS: Record<Way, string> = {
  done: 'translate(70vw, 0) rotate(5deg)',
  later: 'translate(-70vw, 0) rotate(-5deg)',
  approved: 'translate(0, -80vh)',
};

interface CardProps {
  message: Message;
  leaving: Way | null;
  onSwipe: (way: Way) => void;
}

function Card({ message, leaving, onSwipe }: CardProps) {
  const from = useRef<number | null>(null);
  const [by, setBy] = useState(0);
  const transform = leaving ? FLIGHTS[leaving] : `translate(${by}px, 0) rotate(${by / 60}deg)`;

  return (
    <div
      onPointerDown={(event) => {
        if (event.pointerType === 'mouse') return;
        from.current = event.clientX;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => from.current !== null && setBy(event.clientX - from.current)}
      onPointerUp={() => {
        from.current = null;
        if (Math.abs(by) > SWIPE) onSwipe(by > 0 ? 'done' : 'later');
        else setBy(0);
      }}
      onPointerCancel={() => {
        from.current = null;
        setBy(0);
      }}
      style={{ transform, transitionDuration: by && !leaving ? '0ms' : '180ms' }}
      className={cn(
        'mx-auto min-h-0 w-full max-w-3xl flex-1 px-4 transition-[transform,opacity] ease-out',
        leaving && 'opacity-0'
      )}
    >
      <div className="h-full animate-land touch-pan-y overflow-y-auto rounded-xl bg-letter">
        {message.reading && (
          <p className="px-5 pt-6 font-sign text-2xl leading-tight font-semibold text-machine-ink sm:px-9 sm:pt-8">
            {message.reading.wants}
          </p>
        )}
        <Letter message={message} activeFact={null} onPickFact={() => undefined} className="overflow-visible" />
        {isReady(message) && (
          <section aria-label="Reply" className="border-t border-hair px-5 pt-6 pb-8 sm:px-9">
            <h3 className="mb-2 text-xl">The reply is ready</h3>
            <p className="max-w-[62ch] text-[1.0625rem] leading-relaxed whitespace-pre-wrap text-machine-ink">
              {message.draft?.text}
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
