import { NextResponse } from 'next/server';
import { required } from '@/lib/env';
import { HttpError, route } from '@/lib/http';
import { createAdminClient } from '@/lib/supabase/admin';

export const GET = route(async (request: Request) => {
  if (request.headers.get('authorization') !== `Bearer ${required('CRON_SECRET')}`) {
    throw new HttpError(401, 'Not allowed.');
  }
  const { data, error } = await createAdminClient().rpc('remove_old_guests');
  if (error) throw new Error(`Could not remove old guests: ${error.message}`);
  return NextResponse.json({ removed: data });
});
