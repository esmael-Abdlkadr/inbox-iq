import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { GMAIL_COOKIES } from '@/lib/connections';
import { fetchRecentEmails } from '@/lib/gmail/client';
import { HttpError, requireMember, route } from '@/lib/http';
import { addNewMessages } from '@/lib/sync';

export const maxDuration = 60;

export const POST = route(async (request: Request) => {
  const user = await requireMember();
  const store = await cookies();
  const tokens = {
    access: store.get(GMAIL_COOKIES.access)?.value,
    refresh: store.get(GMAIL_COOKIES.refresh)?.value,
  };
  if (!tokens.access && !tokens.refresh) throw new HttpError(400, 'Connect Gmail first.');

  const emails = await fetchRecentEmails(tokens).catch((error: Error) => {
    console.error('Gmail did not answer:', error.message);
    throw new HttpError(502, 'Gmail did not answer. Please disconnect and connect it again.');
  });
  return NextResponse.json(await addNewMessages(user.id, 'gmail_id', emails, request));
});
