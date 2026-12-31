import { NextResponse } from 'next/server';
import { requireUser, route } from '@/lib/http';
import { createAdminClient } from '@/lib/supabase/admin';

export const POST = route(async () => {
  const user = await requireUser();
  const { error } = await createAdminClient().from('telegram_connections').delete().eq('user_id', user.id);
  if (error) throw new Error(`Could not remove the Telegram connection: ${error.message}`);
  return NextResponse.json({ connected: false });
});
