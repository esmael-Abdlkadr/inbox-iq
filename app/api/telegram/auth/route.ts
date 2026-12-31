import { NextResponse } from 'next/server';
import { z } from 'zod';
import { HttpError, requireMember, route } from '@/lib/http';
import { sendLoginCode } from '@/lib/telegram/client';

const input = z.object({ phone: z.string().regex(/^\+[0-9 ]{8,20}$/) });

export const POST = route(async (request: Request) => {
  const user = await requireMember();
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new HttpError(422, 'Write the phone number with + and the country code.');
  await sendLoginCode(user.id, parsed.data.phone);
  return NextResponse.json({ sent: true });
});
