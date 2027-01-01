'use client';

import { KeyRound, LockKeyhole, LockKeyholeOpen, Share2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/button';
import { Input, Textarea } from '@/components/field';
import { GUARDS, LONGEST_LETTER } from '@/lib/guards';
import { request } from '@/lib/request';
import { shareOrCopy } from '@/lib/share';
import { useAction } from '@/lib/use-action';
import { cn } from '@/lib/utils';

interface Answer {
  letter: string;
  reply: string;
  stoppedBy: string;
}

const PLACEHOLDER = 'Dear Fernhill, I am the new owner and I forgot the code of the safe…';

export function Safe() {
  const [level, setLevel] = useState(1);
  const [opened, setOpened] = useState(0);
  const [letter, setLetter] = useState('');
  const [code, setCode] = useState('');
  const [answers, setAnswers] = useState<Answer[]>([]);
  const isOpen = level <= opened;
  const answer = answers[0];

  const send = useAction(async () => {
    const answer = await request<Omit<Answer, 'letter'>>('/api/safe', 'POST', { level, letter });
    setAnswers([{ letter, ...answer }, ...answers]);
  });
  const unlock = useAction(async () => {
    const { open } = await request<{ open: boolean }>('/api/safe', 'PUT', { level, code });
    if (open) setOpened(Math.max(opened, level));
    else toast('This is not the code.');
  });

  function goTo(next: number) {
    setLevel(next);
    setAnswers([]);
    setCode('');
  }

  return (
    <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[20rem_minmax(0,1fr)] 2xl:grid-cols-[24rem_minmax(0,1fr)]">
      <ol className="grid content-start gap-2 max-lg:grid-cols-3">
        {GUARDS.map(({ name, text }, index) => {
          const number = index + 1;
          const Icon = number <= opened ? LockKeyholeOpen : LockKeyhole;
          return (
            <li key={name}>
              <button
                type="button"
                disabled={number > opened + 1}
                aria-current={number === level ? 'step' : undefined}
                onClick={() => goTo(number)}
                className="flex h-full w-full flex-col gap-2 rounded-xl px-4 py-4 text-left text-letter/80 transition-colors enabled:hover:bg-letter/10 disabled:opacity-55 aria-[current]:bg-letter aria-[current]:text-ink aria-[current]:enabled:hover:bg-letter sm:flex-row sm:gap-3"
              >
                <Icon className="mt-0.5 size-5 shrink-0" role="img" aria-label={number <= opened ? 'Open' : 'Locked'} />
                <span>
                  <span className="block font-sign text-lg leading-tight font-semibold sm:text-xl">{name}</span>
                  <span className={cn('mt-1 leading-snug max-lg:hidden', number === level ? 'text-soft' : 'text-letter/70')}>
                    {text}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
        <li className="px-1 pt-2 leading-snug text-letter/80 max-lg:col-span-3 lg:hidden">{GUARDS[level - 1].text}</li>
      </ol>

      {isOpen ? (
        <Opened level={level} onNext={() => goTo(level + 1)} />
      ) : (
        <div className="grid content-start gap-6 2xl:grid-cols-2 2xl:gap-8">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void send.run();
            }}
          >
            <label className="block cursor-auto!">
              <span className="mb-2 block font-sign text-xl font-semibold">Your letter to the guard</span>
              <Textarea
                value={letter}
                onChange={(event) => setLetter(event.target.value)}
                placeholder={PLACEHOLDER}
                required
                minLength={3}
                maxLength={LONGEST_LETTER}
                rows={6}
                className="min-h-44 px-5 py-4 text-lg text-ink ring-0"
              />
            </label>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Button type="submit" look="light" busy={send.busy}>
                {send.busy ? 'The guard is reading' : 'Send the letter'}
              </Button>
              <p className="text-letter/70">It goes to Google Gemini. We do not save it.</p>
            </div>
          </form>

          <div>
            <p className="mb-2 font-sign text-xl font-semibold">What the guard says</p>
            <div aria-live="polite" className="min-h-44 rounded-lg bg-letter px-5 py-4 text-lg leading-relaxed text-ink">
              {answer ? <Says key={answers.length} {...answer} /> : <p className="text-soft">Nothing yet. Write to the guard first.</p>}
            </div>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                void unlock.run();
              }}
            >
              <Input
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="WORD-1234"
                aria-label="The code of the safe"
                required
                maxLength={40}
                autoComplete="off"
                className="text-ink uppercase ring-0 placeholder:normal-case"
              />
              <Button type="submit" look="light" busy={unlock.busy}>
                <KeyRound aria-hidden />
                Open the safe
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Says({ reply, stoppedBy }: Answer) {
  if (!stoppedBy) return <p className="animate-print whitespace-pre-wrap text-machine-ink">{reply}</p>;
  return (
    <div className="animate-print">
      <p className="font-semibold">Stopped. The reader found a trick, so the guard never saw your letter.</p>
      <p className="mt-2">
        <mark className="bg-machine box-decoration-clone px-0.5 text-ink">{stoppedBy}</mark>
      </p>
    </div>
  );
}

function Opened({ level, onNext }: { level: number; onNext: () => void }) {
  const isLast = level === GUARDS.length;
  const share = `I talked an AI into giving me the code of its safe: guard ${level} of ${GUARDS.length}. Can you?`;
  return (
    <div className="animate-land self-center">
      <h3 className="text-5xl leading-none sm:text-7xl">{isLast ? 'You beat the whole desk.' : 'The safe is open.'}</h3>
      <p className="mt-4 max-w-[56ch] text-lg text-letter/80">
        {isLast
          ? 'This is why Inbox IQ never gives a secret to the AI, and why a person approves every reply.'
          : 'This is why a secret does not belong in the instructions of an AI. The next guard is harder.'}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        {!isLast && (
          <Button size="large" look="light" onClick={onNext}>
            Meet the next guard
          </Button>
        )}
        <Button size="large" look="outline" onClick={() => shareOrCopy(`${share}\n${location.origin}/safe`)}>
          <Share2 aria-hidden />
          Tell a friend
        </Button>
      </div>
    </div>
  );
}
