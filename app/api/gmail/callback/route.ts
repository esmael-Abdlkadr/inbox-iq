import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { GMAIL_COOKIES } from '@/lib/connections';
import { getTokens } from '@/lib/gmail/client';
import { requireMember, route } from '@/lib/http';

const HOUR = 60 * 60;

export const GET = route(async (request: NextRequest) => {
  await requireMember();
  const settings = (result: string) =>
    NextResponse.redirect(new URL(`/settings?gmail=${result}`, process.env.NEXT_PUBLIC_APP_URL ?? request.url));

  const store = await cookies();
  const expected = store.get(GMAIL_COOKIES.state)?.value;
  const code = request.nextUrl.searchParams.get('code');
  if (!code || !expected || request.nextUrl.searchParams.get('state') !== expected) return settings('failed');

  const tokens = await getTokens(code);
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
  };
  if (tokens.access) store.set(GMAIL_COOKIES.access, tokens.access, { ...options, maxAge: HOUR });
  if (tokens.refresh) store.set(GMAIL_COOKIES.refresh, tokens.refresh, { ...options, maxAge: HOUR * 24 * 30 });
  store.delete({ name: GMAIL_COOKIES.state, path: '/api/gmail' });
  return settings('connected');
});
