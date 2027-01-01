'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { request } from '@/lib/request';
import type { Message, MessageCategory } from '@/types';

interface Changed {
  message: Message;
}

const showError = (error: unknown) =>
  toast.error(error instanceof Error ? error.message : 'Something went wrong. Please try again.');

export function useDesk(initial: Message[]) {
  const router = useRouter();
  const [messages, setMessages] = useState(initial);
  const [readingId, setReadingId] = useState<string | null>(null);
  const [writingId, setWritingId] = useState<string | null>(null);

  const replace = (changed: Message[]) =>
    setMessages((all) => all.map((old) => changed.find(({ id }) => id === old.id) ?? old));

  async function change(message: Message, wanted: Partial<Message>, path: string, method: 'PUT' | 'PATCH', body: unknown) {
    replace([{ ...message, ...wanted }]);
    try {
      const { message: saved } = await request<Changed>(path, method, body);
      replace([saved]);
      router.refresh();
      return true;
    } catch (error) {
      replace([message]);
      showError(error);
      return false;
    }
  }

  const patch = (message: Message, wanted: Partial<Message>) =>
    change(message, wanted, `/api/messages/${message.id}`, 'PATCH', wanted);

  const reopen = (message: Message) => void patch({ ...message, status: 'open' }, { status: 'open' });

  const offerUndo = (text: string, message: Message) =>
    toast(text, { action: { label: 'Undo', onClick: () => reopen(message) } });

  async function read(id: string): Promise<boolean> {
    setReadingId(id);
    try {
      const { message } = await request<Changed>(`/api/messages/${id}/sort`, 'POST');
      replace([message]);
      router.refresh();
      return true;
    } catch (error) {
      showError(error);
      return false;
    } finally {
      setReadingId(null);
    }
  }

  async function readAll(ids: string[]) {
    for (const id of ids) {
      if (!(await read(id))) return;
    }
  }

  return {
    messages,
    readingId,
    writingId,
    read,
    readAll,
    replace,

    async receive() {
      try {
        const { messages: arrived } = await request<{ messages: Message[] }>('/api/arrivals', 'POST');
        if (arrived.length === 0) {
          toast('All made-up letters are here already. You can write your own.');
          return;
        }
        setMessages((all) => [...arrived, ...all]);
        await readAll(arrived.map(({ id }) => id));
      } catch (error) {
        showError(error);
      }
    },

    async finish(message: Message) {
      if (await patch(message, { status: 'done' })) offerUndo('Marked as done.', message);
    },

    reopen,

    async snooze(message: Message, until: Date, label: string) {
      if (await patch(message, { snoozed_until: until.toISOString() })) offerUndo(`It comes back ${label}.`, message);
    },

    move: (message: Message, category: MessageCategory) => patch(message, { category }),

    async write(message: Message) {
      setWritingId(message.id);
      try {
        const { message: written } = await request<Changed>(`/api/messages/${message.id}/reply`, 'POST');
        replace([written]);
      } catch (error) {
        showError(error);
      } finally {
        setWritingId(null);
      }
    },

    async approve(message: Message, text: string, learned: string[]) {
      const saved = await change(
        message,
        { answer: text, status: 'done' },
        `/api/messages/${message.id}/reply`,
        'PUT',
        { text }
      );
      if (!saved) return;
      offerUndo('Reply approved.', message);
      await Promise.all(learned.map((text) => request('/api/notes', 'POST', { text: text.slice(0, 300) }))).catch(
        showError
      );
    },

    async remove(message: Message) {
      try {
        await request(`/api/messages/${message.id}`, 'DELETE');
        setMessages((all) => all.filter(({ id }) => id !== message.id));
        toast('The letter is deleted.');
        router.refresh();
      } catch (error) {
        showError(error);
      }
    },
  };
}

export type DeskState = ReturnType<typeof useDesk>;
