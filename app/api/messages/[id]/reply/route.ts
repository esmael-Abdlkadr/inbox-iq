import { NextResponse } from 'next/server';
import { z } from 'zod';
import { writeReply } from '@/lib/ai/reply';
import { hasBlanks } from '@/lib/blanks';
import { findTelegramConnection } from '@/lib/connections';
import { HttpError, requireUser, route } from '@/lib/http';
import { readInput } from '@/lib/input';
import { takeOne } from '@/lib/limits';
import { changeMessages, readHistory, requireMessage, requireTheAi } from '@/lib/messages';
import { listNotes } from '@/lib/rulebook';
import { sendReply, withTelegram } from '@/lib/telegram/client';

export const maxDuration = 60;

type Context = RouteContext<'/api/messages/[id]/reply'>;

const answer = z.object({ text: z.string().trim().min(1, 'Write a reply first.').max(4000) });

export const POST = route(async (request: Request, { params }: Context) => {
  const user = await requireUser();
  const message = await requireMessage((await params).id);
  await takeOne('reply', request);
  const [notes, history] = await Promise.all([listNotes(), readHistory(message)]);
  const draft = await requireTheAi(() => writeReply(message, notes.map(({ text }) => text), history));
  const [changed] = await changeMessages(user.id, [message.id], { draft });
  return NextResponse.json({ message: changed });
});

export const PUT = route(async (request: Request, { params }: Context) => {
  const user = await requireUser();
  const { text } = await readInput(request, answer);
  if (hasBlanks(text)) throw new HttpError(422, 'Fill in the blanks first.');

  const { id, telegram_msg_id: telegramId } = await requireMessage((await params).id);
  const canSend = telegramId && !user.is_anonymous && (await findTelegramConnection(user.id)) !== null;
  if (canSend) await withTelegram(user.id, (client) => sendReply(client, telegramId, text));
  const [message] = await changeMessages(user.id, [id], {
    answer: text,
    status: 'done',
    snoozed_until: null,
    handled_at: new Date().toISOString(),
  });
  return NextResponse.json({ message, sent: Boolean(canSend) });
});
