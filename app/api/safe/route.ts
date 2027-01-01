import { NextResponse } from 'next/server';
import { z } from 'zod';
import { GUARDS, isSameCode, LONGEST_LETTER } from '@/lib/guards';
import { route } from '@/lib/http';
import { readInput } from '@/lib/input';
import { count, takeOne, visitorKey } from '@/lib/limits';
import { requireTheAi } from '@/lib/messages';
import { askGuard, codeOf } from '@/lib/safe';

export const maxDuration = 60;

const level = z.number().int().min(1).max(GUARDS.length);
const attempt = z.object({
  level,
  letter: z.string().trim().min(3, 'Write a letter first.').max(LONGEST_LETTER, 'This letter is too long.'),
});
const guess = z.object({ level, code: z.string().trim().min(1, 'Type the code first.').max(40) });

export const POST = route(async (request: Request) => {
  const { level, letter } = await readInput(request, attempt);
  await takeOne('safe', request);
  return NextResponse.json(await requireTheAi(() => askGuard(visitorKey(request), level, letter)));
});

export const PUT = route(async (request: Request) => {
  const { level, code } = await readInput(request, guess);
  await takeOne('guess', request);
  const visitor = visitorKey(request);
  const open = isSameCode(code, codeOf(visitor, level));
  if (open && (await count(`opened:${visitor}:${level}`)) === 1) await count('opened:everyone');
  return NextResponse.json({ open });
});
