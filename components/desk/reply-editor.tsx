'use client';

import { Check, PencilLine, RotateCw } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/button';
import { Textarea } from '@/components/field';
import { CHECK, hasBlanks, readReply, sentenceAround, type Blank, type ReplyPart } from '@/lib/blanks';
import { cn } from '@/lib/utils';
import { LANGUAGE_NAMES, WISH_NAMES, WISHES } from '@/lib/wishes';
import type { Draft } from '@/types';

interface Props {
  draft: Draft;
  busy: boolean;
  note: string;
  onApprove: (text: string, learned: string[]) => void;
  onWriteAgain?: () => void;
  onChange?: (text: string, wish: string) => void;
  canLearn?: boolean;
  stickyActions?: boolean;
}

interface FilledBlank extends Blank {
  settled: boolean;
}

type Part = Exclude<ReplyPart, Blank> | FilledBlank;

const toParts = (text: string): Part[] =>
  readReply(text).map((part) => (part.type === 'blank' ? { ...part, settled: false } : part));

const isOpen = (part: Part) => part.type === 'blank' && !(part.settled && part.value.trim());

const toText = (parts: Part[]) =>
  parts
    .map((part) => {
      if (part.type === 'words') return part.text;
      if (!isOpen(part)) return part.value.trim();
      return part.value ? `[[=${part.value}]]` : `[[${part.hint}]]`;
    })
    .join('');

export function ReplyEditor({ draft, busy, note, onApprove, onWriteAgain, onChange, canLearn = false, stickyActions = false }: Props) {
  const [parts, setParts] = useState(() => toParts(draft.text));
  const [editing, setEditing] = useState<string | null>(null);
  const [remember, setRemember] = useState(false);

  const open = editing === null ? parts.filter(isOpen).length : Number(hasBlanks(editing));
  const learned = parts.flatMap((part, index) =>
    part.type === 'blank' && part.hint !== CHECK && !isOpen(part)
      ? [sentenceAround(toText(parts.slice(0, index)), part.value.trim(), toText(parts.slice(index + 1)))]
      : []
  );
  const change = (index: number, next: Partial<FilledBlank>) =>
    setParts(parts.map((part, at) => (at === index && part.type === 'blank' ? { ...part, ...next } : part)));

  function toggleEditing() {
    if (editing === null) {
      setEditing(toText(parts));
    } else {
      setParts(toParts(editing));
      setEditing(null);
    }
  }

  return (
    <section aria-label="Reply">
      <div className="rounded-xl bg-letter">
        {editing === null ? (
          <div dir="auto" className="px-5 pt-5 pb-6 text-[1.0625rem] leading-[1.9] whitespace-pre-wrap text-machine-ink">
            {parts.map((part, index) =>
              part.type === 'words' ? (
                part.text
              ) : (
                <BlankField key={index} blank={part} onChange={(next) => change(index, next)} />
              )
            )}
          </div>
        ) : (
          <Textarea
            aria-label="Text of the reply"
            dir="auto"
            value={editing}
            onChange={(event) => setEditing(event.target.value)}
            className="min-h-64 px-5 py-5 text-[1.0625rem]"
          />
        )}
        <div className="flex flex-wrap items-center gap-1 border-t border-hair px-2 py-1.5">
          <Button look="quiet" size="small" onClick={toggleEditing}>
            {editing === null ? <PencilLine aria-hidden /> : <Check aria-hidden />}
            {editing === null ? 'Edit the text' : 'Done editing'}
          </Button>
          {onWriteAgain && (
            <Button look="quiet" size="small" onClick={onWriteAgain} disabled={busy}>
              <RotateCw aria-hidden />
              Write again
            </Button>
          )}
          {onChange && <Wishes busy={busy} onPick={(wish) => onChange(editing ?? toText(parts), wish)} />}
        </div>
      </div>

      <UsedNotes notes={draft.notes} />

      {canLearn && learned.length > 0 && (
        <label className="mt-3 flex items-start gap-2.5">
          <input
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
            className="mt-1 size-4 accent-ink"
          />
          <span>
            Remember for next time: “{learned.join(' ')}”
          </span>
        </label>
      )}

      <div className={cn('mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 py-3', stickyActions && 'bg-floor lg:tall:sticky lg:tall:bottom-0')}>
        <Button
          onClick={() => onApprove(editing ?? toText(parts), remember ? learned : [])}
          disabled={open > 0}
          busy={busy}
          className="w-full sm:w-auto"
        >
          {open > 0 ? blanksLeft(open) : 'Approve the reply'}
        </Button>
        <p className="text-soft">{note}</p>
      </div>
    </section>
  );
}

function Wishes({ busy, onPick }: { busy: boolean; onPick: (wish: string) => void }) {
  return (
    <div role="group" aria-label="Change the reply" className="flex flex-wrap items-center gap-1">
      {WISH_NAMES.map((wish) => (
        <Button key={wish} look="quiet" size="small" disabled={busy} onClick={() => onPick(wish)}>
          {WISHES[wish].label}
        </Button>
      ))}
      <select
        aria-label="In another language"
        value=""
        disabled={busy}
        onChange={(event) => onPick(event.target.value)}
        className="h-9 cursor-pointer rounded-lg bg-transparent px-2 text-[0.9375rem] font-medium text-soft hover:bg-ink/5 hover:text-ink disabled:opacity-45"
      >
        <option value="" disabled>
          Translate
        </option>
        {LANGUAGE_NAMES.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
    </div>
  );
}

const blanksLeft = (count: number) => (count === 1 ? 'Fill in 1 blank first' : `Fill in ${count} blanks first`);

function BlankField({ blank, onChange }: { blank: FilledBlank; onChange: (next: Partial<FilledBlank>) => void }) {
  const isCheck = blank.hint === CHECK;
  const width = `${Math.max(blank.value.length, isCheck ? 3 : blank.hint.length) * 0.9 + 2.5}ch`;
  return (
    <span className="inline-flex max-w-full items-baseline gap-1 align-baseline whitespace-normal">
      <input
        aria-label={isCheck ? `Check this: ${blank.value}` : `Fill in: ${blank.hint}`}
        placeholder={blank.hint}
        value={blank.value}
        onChange={(event) => onChange({ value: event.target.value, settled: event.target.value.trim() !== '' })}
        style={{ width }}
        className={cn(
          'h-8 max-w-full min-w-0 rounded-md px-2 font-medium text-ink placeholder:font-normal placeholder:text-machine-ink',
          isOpen(blank)
            ? 'bg-machine-wash outline-2 outline-offset-0 outline-machine outline-dashed focus:outline-solid'
            : 'bg-floor'
        )}
      />
      {isCheck && !blank.settled && (
        <button
          type="button"
          onClick={() => onChange({ settled: true })}
          className="inline-flex h-8 items-center gap-1 rounded-md bg-ink px-2 text-sm font-medium text-letter hover:bg-ink/85"
        >
          <Check className="size-4" aria-hidden />
          It is right
        </button>
      )}
    </span>
  );
}

function UsedNotes({ notes }: { notes: string[] }) {
  if (notes.length === 0) return <p className="mt-3 text-soft">None of your notes fit this letter.</p>;
  return (
    <details className="group mt-3">
      <summary className="text-soft underline-offset-4 hover:text-ink hover:underline">
        Written from {notes.length} of your notes
      </summary>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {notes.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>
    </details>
  );
}
