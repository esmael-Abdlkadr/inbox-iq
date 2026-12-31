import 'server-only';
import { cookies } from 'next/headers';
import { createAdminClient } from '@/lib/supabase/admin';

export const GMAIL_COOKIES = { access: 'gmail_access', refresh: 'gmail_refresh', state: 'gmail_state' };

export const gmailIsSetUp = () => Boolean(process.env.GMAIL_CLIENT_ID && process.env.GMAIL_CLIENT_SECRET);

export const telegramIsSetUp = () =>
  Boolean(process.env.TELEGRAM_API_ID && process.env.TELEGRAM_API_HASH && process.env.ENCRYPTION_SECRET);

export async function gmailIsConnected(): Promise<boolean> {
  const store = await cookies();
  return store.has(GMAIL_COOKIES.access) || store.has(GMAIL_COOKIES.refresh);
}

export interface TelegramConnection {
  user_id: string;
  encrypted_session: string;
  sync_dms: boolean;
  sync_groups: boolean;
  sync_channels: boolean;
  last_sync: string | null;
}

export async function findTelegramConnection(userId: string): Promise<TelegramConnection | null> {
  const { data, error } = await createAdminClient()
    .from('telegram_connections')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw new Error(`Could not load the Telegram connection: ${error.message}`);
  return data;
}
