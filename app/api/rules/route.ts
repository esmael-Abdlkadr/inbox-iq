import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireUser, route } from '@/lib/http';
import { category, readInput } from '@/lib/input';
import { changeMessages } from '@/lib/messages';
import { addRule } from '@/lib/rulebook';

const rule = z.object({
  text: z.string().trim().min(3, 'Write the rule first.').max(200),
  category,
  move: z.array(z.uuid()).max(200),
});

export const POST = route(async (request: Request) => {
  const user = await requireUser();
  const { move, ...wanted } = await readInput(request, rule);
  await addRule(user.id, wanted);
  const messages = await changeMessages(user.id, move, { category: wanted.category, moved_by_you: true });
  return NextResponse.json({ messages });
});
