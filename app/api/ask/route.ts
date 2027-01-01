import { NextResponse } from 'next/server';
import { z } from 'zod';
import { askDesk } from '@/lib/ai/ask';
import { HttpError, requireUser, route } from '@/lib/http';
import { readInput } from '@/lib/input';
import { takeOne } from '@/lib/limits';
import { listMessages, requireTheAi } from '@/lib/messages';
import { listNotes } from '@/lib/rulebook';
import { isInBin } from '@/lib/summary';

export const maxDuration = 60;

const input = z.object({ question: z.string().trim().min(3, 'Ask a longer question.').max(200).nullable() });

export const POST = route(async (request: Request) => {
  await requireUser();
  const { question } = await readInput(request, input);
  const [all, notes] = await Promise.all([listMessages(), listNotes()]);
  const messages = question ? all : all.filter((message) => isInBin(message, 'all'));
  if (messages.length === 0) throw new HttpError(409, 'There are no letters on the desk.');
  await takeOne('ask', request);
  const lines = await requireTheAi(() => askDesk(question, messages, notes.map(({ text }) => text)));
  return NextResponse.json({ lines });
});
