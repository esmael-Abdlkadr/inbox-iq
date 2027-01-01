import { NextResponse } from 'next/server';
import { letMessagesArrive } from '@/lib/demo/inbox';
import { HttpError, requireUser, route } from '@/lib/http';
import { listMessages } from '@/lib/messages';

export const POST = route(async () => {
  const user = await requireUser();
  if (!user.is_anonymous) throw new HttpError(403, 'Made-up messages only arrive in the demo.');
  const known = (await listMessages()).map(({ sender_email }) => sender_email);
  return NextResponse.json({ messages: await letMessagesArrive(user.id, known) });
});
