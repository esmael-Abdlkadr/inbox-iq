import { NextResponse } from 'next/server';
import { requireUser, route } from '@/lib/http';
import { takeOne } from '@/lib/limits';
import { analyze, changeMessages, readFields, requireMessage, requireTheAi } from '@/lib/messages';

export const maxDuration = 60;

export const POST = route(async (request: Request, { params }: RouteContext<'/api/messages/[id]/sort'>) => {
  const user = await requireUser();
  const message = await requireMessage((await params).id);
  await takeOne('sort', request);
  const analysis = await requireTheAi(() => analyze(message));
  const [changed] = await changeMessages(user.id, [message.id], { ...readFields(analysis), draft: null });
  return NextResponse.json({ message: changed });
});
