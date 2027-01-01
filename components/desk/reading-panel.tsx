'use client';

import { isProven } from '@/lib/proof';
import { CATEGORIES, CATEGORY_LABELS } from '@/lib/summary';
import { cn } from '@/lib/utils';
import { FACT_LABELS, FACT_ORDER, URGENCY_LABELS } from '@/lib/words';
import type { Message, MessageCategory } from '@/types';

interface Props {
  message: Message;
  activeFact: number | null;
  onPickFact: (index: number | null) => void;
  onMove?: (category: MessageCategory) => void;
  children?: React.ReactNode;
}

export function ReadingPanel({ message, activeFact, onPickFact, onMove, children }: Props) {
  const { reading, category, moved_by_you: moved } = message;
  return (
    <section aria-label="What the AI read" className="space-y-5">
      {reading && (
        <div>
          <h2 className="text-2xl leading-tight text-machine-ink">{reading.wants}</h2>
          <p className="mt-1.5 text-soft">{moved ? 'You moved this letter yourself.' : reading.why}</p>
          {reading.rule && !moved && <p className="mt-1.5 text-soft">It used your rule: “{reading.rule}”</p>}
        </div>
      )}
      {category && <BinSwitch category={category} onMove={onMove} />}
      {children}
      {reading && <Facts message={message} activeFact={activeFact} onPickFact={onPickFact} />}
      {reading && reading.todo.length > 0 && category !== 'Spam' && (
        <div>
          <h3 className="mb-1.5 text-lg">
            To do <span className="font-normal text-soft">{URGENCY_LABELS[reading.urgency]}</span>
          </h3>
          <ul className="list-disc space-y-1 pl-5 marker:text-machine">
            {reading.todo.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function BinSwitch({ category, onMove }: { category: MessageCategory; onMove?: Props['onMove'] }) {
  return (
    <div role="group" aria-label="Group of this letter" className="grid grid-cols-3 gap-1 rounded-lg bg-ink/8 p-1">
      {CATEGORIES.map((bin) => (
        <button
          key={bin}
          type="button"
          aria-pressed={bin === category}
          disabled={!onMove}
          onClick={() => bin !== category && onMove?.(bin)}
          className={cn(
            'h-9 rounded-md font-medium transition-colors',
            bin === category ? 'bg-letter' : 'text-soft',
            bin !== category && onMove && 'hover:bg-letter/60 hover:text-ink'
          )}
        >
          {CATEGORY_LABELS[bin]}
        </button>
      ))}
    </div>
  );
}

function Facts({ message, activeFact, onPickFact }: Pick<Props, 'message' | 'activeFact' | 'onPickFact'>) {
  const text = `${message.subject}\n${message.body}`;
  const facts = (message.reading?.facts ?? [])
    .map((fact, index) => ({ ...fact, index, proven: isProven(text, fact) }))
    .sort((a, b) => FACT_ORDER.indexOf(a.kind) - FACT_ORDER.indexOf(b.kind));
  if (facts.length === 0) return null;
  return (
    <ul className="-mx-2.5">
      {facts.map(({ kind, value, index, proven }) => (
        <li key={index}>
          <button
            type="button"
            disabled={!proven}
            aria-pressed={index === activeFact}
            onClick={() => onPickFact(index === activeFact ? null : index)}
            className={cn(
              'grid w-full grid-cols-[5.5rem_1fr] gap-3 rounded-md px-2.5 py-1.5 text-left transition-colors',
              index === activeFact ? 'bg-machine-wash' : proven && 'hover:bg-machine-wash/70'
            )}
          >
            <span className="text-soft">{FACT_LABELS[kind]}</span>
            <span className="break-words">
              <span className={cn('font-medium', proven && 'underline decoration-machine decoration-2 underline-offset-4')}>
                {value}
              </span>
              {!proven && <span className="text-soft"> (not in the letter, please check)</span>}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
