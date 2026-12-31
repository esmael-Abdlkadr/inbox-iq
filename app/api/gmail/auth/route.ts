import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { GMAIL_COOKIES } from '@/lib/connections';
import { getAuthUrl } from '@/lib/gmail/client';
import { requireMember, route } from '@/lib/http';

export const GET = route(async () => {
  await requireMember();
  const state = randomBytes(24).toString('hex');
  (await cookies()).set(GMAIL_COOKIES.state, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 600,
    path: '/api/gmail',
  });
  return NextResponse.redirect(getAuthUrl(state));
});
