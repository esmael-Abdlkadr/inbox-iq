'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { request } from '@/lib/request';
import type { BriefLine } from '@/types';

export function useAsk() {
  const [question, setQuestion] = useState<string | null>(null);
  const [lines, setLines] = useState<BriefLine[]>([]);
  const [isBusy, setIsBusy] = useState(false);

  async function ask(next: string | null) {
    setQuestion(next);
    setLines([]);
    setIsBusy(true);
    try {
      const answer = await request<{ lines: BriefLine[] }>('/api/ask', 'POST', { question: next });
      setLines(answer.lines);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Something went wrong.');
    } finally {
      setIsBusy(false);
    }
  }

  return { question, lines, isBusy, ask };
}

export type AskState = ReturnType<typeof useAsk>;
