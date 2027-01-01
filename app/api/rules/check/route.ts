import { NextResponse } from 'next/server';
import { z } from 'zod';
import { findMatches, suggestRule } from '@/lib/ai/rules';
import { HttpError, requireUser, route } from '@/lib/http';
import { category, readInput } from '@/lib/input';
import { takeOne } from '@/lib/limits';
import { listMessages, requireMessage, requireTheAi } from '@/lib/messages';

export const maxDuration = 60;

const MOST_CHECKED = 40;

const question = z.object({
  category,
  text: z.string().trim().max(200).optional(),
  messageId: z.uuid().optional(),
});

export const POST = route(async (request: Request) => {
  await requireUser();
  const wanted = await readInput(request, question);
  await takeOne('rule', request);

  const text = wanted.text || (await suggestFor(wanted.messageId, wanted.category));
  const messages = (await listMessages()).slice(0, MOST_CHECKED);
  const matches = await requireTheAi(() => findMatches(text, messages));
  return NextResponse.json({
    text,
    matches: matches.map(({ id, subject, sender_name, category: now }) => ({ id, subject, sender_name, category: now })),
  });
});

async function suggestFor(messageId: string | undefined, wanted: z.infer<typeof category>): Promise<string> {
  if (!messageId) throw new HttpError(422, 'Write the rule first.');
  const message = await requireMessage(messageId);
  return requireTheAi(() => suggestRule(message, wanted));
}
