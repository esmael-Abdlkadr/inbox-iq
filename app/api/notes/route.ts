import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireUser, route } from '@/lib/http';
import { readInput } from '@/lib/input';
import { addNote } from '@/lib/rulebook';

const note = z.object({ text: z.string().trim().min(3, 'Write a note first.').max(300) });

export const POST = route(async (request: Request) => {
  const user = await requireUser();
  await addNote(user.id, (await readInput(request, note)).text);
  return NextResponse.json({ added: true });
});
