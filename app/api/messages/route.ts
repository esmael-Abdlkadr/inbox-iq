import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireUser, route } from '@/lib/http';
import { readInput } from '@/lib/input';
import { takeOne } from '@/lib/limits';
import { addMessage, analyze, tryTheAi } from '@/lib/messages';

export const maxDuration = 60;

const pastedMessage = z.object({
  sender_name: z.string().trim().min(1, 'Write the name of the sender.').max(100),
  sender_email: z.email('Write a valid email address.').max(200),
  subject: z.string().trim().min(1, 'Write a subject.').max(200),
  body: z.string().trim().min(10, 'Write a message with at least 10 letters.').max(5000),
});

export const POST = route(async (request: Request) => {
  const user = await requireUser();
  const message = { source: 'email' as const, ...(await readInput(request, pastedMessage)) };
  await takeOne('sort', request);
  const analysis = await tryTheAi(() => analyze(message));
  const id = await addMessage(user.id, message, analysis);
  return NextResponse.json({ id, sorted: analysis !== null });
});
