import { NextResponse } from 'next/server';
import { requireMember, route } from '@/lib/http';
import { createAdminClient } from '@/lib/supabase/admin';
import { addNewMessages } from '@/lib/sync';
import { fetchRecentMessages, withTelegram } from '@/lib/telegram/client';

export const maxDuration = 60;

export const POST = route(async (request: Request) => {
  const user = await requireMember();
  const messages = await withTelegram(user.id, fetchRecentMessages);
  const result = await addNewMessages(user.id, 'telegram_msg_id', messages, request);
  await createAdminClient()
    .from('telegram_connections')
    .update({ last_sync: new Date().toISOString() })
    .eq('user_id', user.id);
  return NextResponse.json(result);
});
