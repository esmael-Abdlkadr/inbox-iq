import { NextResponse } from 'next/server';
import { z } from 'zod';
import { HttpError, requireUser, route } from '@/lib/http';
import { takeOne } from '@/lib/limits';
import { addMessage, tryToAnalyze } from '@/lib/messages';

export const maxDuration = 60;

const pastedMessage = z.object({
  sender_name: z.string().trim().min(1, 'Write the name of the sender.').max(100),
  sender_email: z.email('Write a valid email address.').max(200),
  subject: z.string().trim().min(1, 'Write a subject.').max(200),
  body: z.string().trim().min(10, 'Write a message with at least 10 letters.').max(5000),
});

export const POST = route(async (request: Request) => {
  const user = await requireUser();
  const input = pastedMessage.safeParse(await request.json().catch(() => null));
  if (!input.success) throw new HttpError(422, input.error.issues[0].message);

  await takeOne('sort', request);
  const message = { source: 'email' as const, ...input.data };
  const analysis = await tryToAnalyze(message);
  const id = await addMessage(user.id, message, analysis);
  return NextResponse.json({ id, sorted: analysis !== null });
});
