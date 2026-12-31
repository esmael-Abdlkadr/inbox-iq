import { NextResponse } from 'next/server';
import { z } from 'zod';
import { HttpError, requireMember, route } from '@/lib/http';
import { requireMessage } from '@/lib/messages';
import { sendReply, withTelegram } from '@/lib/telegram/client';

const input = z.object({ id: z.uuid(), text: z.string().trim().min(1).max(4000) });

export const POST = route(async (request: Request) => {
  const user = await requireMember();
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new HttpError(422, 'Write a reply first.');

  const { telegram_msg_id: telegramId } = await requireMessage(parsed.data.id);
  if (!telegramId) throw new HttpError(400, 'This message did not come from Telegram.');
  await withTelegram(user.id, (client) => sendReply(client, telegramId, parsed.data.text));
  return NextResponse.json({ sent: true });
});
