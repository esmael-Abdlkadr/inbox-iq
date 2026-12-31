import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { GMAIL_COOKIES } from '@/lib/connections';
import { requireUser, route } from '@/lib/http';

export const POST = route(async () => {
  await requireUser();
  const store = await cookies();
  store.delete(GMAIL_COOKIES.access);
  store.delete(GMAIL_COOKIES.refresh);
  return NextResponse.json({ connected: false });
});
