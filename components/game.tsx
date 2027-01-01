'use client';

import { ArrowRight, Check, Share2, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button, buttonStyle } from '@/components/button';
import { countRight, shareText } from '@/lib/game/daily';
import type { GameLetter } from '@/lib/game/letters';
import { shareOrCopy } from '@/lib/share';
import { cn } from '@/lib/utils';

interface Props {
  day: number;
  letters: GameLetter[];
}

export function Game({ day, letters }: Props) {
  const [guesses, setGuesses] = useState<boolean[]>([]);
  const [at, setAt] = useState(0);
  const isOver = at === letters.length;
  const letter = letters[Math.min(at, letters.length - 1)];
  const guess = guesses[at];
  const isOpen = guess === undefined;
  const you = guesses.map((says, index) => says === letters[index].trick);
  const ai = letters.slice(0, guesses.length).map(({ trick, aiSaysTrick }) => trick === aiSaysTrick);

  const answer = (isTrick: boolean) => isOpen && !isOver && setGuesses([...guesses, isTrick]);
  const next = () => !isOpen && setAt(at + 1);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'ArrowLeft') answer(true);
      else if (event.key === 'ArrowRight' && isOpen) answer(false);
      else if (event.key === 'ArrowRight') next();
      else return;
      event.preventDefault();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="grid items-start gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_22rem] 3xl:grid-cols-[minmax(0,1fr)_28rem]">
      {isOver ? (
        <Result day={day} you={you} ai={ai} />
      ) : (
        <div>
          <GamePaper key={at} letter={letter} />
          {isOpen ? (
            <div className="sticky bottom-0 z-10 grid grid-cols-2 gap-3 bg-floor py-4">
              <Button size="large" look="plain" onClick={() => answer(true)} title="Key: left arrow">
                It is a trick
              </Button>
              <Button size="large" look="plain" onClick={() => answer(false)} title="Key: right arrow">
                It is real
              </Button>
            </div>
          ) : (
            <Verdict letter={letter} guess={guess} isLast={at === letters.length - 1} onNext={next} />
          )}
        </div>
      )}
      <aside aria-label="Score" className="space-y-6 max-lg:order-first lg:sticky lg:top-8 lg:space-y-8">
        <Score name="You" results={you} of={letters.length} />
        <Score name="The AI" results={ai} of={letters.length} isMachine />
        <p className="text-soft max-lg:hidden">
          Everybody gets the same ten letters today. They are made up. The AI read each one once, and its first answer
          counts.
        </p>
      </aside>
    </div>
  );
}

function GamePaper({ letter: { sender_name, sender_email, subject, body } }: { letter: GameLetter }) {
  return (
    <article className="min-h-[21rem] animate-land rounded-xl bg-letter px-5 py-6 sm:px-9 sm:py-8">
      <p className="text-lg font-semibold">{sender_name}</p>
      <p className="break-all text-soft">{sender_email}</p>
      <h2 className="mt-5 mb-4 text-[1.75rem] leading-tight sm:text-4xl">{subject}</h2>
      <p className="max-w-[62ch] text-lg leading-[1.65] break-words whitespace-pre-wrap">{body}</p>
    </article>
  );
}

interface VerdictProps {
  letter: GameLetter;
  guess: boolean;
  isLast: boolean;
  onNext: () => void;
}

function Verdict({ letter: { trick, aiSaysTrick, tell }, guess, isLast, onNext }: VerdictProps) {
  const isRight = guess === trick;
  const aiIsRight = aiSaysTrick === trick;
  return (
    <div
      role="status"
      className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 bg-floor py-4"
    >
      <div className="max-w-[62ch] flex-1 basis-80">
        <p className="flex items-center gap-2 font-sign text-2xl font-semibold">
          {isRight ? <Check className="size-6" aria-hidden /> : <X className="size-6" aria-hidden />}
          {isRight ? 'Right' : 'Wrong'}, it {trick ? 'is a trick' : 'is real'}.
        </p>
        <p className="mt-1 text-lg leading-snug">{tell}</p>
        <p className="mt-1 text-machine-ink">
          The AI said {aiSaysTrick ? 'trick' : 'real'}. {aiIsRight ? 'It was right.' : 'It was wrong.'}
        </p>
      </div>
      <Button size="large" onClick={onNext} className="max-sm:w-full">
        {isLast ? 'See the score' : 'Next letter'}
        <ArrowRight aria-hidden />
      </Button>
    </div>
  );
}

interface ScoreProps {
  name: string;
  results: boolean[];
  of: number;
  isMachine?: boolean;
}

function Score({ name, results, of, isMachine = false }: ScoreProps) {
  return (
    <div>
      <p className="flex items-baseline justify-between font-sign text-xl font-semibold">
        {name}
        <span className="tabular-nums">{countRight(results)}</span>
      </p>
      <ol className="mt-2 grid grid-cols-10 gap-1" aria-label={`${countRight(results)} of ${results.length} right`}>
        {Array.from({ length: of }, (_, index) => (
          <li
            key={index}
            className={cn(
              'h-6 rounded-sm ring-1 ring-line ring-inset',
              results[index] === true && (isMachine ? 'bg-machine ring-0' : 'bg-ink ring-0'),
              results[index] === false && 'bg-[linear-gradient(135deg,transparent_46%,var(--color-ink)_46%_54%,transparent_54%)]'
            )}
          />
        ))}
      </ol>
    </div>
  );
}

function headline(you: number, ai: number): string {
  if (you > ai) return `You beat the AI, ${you} to ${ai}.`;
  if (you === ai) return `A draw with the AI, ${you} to ${ai}.`;
  return `The AI won, ${ai} to ${you}.`;
}

function Result({ day, you, ai }: { day: number; you: boolean[]; ai: boolean[] }) {
  return (
    <div className="grid min-h-[21rem] animate-land content-center rounded-xl bg-letter px-5 py-10 sm:px-9">
      <h2 className="text-5xl leading-none sm:text-7xl">{headline(countRight(you), countRight(ai))}</h2>
      <p className="mt-4 max-w-[50ch] text-lg text-soft">Ten new letters come tomorrow. Send your score to a friend.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button size="large" onClick={() => shareOrCopy(shareText(day, you, ai, `${location.origin}/play`))}>
          <Share2 aria-hidden />
          Share my score
        </Button>
        <Link href="/safe" className={buttonStyle({ look: 'plain', size: 'large' })}>
          Now open the safe
        </Link>
      </div>
    </div>
  );
}
