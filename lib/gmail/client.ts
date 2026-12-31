import 'server-only';
import { google } from 'googleapis';
import { required } from '@/lib/env';
import type { IncomingMessage } from '@/types';
import { parseGmailMessage } from './parse';

const SCOPES = ['https://www.googleapis.com/auth/gmail.readonly'];

export interface GmailTokens {
  access?: string;
  refresh?: string;
}

function createOAuthClient() {
  return new google.auth.OAuth2(
    required('GMAIL_CLIENT_ID'),
    required('GMAIL_CLIENT_SECRET'),
    `${required('NEXT_PUBLIC_APP_URL')}/api/gmail/callback`
  );
}

export function getAuthUrl(state: string): string {
  return createOAuthClient().generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: SCOPES,
    state,
  });
}

export async function getTokens(code: string): Promise<GmailTokens> {
  const { tokens } = await createOAuthClient().getToken(code);
  return { access: tokens.access_token ?? undefined, refresh: tokens.refresh_token ?? undefined };
}

export async function fetchRecentEmails(tokens: GmailTokens, count = 10): Promise<IncomingMessage[]> {
  const auth = createOAuthClient();
  auth.setCredentials({ access_token: tokens.access, refresh_token: tokens.refresh });
  const gmail = google.gmail({ version: 'v1', auth });

  const { data } = await gmail.users.messages.list({ userId: 'me', maxResults: count, labelIds: ['INBOX'] });
  const messages = await Promise.all(
    (data.messages ?? []).map(({ id }) =>
      gmail.users.messages.get({ userId: 'me', id: id ?? '', format: 'full' })
    )
  );
  return messages.map((message) => parseGmailMessage(message.data)).filter((message) => message !== null);
}
