import { NextResponse } from 'next/server';
import { z } from 'zod';
import { changeLetter } from '@/lib/ai/change';
import { HttpError, requireUser, route } from '@/lib/http';
import { readInput } from '@/lib/input';
import { takeOne } from '@/lib/limits';
import { changeMessages, requireMessage, requireTheAi } from '@/lib/messages';
import { LANGUAGE_NAMES, orderFor, WISH_NAMES } from '@/lib/wishes';

export const maxDuration = 60;

const wanted = z.object({
  text: z.string().trim().min(1, 'Write a reply first.').max(4000),
  wish: z.enum([...WISH_NAMES, ...LANGUAGE_NAMES], 'This change is not possible.'),
});

export const POST = route(
  async (request: Request, { params }: RouteContext<'/api/messages/[id]/reply/change'>) => {
    const user = await requireUser();
    const { text, wish } = await readInput(request, wanted);
    const { id, draft } = await requireMessage((await params).id);
    if (!draft) throw new HttpError(409, 'There is no reply to change yet.');
    await takeOne('reply', request);
    const changed = await requireTheAi(() => changeLetter(text, orderFor(wish)));
    const [message] = await changeMessages(user.id, [id], { draft: { ...draft, text: changed } });
    return NextResponse.json({ message });
  }
);
