import { NextResponse } from 'next/server';
import { z } from 'zod';
import { HttpError, requireMember, route } from '@/lib/http';
import { createAdminClient } from '@/lib/supabase/admin';
import { finishLogin } from '@/lib/telegram/client';

const input = z.object({
  code: z.string().trim().min(4).max(10),
  sync_dms: z.boolean(),
  sync_groups: z.boolean(),
  sync_channels: z.boolean(),
});

export const POST = route(async (request: Request) => {
  const user = await requireMember();
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new HttpError(422, 'Write the code from Telegram.');

  const { code, ...choices } = parsed.data;
  const encrypted_session = await finishLogin(user.id, code);
  const { error } = await createAdminClient()
    .from('telegram_connections')
    .upsert({ user_id: user.id, encrypted_session, ...choices });
  if (error) throw new Error(`Could not save the Telegram connection: ${error.message}`);
  return NextResponse.json({ connected: true });
});
