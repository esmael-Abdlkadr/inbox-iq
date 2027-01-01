import { NextResponse } from 'next/server';
import { answerAsCustomer } from '@/lib/ai/customer';
import { HttpError, requireUser, route } from '@/lib/http';
import { takeOne } from '@/lib/limits';
import { addMessage, requireMessage, requireTheAi } from '@/lib/messages';

export const maxDuration = 60;

const replySubject = (subject: string) => (subject.startsWith('Re: ') ? subject : `Re: ${subject}`);

export const POST = route(async (request: Request, { params }: RouteContext<'/api/messages/[id]/talk'>) => {
  const user = await requireUser();
  if (!user.is_anonymous) throw new HttpError(403, 'Customers are only played in the demo.');
  const message = await requireMessage((await params).id);
  if (!message.answer) throw new HttpError(409, 'Approve a reply first.');
  await takeOne('talk', request);

  const body = await requireTheAi(() => answerAsCustomer(message));
  const { source, chat_type, chat_name, sender_email, sender_name, sender_username } = message;
  const id = await addMessage(
    user.id,
    {
      source,
      chat_type,
      chat_name,
      sender_email,
      sender_name,
      sender_username,
      subject: replySubject(message.subject),
      body,
      reply_to: message.id,
    },
    null
  );
  return NextResponse.json({ message: await requireMessage(id) });
});
