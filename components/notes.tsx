'use client';

import { X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/button';
import { Input } from '@/components/field';
import { request } from '@/lib/request';
import { useAction } from '@/lib/use-action';
import type { Note } from '@/types';

export function Notes({ notes }: { notes: Note[] }) {
  const router = useRouter();
  const [text, setText] = useState('');
  const add = useAction(async () => {
    await request('/api/notes', 'POST', { text });
    setText('');
    router.refresh();
  });

  return (
    <>
      <form
        className="mb-4 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void add.run();
        }}
      >
        <Input
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={300}
          aria-label="New note"
          placeholder="We are closed on 1 May."
        />
        <Button type="submit" busy={add.busy} disabled={text.trim().length < 3}>
          Add
        </Button>
      </form>
      <ul className="divide-y divide-hair rounded-xl bg-letter px-4">
        {notes.map((note) => (
          <NoteRow key={note.id} note={note} />
        ))}
        {notes.length === 0 && <li className="py-4 text-soft">No notes yet. Every reply will have blanks.</li>}
      </ul>
    </>
  );
}

function NoteRow({ note: { id, text } }: { note: Note }) {
  const router = useRouter();
  const { busy, run } = useAction(async () => {
    await request(`/api/notes/${id}`, 'DELETE');
    router.refresh();
  });
  return (
    <li className="flex items-start justify-between gap-4 py-2.5">
      <span className="pt-1.5">{text}</span>
      <RemoveButton label={`Remove: ${text}`} busy={busy} onClick={run} />
    </li>
  );
}

export function RemoveButton({ label, busy, onClick }: { label: string; busy: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={busy}
      onClick={onClick}
      className="-mr-2 grid size-9 shrink-0 place-items-center rounded-lg text-soft transition-colors hover:bg-floor hover:text-ink disabled:opacity-40"
    >
      <X className="size-4" aria-hidden />
    </button>
  );
}
