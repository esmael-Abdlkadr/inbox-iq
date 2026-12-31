import { NextResponse } from 'next/server';
import { fillDemoInbox } from '@/lib/demo/inbox';
import { requireUser, route } from '@/lib/http';
import { takeOne } from '@/lib/limits';
import { listMessages } from '@/lib/messages';

export const POST = route(async (request: Request) => {
  const user = await requireUser();
  if (user.is_anonymous && (await listMessages()).length === 0) {
    await takeOne('demo', request);
    await fillDemoInbox(user.id);
  }
  return NextResponse.json({ ready: true });
});
